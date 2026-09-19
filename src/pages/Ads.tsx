import React, { useState, useEffect, useCallback } from 'react';
import { presignAd } from '../api/images';
import { listAds, createAd, updateAd, deleteAd } from '../api/ads';
import Layout from '../components/Layout';
import type { Ad } from '../types';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import CardActions from '@mui/material/CardActions';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import UploadIcon from '@mui/icons-material/Upload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';

const POSITION_LABELS: Record<string, string> = {
  main: 'Aðalauglýsing (banner)',
  sidebar: 'Hliðarauglýsing',
  integrated: 'Innfelld auglýsing',
};

const emptyForm = { title: '', imageUrl: '', linkUrl: '', position: 'sidebar' as Ad['position'], active: true, sortOrder: 0 };

const Ads: React.FC = () => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingAd, setEditingAd] = useState<Ad | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(emptyForm);

  const loadAds = useCallback(async () => {
    try {
      setAds(await listAds());
    } catch {
      setError('Villa við að sækja auglýsingar');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAds(); }, [loadAds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingAd) {
        const updated = await updateAd(editingAd.id, formData);
        setAds(ads.map(a => a.id === editingAd.id ? updated : a));
      } else {
        const created = await createAd(formData);
        setAds([...ads, created]);
      }
      resetForm();
    } catch {
      setError('Villa við að vista auglýsingu');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ertu viss um að þú viljir eyða þessari auglýsingu?')) return;
    try {
      await deleteAd(id);
      setAds(ads.filter(a => a.id !== id));
    } catch {
      setError('Villa við að eyða auglýsingu');
    }
  };

  const handleEdit = (ad: Ad) => {
    setEditingAd(ad);
    setFormData({ title: ad.title, imageUrl: ad.imageUrl, linkUrl: ad.linkUrl, position: ad.position, active: ad.active, sortOrder: ad.sortOrder });
    setImagePreview(ad.imageUrl);
    setShowForm(true);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingAd(null);
    setImagePreview('');
    setFormData(emptyForm);
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    setUploadingImage(true);
    setUploadError('');
    try {
      const { uploadUrl, url } = await presignAd(file.name, file.type);
      await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      setFormData(f => ({ ...f, imageUrl: url }));
      setImagePreview(url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Villa við að hlaða upp mynd');
    } finally {
      setUploadingImage(false);
    }
  };

  return (
    <Layout>
      <Container maxWidth="xl" sx={{ py: 4, width: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h3" component="h1">Auglýsingar</Typography>
          <Button variant="contained" onClick={() => setShowForm(true)} startIcon={<AddIcon />} size="large">
            Ný auglýsing
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

        {showForm && (
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              {editingAd ? 'Breyta auglýsingu' : 'Ný auglýsing'}
            </Typography>
            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                <Grid size={12}>
                  <TextField fullWidth label="Titill" value={formData.title}
                    onChange={e => setFormData(f => ({ ...f, title: e.target.value }))} required size="small" />
                </Grid>
                <Grid size={12}>
                  <Typography variant="body2" gutterBottom>Mynd</Typography>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
                    <Button variant="outlined" component="label"
                      startIcon={uploadingImage ? <CircularProgress size={16} /> : <UploadIcon />}
                      disabled={uploadingImage}>
                      {uploadingImage ? 'Hleð upp...' : 'Hlaða upp mynd'}
                      <input type="file" accept="image/*" hidden onChange={handleImageUpload} />
                    </Button>
                    <Typography variant="body2" color="text.secondary">eða</Typography>
                    <TextField fullWidth type="url" placeholder="Sláðu inn vefslóð myndar"
                      value={formData.imageUrl}
                      onChange={e => { setFormData(f => ({ ...f, imageUrl: e.target.value })); setImagePreview(e.target.value); }}
                      size="small" />
                  </Box>
                  {uploadError && <Alert severity="error" sx={{ mb: 1 }} onClose={() => setUploadError('')}>{uploadError}</Alert>}
                  {imagePreview && (
                    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1, maxWidth: 400 }}>
                      <img src={imagePreview} alt="Preview" style={{ width: '100%', height: 'auto', display: 'block' }} />
                    </Box>
                  )}
                </Grid>
                <Grid size={12}>
                  <TextField fullWidth type="url" label="Vefslóð tengils" placeholder="https://example.com"
                    value={formData.linkUrl}
                    onChange={e => setFormData(f => ({ ...f, linkUrl: e.target.value }))}
                    required size="small" helperText="Þar sem notendur fara þegar þeir smella á auglýsinguna" />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Staðsetning</InputLabel>
                    <Select value={formData.position} label="Staðsetning"
                      onChange={e => setFormData(f => ({ ...f, position: e.target.value as Ad['position'] }))}>
                      <MenuItem value="main">Aðalauglýsing (banner efst)</MenuItem>
                      <MenuItem value="sidebar">Hliðarauglýsing</MenuItem>
                      <MenuItem value="integrated">Innfelld auglýsing (í fréttastraumi)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 3 }}>
                  <TextField fullWidth type="number" label="Röðun" size="small"
                    value={formData.sortOrder}
                    onChange={e => setFormData(f => ({ ...f, sortOrder: parseInt(e.target.value) || 0 }))}
                    helperText="Lægri tala = hærra" />
                </Grid>
                <Grid size={{ xs: 12, sm: 3 }}>
                  <FormControlLabel
                    control={<Checkbox checked={formData.active} onChange={e => setFormData(f => ({ ...f, active: e.target.checked }))} />}
                    label="Virk" />
                </Grid>
              </Grid>
              <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                <Button variant="contained" type="submit" startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />} disabled={saving}>
                  Vista
                </Button>
                <Button variant="outlined" onClick={resetForm} startIcon={<CancelIcon />}>Hætta við</Button>
              </Box>
            </Box>
          </Paper>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
        ) : (
          <Grid container spacing={3}>
            {ads.length === 0 ? (
              <Grid size={12}>
                <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
                  Engar auglýsingar ennþá. Búðu til þína fyrstu auglýsingu!
                </Typography>
              </Grid>
            ) : ads.map(ad => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={ad.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  {ad.imageUrl && (
                    <CardMedia component="a" href={ad.linkUrl} target="_blank" rel="noopener noreferrer"
                      sx={{ display: 'block', textDecoration: 'none', '&:hover': { opacity: 0.9 } }}>
                      <Box component="img" src={ad.imageUrl} alt={ad.title}
                        sx={{ width: '100%', height: 160, objectFit: 'cover' }} />
                    </CardMedia>
                  )}
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                      <Chip label={POSITION_LABELS[ad.position] ?? ad.position} size="small" color="primary" variant="outlined" />
                      {ad.active
                        ? <Chip icon={<CheckCircleIcon />} label="Virk" size="small" color="success" />
                        : <Chip icon={<CancelOutlinedIcon />} label="Óvirk" size="small" color="default" />}
                    </Box>
                    <Typography variant="h6" gutterBottom>{ad.title}</Typography>
                    <Typography variant="body2" color="text.secondary"
                      component="a" href={ad.linkUrl} target="_blank" rel="noopener noreferrer"
                      sx={{ color: 'primary.main', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ad.linkUrl}
                    </Typography>
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'flex-end', px: 2, pb: 2 }}>
                    <Button variant="outlined" color="secondary" size="small" onClick={() => handleEdit(ad)} startIcon={<EditIcon />}>Breyta</Button>
                    <Button variant="outlined" color="error" size="small" onClick={() => handleDelete(ad.id)} startIcon={<DeleteIcon />}>Eyða</Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Layout>
  );
};

export default Ads;
