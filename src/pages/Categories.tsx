import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import type { Category } from '../types';
import { listCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';

const Categories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', isActive: true });
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      // List returns sorted by sort_order then name from backend
      const cats = await listCategories();
      setCategories(cats);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að sækja flokka');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!formData.name.trim()) { setError('Nafn flokks er nauðsynlegt'); return; }
    setError('');
    try {
      const cat = await createCategory({
        name: formData.name.trim(),
        isActive: formData.isActive,
        sortOrder: categories.length,
      });
      setCategories(prev => [...prev, cat]);
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að stofna flokk');
    }
  };

  const handleUpdate = async () => {
    if (!editingCategory || !formData.name.trim()) { setError('Nafn flokks er nauðsynlegt'); return; }
    setError('');
    try {
      const updated = await updateCategory(editingCategory.id, {
        name: formData.name.trim(),
        isActive: formData.isActive,
      });
      setCategories(prev => prev.map(c => c.id === updated.id ? updated : c));
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að uppfæra flokk');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ertu viss um að þú viljir eyða þessum flokki?')) return;
    setError('');
    try {
      await deleteCategory(id);
      setCategories(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að eyða flokk');
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, isActive: category.isActive });
    setIsEditing(true);
  };

  const toggleActive = async (category: Category) => {
    setError('');
    try {
      const updated = await updateCategory(category.id, { isActive: !category.isActive });
      setCategories(prev => prev.map(c => c.id === updated.id ? updated : c));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að breyta stöðu');
    }
  };

  // Reorder: swap sort_order values between two adjacent items and PATCH both.
  const move = async (index: number, direction: 'up' | 'down') => {
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= categories.length) return;
    setError('');
    try {
      const a = categories[index];
      const b = categories[swapIndex];
      const [updA, updB] = await Promise.all([
        updateCategory(a.id, { sortOrder: b.sortOrder }),
        updateCategory(b.id, { sortOrder: a.sortOrder }),
      ]);
      setCategories(prev => {
        const next = [...prev];
        next[index] = updA;
        next[swapIndex] = updB;
        // Keep display order consistent with sort_order
        return [...next].sort((x, y) => x.sortOrder - y.sortOrder || x.name.localeCompare(y.name));
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að raða flokkum');
    }
  };

  const resetForm = () => {
    setFormData({ name: '', isActive: true });
    setEditingCategory(null);
    setIsEditing(false);
  };

  const activeCategories = categories.filter(c => c.isActive);

  return (
    <Layout>
      <Container maxWidth="xl" sx={{ py: 4, width: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h3" component="h1">Flokkar</Typography>
          <Chip label={`${activeCategories.length} virkir flokkar`} color="primary" size="medium" />
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {/* Create/Edit Form */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h5" gutterBottom>
            {isEditing ? 'Breyta flokki' : 'Nýr flokkur'}
          </Typography>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}>
              <TextField
                fullWidth
                label="Nafn flokks"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                }
                label="Virkur í valmynd"
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            {isEditing ? (
              <>
                <Button variant="contained" onClick={handleUpdate} startIcon={<SaveIcon />}>
                  Uppfæra
                </Button>
                <Button variant="outlined" onClick={resetForm}>Hætta við</Button>
              </>
            ) : (
              <Button variant="contained" onClick={handleCreate} startIcon={<AddIcon />}>
                Stofna flokk
              </Button>
            )}
          </Box>
        </Paper>

        {/* Categories List */}
        <Paper sx={{ p: 3, mb: 3 }}>
          <Typography variant="h5" gutterBottom>Allir flokkar</Typography>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : categories.length === 0 ? (
            <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
              Engir flokkar ennþá
            </Typography>
          ) : (
            <Stack spacing={1}>
              {categories.map((category, index) => (
                <Card
                  key={category.id}
                  sx={{ opacity: category.isActive ? 1 : 0.6, bgcolor: category.isActive ? 'background.paper' : 'action.hover' }}
                >
                  <CardContent>
                    <Grid container spacing={2} alignItems="center">
                      <Grid size={{ xs: 12, sm: 2, md: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <IconButton size="small" onClick={() => move(index, 'up')} disabled={index === 0} color="primary">
                            <ArrowUpwardIcon fontSize="small" />
                          </IconButton>
                          <Typography variant="body2" sx={{ fontWeight: 'bold', minWidth: 24, textAlign: 'center' }}>
                            {index + 1}
                          </Typography>
                          <IconButton size="small" onClick={() => move(index, 'down')} disabled={index === categories.length - 1} color="primary">
                            <ArrowDownwardIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </Grid>
                      <Grid size={{ xs: 12, sm: 4, md: 3 }}>
                        <Typography variant="h6">{category.name}</Typography>
                      </Grid>
                      <Grid size={{ xs: 6, sm: 3, md: 2 }}>
                        <Chip
                          icon={category.isActive ? <CheckCircleIcon /> : <CancelIcon />}
                          label={category.isActive ? 'Virkur' : 'Óvirkur'}
                          color={category.isActive ? 'success' : 'default'}
                          onClick={() => toggleActive(category)}
                          size="small"
                        />
                      </Grid>
                      <Grid size={{ xs: 6, sm: 3, md: 3 }}>
                        <Typography variant="body2" color="text.secondary">
                          {new Date(category.updatedAt).toLocaleDateString('is-IS', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, md: 3 }}>
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                          <Button variant="outlined" color="secondary" size="small" onClick={() => handleEdit(category)} startIcon={<EditIcon />}>
                            Breyta
                          </Button>
                          <Button variant="outlined" color="error" size="small" onClick={() => handleDelete(category.id)} startIcon={<DeleteIcon />}>
                            Eyða
                          </Button>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Paper>

        {/* Active categories preview */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h5" gutterBottom>Virkir flokkar í valmynd</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Þessir flokkar birtast í fellivalmyndinni þegar ný frétt er búin til:
          </Typography>
          {activeCategories.length === 0 ? (
            <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
              Engir virkir flokkar
            </Typography>
          ) : (
            <Grid container spacing={1}>
              {activeCategories.map((category, index) => (
                <Grid size={{ xs: 6, sm: 4, md: 3 }} key={category.id}>
                  <Chip label={`${index + 1}. ${category.name}`} color="primary" variant="outlined" sx={{ width: '100%' }} />
                </Grid>
              ))}
            </Grid>
          )}
        </Paper>
      </Container>
    </Layout>
  );
};

export default Categories;
