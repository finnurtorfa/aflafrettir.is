import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { EnhancedEditor as PlateEditor } from '../components/PlateEditor';
import type { Category } from '../types';
import { useAuth } from '../context/AuthContext';
import { getArticle, createArticle, updateArticle } from '../api/articles';
import { listCategories } from '../api/categories';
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
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';

const ArticleEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [published, setPublished] = useState(false);
  const [publishDate, setPublishDate] = useState(new Date().toISOString().slice(0, 16));
  const [editorContent, setEditorContent] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle1" gutterBottom>
              Efni
            </Typography>
            <PlateEditor content={editorContent} onChange={setEditorContent} />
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
        </Paper>
      </Container>
    </Layout>
  );
};

export default ArticleEditor;
