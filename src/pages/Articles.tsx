import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import type { NewsArticle } from '../types';
import { listArticles, deleteArticle } from '../api/articles';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

const Articles: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      setArticles(await listArticles());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að sækja fréttir');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('Ertu viss um að þú viljir eyða þessari frétt?')) return;
    try {
      await deleteArticle(id);
      setArticles(prev => prev.filter(a => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Villa við að eyða frétt');
    }
  };

  return (
    <Layout>
      <Container maxWidth="xl" sx={{ py: 4, width: '100%' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h3" component="h1">
            Fréttir
          </Typography>
          <Button
            variant="contained"
            component={Link}
            to="/articles/new"
            startIcon={<AddIcon />}
            size="large"
          >
            Ný frétt
          </Button>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress />
          </Box>
        ) : (
          <Stack spacing={2}>
            {articles.length === 0 ? (
              <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', py: 6 }}>
                Engar fréttir ennþá. Búðu til þína fyrstu frétt!
              </Typography>
            ) : (
              articles.map(article => (
                <Card key={article.id}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h5" component="h3" gutterBottom>
                          {article.title}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          <Chip
                            label={article.category?.name ?? 'Óflokkað'}
                            color="primary"
                            size="small"
                          />
                          <Typography variant="body2" color="text.secondary">
                            Eftir {article.author}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            • Birtist:{' '}
                            {new Date(article.publishDate ?? article.createdAt).toLocaleString('is-IS', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </Typography>
                          <Chip
                            label={article.published ? 'Birt' : 'Drög'}
                            color={article.published ? 'success' : 'default'}
                            size="small"
                          />
                        </Box>
                      </Box>
                      <CardActions>
                        <Button
                          component={Link}
                          to={`/articles/edit/${article.id}`}
                          variant="outlined"
                          color="secondary"
                          startIcon={<EditIcon />}
                        >
                          Breyta
                        </Button>
                        <Button
                          onClick={() => handleDelete(article.id)}
                          variant="outlined"
                          color="error"
                          startIcon={<DeleteIcon />}
                        >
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

export default Articles;
