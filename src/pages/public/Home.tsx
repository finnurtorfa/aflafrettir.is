import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchPublishedArticles, fetchPublicAds, fetchPublicSettings } from '../../api/public';
import type { NewsArticle, Ad } from '../../types';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';

const formatDate = (article: NewsArticle) => {
  const d = article.publishDate ?? article.createdAt;
  return new Date(d).toLocaleDateString('is-IS', { year: 'numeric', month: 'long', day: 'numeric' });
};

const stripHtml = (html: string) =>
  html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);

const extractFirstImage = (html: string): string | null => {
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? m[1] : null;
};

// ── Ad components ──────────────────────────────────────────────────────────────

const MainBannerAd: React.FC<{ ad: Ad }> = ({ ad }) => (
  <Box
    component="a"
    href={ad.linkUrl}
    target="_blank"
    rel="noopener noreferrer"
    sx={{
      display: 'block',
      textDecoration: 'none',
      width: '100%',
      overflow: 'hidden',
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      bgcolor: 'grey.50',
      position: 'relative',
      '&:hover img': { transform: 'scale(1.01)' },
    }}
  >
    {ad.imageUrl ? (
      <Box
        component="img"
        src={ad.imageUrl}
        alt={ad.title}
        sx={{ width: '100%', height: { xs: 90, sm: 120, md: 150 }, objectFit: 'cover', display: 'block', transition: 'transform 0.3s' }}
      />
    ) : (
      <Box sx={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 3 }}>
        <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 700 }}>{ad.title}</Typography>
      </Box>
    )}
    <Box sx={{
      position: 'absolute', top: 6, right: 8,
      bgcolor: 'rgba(0,0,0,0.45)', color: 'white',
      fontSize: '0.65rem', px: 0.75, py: 0.25, borderRadius: 0.5, letterSpacing: 0.5,
    }}>
      AUGLÝSING
    </Box>
  </Box>
);

const SidebarAd: React.FC<{ ad: Ad }> = ({ ad }) => (
  <Box
    component="a"
    href={ad.linkUrl}
    target="_blank"
    rel="noopener noreferrer"
    sx={{
      display: 'block',
      textDecoration: 'none',
      width: '100%',
      borderRadius: 2,
      border: '1px solid',
      borderColor: 'divider',
      overflow: 'hidden',
      bgcolor: 'grey.50',
      mb: 2,
      position: 'relative',
      '&:hover': { boxShadow: 3 },
      transition: 'box-shadow 0.2s',
    }}
  >
    {ad.imageUrl ? (
      <Box component="img" src={ad.imageUrl} alt={ad.title}
        sx={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
    ) : (
      <Box sx={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2, textAlign: 'center' }}>
        <Typography variant="body1" color="text.secondary" fontWeight={700}>{ad.title}</Typography>
      </Box>
    )}
    <Box sx={{
      position: 'absolute', top: 6, right: 6,
      bgcolor: 'rgba(0,0,0,0.45)', color: 'white',
      fontSize: '0.6rem', px: 0.75, py: 0.25, borderRadius: 0.5, letterSpacing: 0.5,
    }}>
      AUGLÝSING
    </Box>
  </Box>
);

