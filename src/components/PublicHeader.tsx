import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import { fetchPublicSettings } from '../api/public';

// Shared public-site top bar (used on the home page, article pages, etc.)
// so every page presents the exact same header instead of each page
// re-implementing its own slightly different version.
const PublicHeader: React.FC = () => {
  const [logoUrl, setLogoUrl] = useState<string>('');

  useEffect(() => {
    fetchPublicSettings().then((s) => setLogoUrl(s.logoUrl)).catch(() => {});
  }, []);

  return (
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
  );
};

export default PublicHeader;
