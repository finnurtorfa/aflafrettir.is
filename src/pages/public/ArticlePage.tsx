import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { fetchPublicArticle } from '../../api/public';
import type { NewsArticle } from '../../types';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Divider from '@mui/material/Divider';
import './ArticlePage.css';

const formatDate = (article: NewsArticle) => {
  const d = article.publishDate ?? article.createdAt;
  return new Date(d).toLocaleDateString('is-IS', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};

const ArticlePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetchPublicArticle(id)
      .then(setArticle)
      .catch(() => setError('Frétt fannst ekki'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <AppBar position="sticky" elevation={1} sx={{ bgcolor: 'white', color: 'text.primary' }}>
        <Toolbar sx={{ maxWidth: 1200, width: '100%', mx: 'auto', px: { xs: 2, md: 3 } }}>
          <Typography
            component={Link}
            to="/"
            variant="h5"
            sx={{
              fontWeight: 900,
              color: 'primary.main',
              textDecoration: 'none',
              letterSpacing: -0.5,
              flexGrow: 1,
            }}
          >
            Aflafréttir
          </Typography>
          <Button component={Link} to="/admin" variant="outlined" size="small">
            Stjórnborð
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ bgcolor: 'primary.main', py: 0.5 }}>
        <Container maxWidth="lg">
          <Typography variant="caption" sx={{ color: 'white', fontWeight: 600, letterSpacing: 1 }}>
            SJÁVARÚTVEGSFRÉTTIR ÍSLANDS
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/')}
          sx={{ mb: 3 }}
        >
          Til baka
        </Button>

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
            <CircularProgress />
          </Box>
        )}

        {error && <Alert severity="error">{error}</Alert>}

        {article && (
          <Box component="article">
            {/* Category + date */}
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
              {article.category && (
                <Chip
                  label={article.category.name}
                  size="small"
                  sx={{ bgcolor: 'primary.main', color: 'white', fontWeight: 700 }}
                />
              )}
              <Typography variant="body2" color="text.secondary">
                {formatDate(article)}
              </Typography>
            </Box>

            {/* Title */}
            <Typography
              variant="h3"
              component="h1"
              sx={{ fontWeight: 800, lineHeight: 1.2, mb: 2, color: 'text.primary' }}
            >
              {article.title}
            </Typography>

            {/* Cover image */}
            {article.imageUrl && (
              <Box
                component="img"
                src={article.imageUrl}
                alt={article.title}
                sx={{
                  width: '100%',
                  maxHeight: 480,
                  objectFit: 'cover',
                  borderRadius: 2,
                  display: 'block',
                  mb: 3,
                }}
              />
            )}

            <Divider sx={{ mb: 3 }} />

            {/* Rich text content */}
            <Box
              className="article-content"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
          </Box>
        )}
      </Container>

      <Box sx={{ bgcolor: 'grey.900', color: 'grey.400', py: 4, mt: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="body2" textAlign="center">
            © {new Date().getFullYear()} Aflafréttir · Sjávarútvegsfréttir Íslands
          </Typography>
        </Container>
      </Box>
    </Box>
  );
};

export default ArticlePage;
