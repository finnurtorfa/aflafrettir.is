import React, { useState, useEffect, useCallback } from 'react';
import Layout from '../components/Layout';
import { listAdminUsers, createAdminUser, updateAdminUser, deleteAdminUser } from '../api/users';
import type { AdminUser } from '../api/users';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import PersonIcon from '@mui/icons-material/Person';

const DEFAULT_SCOPES = ['api:read', 'api:write', 'profile:read'];

const emptyForm = {
  user_id: '',
  email: '',
  name: '',
  password: '',
  scopes: DEFAULT_SCOPES,
};

const Users: React.FC = () => {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [scopeInput, setScopeInput] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setUsers(await listAdminUsers());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að sækja notendur');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const resetForm = () => {
    setShowForm(false);
    setEditingUser(null);
    setFormData(emptyForm);
    setScopeInput('');
  };

  const handleEdit = (user: AdminUser) => {
    setEditingUser(user);
    setFormData({ user_id: user.user_id, email: user.email, name: user.name, password: '', scopes: [...user.scopes] });
    setScopeInput('');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingUser) {
        const req: { email?: string; name?: string; password?: string; scopes?: string[] } = {
          email: formData.email || undefined,
          name: formData.name || undefined,
          scopes: formData.scopes,
        };
        if (formData.password) req.password = formData.password;
        const updated = await updateAdminUser(editingUser.user_id, req);
        setUsers(prev => prev.map(u => u.user_id === updated.user_id ? updated : u));
      } else {
        if (!formData.password) { setError('Lykilorð er nauðsynlegt'); setSaving(false); return; }
        const created = await createAdminUser({
          user_id: formData.user_id,
          email: formData.email,
          name: formData.name,
          password: formData.password,
          scopes: formData.scopes,
        });
        setUsers(prev => [...prev, created]);
      }
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að vista notanda');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm(`Ertu viss um að þú viljir eyða notandanum "${userId}"?`)) return;
    setError('');
    try {
      await deleteAdminUser(userId);
      setUsers(prev => prev.filter(u => u.user_id !== userId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að eyða notanda');
    }
  };

  const addScope = () => {
    const s = scopeInput.trim();
    if (s && !formData.scopes.includes(s)) {
      setFormData(f => ({ ...f, scopes: [...f.scopes, s] }));
    }
    setScopeInput('');
  };

  const removeScope = (scope: string) => {
    setFormData(f => ({ ...f, scopes: f.scopes.filter(s => s !== scope) }));
  };

  return (
    <Layout>
      <Container maxWidth="xl" sx={{ py: 4, width: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonIcon color="primary" sx={{ fontSize: 36 }} />
            <Typography variant="h3" component="h1">Notendur</Typography>
          </Box>
          <Button variant="contained" startIcon={<AddIcon />} size="large" onClick={() => setShowForm(true)}>
            Nýr notandi
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

        {showForm && (
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              {editingUser ? `Breyta notanda: ${editingUser.user_id}` : 'Nýr notandi'}
            </Typography>
            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {!editingUser && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField
                      fullWidth required size="small"
                      label="Notandanafn (ID)"
                      placeholder="t.d. jondoe"
                      value={formData.user_id}
                      onChange={e => setFormData(f => ({ ...f, user_id: e.target.value }))}
                      helperText="Einstakt auðkenni — má ekki breytast"
                    />
                  </Grid>
                )}
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth required size="small"
                    label="Netfang"
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth size="small"
                    label="Nafn"
                    value={formData.name}
                    onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth size="small"
                    label={editingUser ? 'Nýtt lykilorð (skildu eftir tómt til að halda)' : 'Lykilorð'}
                    type="password"
                    value={formData.password}
                    onChange={e => setFormData(f => ({ ...f, password: e.target.value }))}
                    required={!editingUser}
                  />
                </Grid>
                <Grid size={12}>
                  <Typography variant="body2" gutterBottom sx={{ fontWeight: 600 }}>Heimildir (scopes)</Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 1 }}>
                    {formData.scopes.map(s => (
                      <Chip key={s} label={s} size="small" onDelete={() => removeScope(s)} />
                    ))}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      size="small" placeholder="Bæta við heimild..."
                      value={scopeInput}
                      onChange={e => setScopeInput(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addScope(); } }}
                      sx={{ flex: 1 }}
                    />
                    <Button variant="outlined" size="small" onClick={addScope}>Bæta við</Button>
                  </Box>
                  <Box sx={{ display: 'flex', gap: 0.5, mt: 1, flexWrap: 'wrap' }}>
                    {['api:read', 'api:write', 'profile:read', 'admin'].map(s => (
                      !formData.scopes.includes(s) && (
                        <Chip key={s} label={`+ ${s}`} size="small" variant="outlined" color="primary"
                          onClick={() => setFormData(f => ({ ...f, scopes: [...f.scopes, s] }))}
                          sx={{ cursor: 'pointer' }}
                        />
                      )
                    ))}
                  </Box>
                </Grid>
              </Grid>
              <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                <Button
                  variant="contained" type="submit"
                  startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                  disabled={saving}
                >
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
          <Stack spacing={2}>
            {users.length === 0 ? (
              <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ py: 6 }}>
                Engir notendur fundust.
              </Typography>
            ) : (
              users.map(user => (
                <Card key={user.user_id}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1 }}>
                      <Box>
                        <Typography variant="h6">{user.name || user.user_id}</Typography>
                        <Typography variant="body2" color="text.secondary">{user.email}</Typography>
                        <Typography variant="caption" color="text.secondary">ID: {user.user_id}</Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                          {(user.scopes ?? []).map(s => (
                            <Chip key={s} label={s} size="small"
                              color={s === 'admin' ? 'error' : s.includes('write') ? 'warning' : 'default'}
                              variant="outlined"
                            />
                          ))}
                        </Box>
                        <Typography variant="caption" color="text.disabled" display="block" mt={0.5}>
                          Stofnaður: {new Date(user.created_at).toLocaleDateString('is-IS', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </Typography>
                      </Box>
                      <CardActions sx={{ p: 0 }}>
                        <Button variant="outlined" color="secondary" size="small" startIcon={<EditIcon />} onClick={() => handleEdit(user)}>
                          Breyta
                        </Button>
                        <Button variant="outlined" color="error" size="small" startIcon={<DeleteIcon />} onClick={() => handleDelete(user.user_id)}>
                          Eyða
                        </Button>
                      </CardActions>
                    </Box>
                  </CardContent>
                </Card>
              ))
            )}
          </Stack>
        )}
      </Container>
    </Layout>
  );
};

export default Users;