const IntegratedAd: React.FC<{ ad: Ad }> = ({ ad }) => (
  <Card
    elevation={0}
    sx={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      border: '1px solid',
      borderColor: 'warning.light',
      borderRadius: 2,
      overflow: 'hidden',
      bgcolor: 'warning.50',
      position: 'relative',
    }}
  >
    <Box
      component="a"
      href={ad.linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1, textDecoration: 'none', color: 'inherit', '&:hover': { opacity: 0.9 } }}
    >
      {ad.imageUrl && (
        <Box component="img" src={ad.imageUrl} alt={ad.title}
          sx={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
      )}
      {!ad.imageUrl && (
        <Box sx={{ height: 200, bgcolor: 'warning.100', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Typography variant="h6" color="warning.dark" fontWeight={700} textAlign="center" px={2}>{ad.title}</Typography>
        </Box>
      )}
      <Box sx={{ p: 2, flexGrow: 1 }}>
        <Typography variant="caption" sx={{ color: 'warning.dark', fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase', fontSize: '0.65rem' }}>
          Auglýsing
        </Typography>
        {ad.imageUrl && (
          <Typography variant="subtitle2" sx={{ mt: 0.5, fontWeight: 700, color: 'text.primary' }}>
            {ad.title}
          </Typography>
        )}
      </Box>
    </Box>
  </Card>
);

// ── Article card ────────────────────────────────────────────────────────────────

const ArticleCard: React.FC<{ article: NewsArticle; featured?: boolean }> = ({ article, featured }) => {
  const imgSrc = article.imageUrl || extractFirstImage(article.content);
  const excerpt = stripHtml(article.content);

  return (
    <Card elevation={0} sx={{
      height: '100%', display: 'flex', flexDirection: 'column',
      border: '1px solid', borderColor: 'divider', borderRadius: 2, overflow: 'hidden',
      transition: 'box-shadow 0.2s, transform 0.2s',
      '&:hover': { boxShadow: 4, transform: 'translateY(-2px)' },
    }}>
      <CardActionArea component={Link} to={`/article/${article.id}`} sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        {imgSrc ? (
          <Box component="img" src={imgSrc} alt={article.title}
            sx={{ width: '100%', height: featured ? 360 : 200, objectFit: 'cover', display: 'block', flexShrink: 0 }} />
        ) : (
          <Box sx={{ width: '100%', height: featured ? 360 : 200, bgcolor: 'primary.main', opacity: 0.08, flexShrink: 0 }} />
        )}
        <CardContent sx={{ flexGrow: 1, p: featured ? 3 : 2 }}>
          <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            {article.category && (
              <Chip label={article.category.name} size="small"
                sx={{ bgcolor: 'primary.main', color: 'white', fontWeight: 600, fontSize: '0.7rem' }} />
            )}
            <Typography variant="caption" color="text.secondary">{formatDate(article)}</Typography>
          </Box>
          <Typography variant={featured ? 'h4' : 'h6'} component="h2" gutterBottom
            sx={{ fontWeight: 700, lineHeight: 1.3, color: 'text.primary' }}>
            {article.title}
          </Typography>
          {excerpt && (
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
              {excerpt}{excerpt.length >= 160 ? '…' : ''}
            </Typography>
          )}
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

// ── Home ────────────────────────────────────────────────────────────────────────

const AD_INTEGRATED_INTERVAL = 5; // insert an integrated ad every N articles

const Home: React.FC = () => {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string>('');

  useEffect(() => {
    Promise.all([fetchPublishedArticles(), fetchPublicAds()])
      .then(([a, d]) => { setArticles(a); setAds(d); })
      .finally(() => setLoading(false));
    fetchPublicSettings().then(s => setLogoUrl(s.logoUrl)).catch(() => {});
  }, []);

  const mainAds = ads.filter(a => a.position === 'main');
  const sidebarAds = ads.filter(a => a.position === 'sidebar');
  const integratedAds = ads.filter(a => a.position === 'integrated');

  const categories = Array.from(
    new Map(articles.filter(a => a.category).map(a => [a.category!.id, a.category!])).values()
  );

  const filtered = activeCategory ? articles.filter(a => a.category?.id === activeCategory) : articles;
  const [featured, ...rest] = filtered;

  // Interleave integrated ads into the article grid
  type GridItem = { type: 'article'; article: NewsArticle } | { type: 'ad'; ad: Ad };
  const gridItems: GridItem[] = [];
  let adIdx = 0;
  rest.forEach((article, i) => {
    gridItems.push({ type: 'article', article });
    if ((i + 1) % AD_INTEGRATED_INTERVAL === 0 && adIdx < integratedAds.length) {
      gridItems.push({ type: 'ad', ad: integratedAds[adIdx++] });
    }
  });

  const hasSidebar = sidebarAds.length > 0;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      {/* Header */}
      <AppBar position="sticky" elevation={1}>
        <Toolbar sx={{ maxWidth: 1200, width: '100%', mx: 'auto', px: { xs: 2, md: 3 } }}>
          <Box component={Link} to="/" sx={{ textDecoration: 'none', color: 'inherit', flexGrow: 1 }}>
            {logoUrl ? (
              <Box
                component="img"
                src={logoUrl}
                alt="Aflafréttir"
                sx={{ height: 40, maxWidth: 220, objectFit: 'contain', display: 'block' }}
              />
            ) : (
              <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: -0.5, lineHeight: 1.2 }}>
                Aflafréttir
              </Typography>
            )}
            <Typography variant="caption" sx={{ fontWeight: 600, letterSpacing: 1, opacity: 0.85 }}>
              SJÁVARÚTVEGSFRÉTTIR ÍSLANDS
            </Typography>
          </Box>
          <Button component={Link} to="/admin" variant="outlined" color="inherit" size="small" sx={{ ml: 2, borderColor: 'white' }}>
            Stjórnborð
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {/* Main banner ad */}
        {mainAds.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <MainBannerAd ad={mainAds[0]} />
          </Box>
        )}

        {/* Category filter pills */}
        {categories.length > 0 && (
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
            <Chip label="Allar fréttir" onClick={() => setActiveCategory(null)}
              color={activeCategory === null ? 'primary' : 'default'}
              variant={activeCategory === null ? 'filled' : 'outlined'} sx={{ fontWeight: 600 }} />
            {categories.map(cat => (
              <Chip key={cat.id} label={cat.name} onClick={() => setActiveCategory(cat.id)}
                color={activeCategory === cat.id ? 'primary' : 'default'}
                variant={activeCategory === cat.id ? 'filled' : 'outlined'} sx={{ fontWeight: 600 }} />
            ))}
          </Box>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}><CircularProgress /></Box>
        ) : filtered.length === 0 ? (
          <Typography color="text.secondary" textAlign="center" sx={{ py: 8 }}>Engar fréttir fundust.</Typography>
        ) : (
          <Grid container spacing={3}>
            {/* Main content column */}
            <Grid size={{ xs: 12, md: hasSidebar ? 8 : 12 }}>
              {/* Featured article */}
              {featured && (
                <>
                  <Box sx={{ mb: 3 }}>
                    <ArticleCard article={featured} featured />
                  </Box>
                  <Divider sx={{ mb: 3 }} />
                </>
              )}

              {/* Article grid with integrated ads */}
              {gridItems.length > 0 && (
                <>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 1.5 }}>
                    Nýjustu fréttir
                  </Typography>
                  <Grid container spacing={2.5} sx={{ mt: 0.5 }}>
                    {gridItems.map((item, idx) =>
                      item.type === 'article' ? (
                        <Grid key={item.article.id} size={{ xs: 12, sm: 6 }}>
                          <ArticleCard article={item.article} />
                        </Grid>
                      ) : (
                        <Grid key={`ad-${idx}`} size={{ xs: 12, sm: 6 }}>
                          <IntegratedAd ad={item.ad} />
                        </Grid>
                      )
                    )}
                  </Grid>
                </>
              )}
            </Grid>

            {/* Sidebar */}
            {hasSidebar && (
              <Grid size={{ xs: 12, md: 4 }}>
                <Box sx={{ position: 'sticky', top: 80 }}>
                  <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 1.5, display: 'block', mb: 1 }}>
                    Auglýsingar
                  </Typography>
                  {sidebarAds.map(ad => <SidebarAd key={ad.id} ad={ad} />)}
                </Box>
              </Grid>
            )}
          </Grid>
        )}
      </Container>

      {/* Footer */}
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

export default Home;
