import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { EnhancedEditor as PlateEditor } from '../components/PlateEditor';
import type { Category } from '../types';
import { useAuth } from '../context/AuthContext';
import { getArticle, createArticle, updateArticle } from '../api/articles';
import { listCategories } from '../api/categories';
import { presignTemp, presignUpload, confirmUpload, listImages, deleteImage } from '../api/images';
import type { ImageRecord } from '../api/images';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Divider from '@mui/material/Divider';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import DeleteIcon from '@mui/icons-material/Delete';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ImageIcon from '@mui/icons-material/Image';

const ArticleEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [published, setPublished] = useState(false);
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 16));
  const [imageUrl, setImageUrl] = useState<string>('');
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState('');
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [editorContent, setEditorContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Image state
  const [images, setImages] = useState<ImageRecord[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      setError('');
      try {
        const [cats] = await Promise.all([listCategories()]);
        const active = cats.filter(c => c.isActive);
        setCategories(active);

        if (id) {
          const article = await getArticle(id);
          setTitle(article.title);
          setEditorContent(article.content);
          setPublished(article.published);
          if (article.publishDate) setPublishDate(article.publishDate.slice(0, 16));
          if (article.categoryId) setCategoryId(article.categoryId);
          setImageUrl(article.imageUrl ?? '');

          const imgs = await listImages(id);
          setImages(imgs);
        } else if (active.length > 0) {
          setCategoryId(active[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Villa við að sækja gögn');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [id]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !id) return;
    e.target.value = '';

    setUploading(true);
    setUploadProgress(0);
    setUploadError('');

    try {
      // Step 1: get presigned URL
      const { key, uploadUrl } = await presignUpload(id, file.name, file.type);

      // Step 2: PUT the file directly to MinIO (XHR gives us progress events)
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.addEventListener('progress', (ev) => {
          if (ev.lengthComputable) setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
        });
        xhr.addEventListener('load', () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`));
        });
        xhr.addEventListener('error', () => reject(new Error('Upload network error')));
        xhr.open('PUT', uploadUrl);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.send(file);
      });

      // Step 3: confirm in DB
      const img = await confirmUpload(id, key, file.name, file.type, file.size);
      setImages((prev) => [...prev, img]);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Villa við að hlaða upp mynd');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteImage = async (imageId: string) => {
    try {
      await deleteImage(imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Villa við að eyða mynd');
    }
  };

  const handleCopyUrl = (img: ImageRecord) => {
    navigator.clipboard.writeText(img.url);
    setCopiedId(img.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  /** Uploads a file to MinIO and returns the public URL for embedding in article content. */
  const uploadImageToStorage = async (file: File): Promise<string> => {
    const { uploadUrl, url } = await presignTemp(file.name, file.type);
    await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
    return url;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setCoverUploading(true);
    setCoverUploadError('');
    try {
      const url = await uploadImageToStorage(file);
      setImageUrl(url);
    } catch (err) {
      setCoverUploadError(err instanceof Error ? err.message : 'Villa við að hlaða upp forsíðumynd');
    } finally {
      setCoverUploading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setError('Titill er nauðsynlegur');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        title: title.trim(),
        content: editorContent,
        author: user?.id ?? 'admin',
        imageUrl: imageUrl,
        categoryId: categoryId || null,
        published,
        publishDate: publishDate ? new Date(publishDate).toISOString() : null,
      };

      if (id) {
        await updateArticle(id, payload);
      } else {
        await createArticle(payload);
      }
      navigate('/articles');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að vista frétt');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
          <CircularProgress />
        </Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Container maxWidth="xl" sx={{ py: 4, width: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h3" component="h1">
            {id ? 'Breyta frétt' : 'Ný frétt'}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              onClick={() => navigate('/articles')}
              startIcon={<CancelIcon />}
              disabled={saving}
            >
              Hætta við
            </Button>
            <Button
              variant="contained"
              onClick={handleSave}
              startIcon={<SaveIcon />}
              disabled={saving}
            >
              {saving ? 'Vista...' : 'Vista'}
            </Button>
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Paper sx={{ p: 3 }}>
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              label="Titill"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Sláðu inn titil fréttarinnar..."
              variant="outlined"
              required
            />
          </Box>
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                label="Birtingartími"
                type="datetime-local"
                value={publishDate}
                onChange={(e) => setPublishDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>Flokkur</InputLabel>
                <Select
                  value={categoryId}
                  label="Flokkur"
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <MenuItem value="">
                    <em>Enginn flokkur</em>
                  </MenuItem>
                  {categories.map((cat) => (
                    <MenuItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          {/* Cover image */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Forsíðumynd
            </Typography>
            {coverUploadError && (
              <Alert severity="error" sx={{ mb: 1 }} onClose={() => setCoverUploadError('')}>
                {coverUploadError}
              </Alert>
            )}
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
              <Box sx={{ flex: 1, minWidth: 240 }}>
                <TextField
                  fullWidth
                  label="Vefslóð forsíðumyndar"
                  placeholder="https://..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  size="small"
                  helperText="Sláðu inn slóð eða hladdu upp mynd"
                />
              </Box>
              <input
                ref={coverInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleCoverUpload}
              />
              <Button
                variant="outlined"
                startIcon={coverUploading ? <CircularProgress size={16} /> : <ImageIcon />}
                onClick={() => coverInputRef.current?.click()}
                disabled={coverUploading}
                sx={{ whiteSpace: 'nowrap' }}
              >
                {coverUploading ? 'Hleð upp...' : 'Hlaða upp mynd'}
              </Button>
              {imageUrl && (
                <Tooltip title="Hreinsa forsíðumynd">
                  <IconButton onClick={() => setImageUrl('')} size="small" color="error">
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
            {imageUrl && (
              <Box sx={{ mt: 2, maxWidth: 400, border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
                <Box
                  component="img"
                  src={imageUrl}
                  alt="Forsíðumynd forskoðun"
                  sx={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }}
                />
              </Box>
            )}
          </Box>
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Efni
            </Typography>
            <PlateEditor content={editorContent} onChange={setEditorContent} uploadImage={uploadImageToStorage} />
          </Box>
          <FormControlLabel
            control={
              <Checkbox
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
            }
            label="Birta strax"
          />

          {/* Image management — only available after article is saved */}
          <Divider sx={{ my: 3 }} />
          <Box>
            <Typography variant="subtitle1" gutterBottom>
              Myndir
            </Typography>
            {!id ? (
              <Typography variant="body2" color="text.secondary">
                Vistaðu greinina fyrst til að geta hlaðið upp myndum.
              </Typography>
            ) : (
              <>
                {uploadError && (
                  <Alert severity="error" sx={{ mb: 2 }} onClose={() => setUploadError('')}>
                    {uploadError}
                  </Alert>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleImageUpload}
                />
                <Button
                  variant="outlined"
                  startIcon={uploading ? <CircularProgress size={16} /> : <UploadFileIcon />}
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  sx={{ mb: 2 }}
                >
                  {uploading ? `Hleð upp... ${uploadProgress}%` : 'Hlaða upp mynd'}
                </Button>
                {uploading && <LinearProgress variant="determinate" value={uploadProgress} sx={{ mb: 2 }} />}

                {images.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 1 }}>
                    {images.map((img) => (
                      <Box
                        key={img.id}
                        sx={{
                          position: 'relative',
                          width: 160,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1,
                          overflow: 'hidden',
                        }}
                      >
                        <Box
                          component="img"
                          src={img.url}
                          alt={img.filename}
                          sx={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }}
                        />
                        <Box sx={{ p: 0.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography
                            variant="caption"
                            noWrap
                            sx={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis' }}
                            title={img.filename}
                          >
                            {img.filename}
                          </Typography>
                          <Box>
                            <Tooltip title={copiedId === img.id ? 'Afritað!' : 'Afrita slóð'}>
                              <IconButton size="small" onClick={() => handleCopyUrl(img)}>
                                <ContentCopyIcon fontSize="inherit" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Eyða mynd">
                              <IconButton size="small" color="error" onClick={() => handleDeleteImage(img.id)}>
                                <DeleteIcon fontSize="inherit" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      </Box>
                    ))}
                  </Box>
                )}
              </>
            )}
          </Box>
        </Paper>
      </Container>
    </Layout>
  );
};

export default ArticleEditor;
