import React, { useState, useEffect, useCallback } from 'react';
import { presignLogo } from '../api/images';
import { getSettings, updateLogo } from '../api/settings';
import Layout from '../components/Layout';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import UploadIcon from '@mui/icons-material/Upload';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';

const Settings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [logoUrl, setLogoUrl] = useState('');
  const [preview, setPreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(async () => {
    try {
      const s = await getSettings();
      setLogoUrl(s.logoUrl);
      setPreview(s.logoUrl);
    } catch {
      setError('Villa við að sækja stillingar');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    setUploading(true);
    setError('');
    try {
      const { uploadUrl, url } = await presignLogo(file.name, file.type);
      await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      setLogoUrl(url);
      setPreview(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að hlaða upp mynd');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await updateLogo(logoUrl);
      setSuccess('Merki vistað');
    } catch {
      setError('Villa við að vista merki');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = () => {
    setLogoUrl('');
    setPreview('');
  };

  if (loading) {
    return (
      <Layout>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}><CircularProgress /></Box>
      </Layout>
    );
  }

  return (
    <Layout>
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Typography variant="h3" component="h1" sx={{ mb: 3 }}>Stillingar</Typography>

        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>Merki (logo)</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Hlaðið upp mynd til að birta í stað orðanna „Aflafréttir“ í haus vefsíðunnar.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
            <Button variant="outlined" component="label"
              startIcon={uploading ? <CircularProgress size={16} /> : <UploadIcon />}
              disabled={uploading}>
              {uploading ? 'Hleð upp...' : 'Hlaða upp merki'}
              <input type="file" accept="image/*" hidden onChange={handleUpload} />
            </Button>
            <Typography variant="body2" color="text.secondary">eða</Typography>
            <TextField fullWidth type="url" placeholder="Sláðu inn vefslóð merkis"
              value={logoUrl}
              onChange={e => { setLogoUrl(e.target.value); setPreview(e.target.value); }}
              size="small" sx={{ minWidth: 260 }} />
            {logoUrl && (
              <Button variant="text" color="error" startIcon={<DeleteIcon />} onClick={handleRemove}>
                Fjarlægja
              </Button>
            )}
          </Box>

          {preview && (
            <Box sx={{
              border: 1, borderColor: 'divider', borderRadius: 1, p: 2, mb: 2,
              display: 'flex', justifyContent: 'center', bgcolor: 'grey.50',
            }}>
              <Box component="img" src={preview} alt="Forskoðun af merki" sx={{ maxHeight: 64, maxWidth: '100%', objectFit: 'contain' }} />
            </Box>
          )}

          <Button variant="contained" startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
            onClick={handleSave} disabled={saving}>
            Vista
          </Button>
        </Paper>
      </Container>
    </Layout>
  );
};

export default Settings;
