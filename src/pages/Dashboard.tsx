import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { listArticles } from '../api/articles';
import { listCategories } from '../api/categories';
import { listAds } from '../api/ads';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';

interface Stats {
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  totalCategories: number;
  activeCategories: number;
  totalAds: number;
  activeAds: number;
}

const StatBox: React.FC<{ label: string; value: number; color?: string }> = ({ label, value, color }) => (
  <Box sx={{ textAlign: 'center', px: 2 }}>
    <Typography variant="h3" sx={{ fontWeight: 800, color: color ?? 'primary.main' }}>{value}</Typography>
    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>{label}</Typography>
  </Box>
);

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    Promise.all([listArticles(), listCategories(), listAds()])
      .then(([articles, cats, ads]) => {
        setStats({
          totalArticles: articles.length,
          publishedArticles: articles.filter(a => a.published).length,
          draftArticles: articles.filter(a => !a.published).length,
          totalCategories: cats.length,
          activeCategories: cats.filter(c => c.isActive).length,
          totalAds: ads.length,
          activeAds: ads.filter(a => a.active).length,
        });
      })
      .catch(() => setStats(null))
      .finally(() => setLoadingStats(false));
  }, []);

  const navCards = [
    { to: '/articles', icon: '📰', title: 'Fréttir', description: 'Búa til, skoða, breyta og eyða fréttum' },
    { to: '/categories', icon: '🗂️', title: 'Flokkar', description: 'Stjórna flokkum frétta' },
    { to: '/ads', icon: '📢', title: 'Auglýsingar', description: 'Stjórna auglýsingum á vefsíðu' },
    { to: '/users', icon: '👤', title: 'Notendur', description: 'Stjórna notendum og aðgangsheimildum' },
    { to: '/reports', icon: '📊', title: 'Afla skýrslur', description: 'Skoða skýrslur um fiskveiðiiðnaðinn á Íslandi' },
  ];

  return (
    <Layout>
      <Container maxWidth="xl" sx={{ py: 4, width: '100%' }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Stjórnborð
        </Typography>

        {/* Stats row */}
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="overline" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: 1, display: 'block', mb: 2 }}>
              Yfirlit
            </Typography>
            {loadingStats ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}><CircularProgress size={28} /></Box>
            ) : stats ? (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0, justifyContent: 'space-around', alignItems: 'center' }}>
                <StatBox label="Fréttir" value={stats.totalArticles} />
                <Divider orientation="vertical" flexItem />
                <StatBox label="Birtar" value={stats.publishedArticles} color="success.main" />
                <Divider orientation="vertical" flexItem />
                <StatBox label="Drög" value={stats.draftArticles} color="warning.main" />
                <Divider orientation="vertical" flexItem />
                <StatBox label="Flokkar" value={stats.totalCategories} />
                <Divider orientation="vertical" flexItem />
                <StatBox label="Virkir flokkar" value={stats.activeCategories} color="success.main" />
                <Divider orientation="vertical" flexItem />
                <StatBox label="Auglýsingar" value={stats.totalAds} />
                <Divider orientation="vertical" flexItem />
                <StatBox label="Virkar auglýsingar" value={stats.activeAds} color="success.main" />
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary" textAlign="center">Gat ekki sótt tölfræði</Typography>
            )}
          </CardContent>
        </Card>

        {/* Navigation cards */}
        <Typography variant="h5" gutterBottom sx={{ mb: 2 }}>Flýtitenglar</Typography>
        <Grid container spacing={3}>
          {navCards.map((card) => (
            <Grid size={{ xs: 12, md: 6, lg: 3 }} key={card.to}>
              <Card
                component={Link}
                to={card.to}
                sx={{
                  textDecoration: 'none',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': { transform: 'translateY(-4px)', boxShadow: 4 },
                }}
              >
                <CardContent>
                  <Typography variant="h4" component="h2" gutterBottom color="primary">
                    {card.icon} {card.title}
                  </Typography>
                  {stats && card.to === '/articles' && (
                    <Box sx={{ mb: 1, display: 'flex', gap: 0.5 }}>
                      <Chip label={`${stats.publishedArticles} birtar`} size="small" color="success" />
                      <Chip label={`${stats.draftArticles} drög`} size="small" color="default" />
                    </Box>
                  )}
                  {stats && card.to === '/categories' && (
                    <Box sx={{ mb: 1 }}>
                      <Chip label={`${stats.activeCategories} virkir`} size="small" color="success" />
                    </Box>
                  )}
                  {stats && card.to === '/ads' && (
                    <Box sx={{ mb: 1 }}>
                      <Chip label={`${stats.activeAds} virkar`} size="small" color="success" />
                    </Box>
                  )}
                  <Typography variant="body1" color="text.secondary">
                    {card.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Layout>
  );
};

export default Dashboard;
