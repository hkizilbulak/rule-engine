import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      <AppBar position="static" elevation={2}>
        <Toolbar>
          <Typography variant="h6" sx={{ fontWeight: 700, mr: 4 }}>
            🎯 Kartezya Kampanya Kural Motoru
          </Typography>
          <Button
            color="inherit"
            startIcon={<AdminPanelSettingsIcon />}
            onClick={() => navigate('/admin')}
            sx={{ fontWeight: location.pathname === '/admin' ? 700 : 400, borderBottom: location.pathname === '/admin' ? '2px solid white' : 'none' }}
          >
            Admin Panel
          </Button>
          <Button
            color="inherit"
            startIcon={<ShoppingCartIcon />}
            onClick={() => navigate('/checkout')}
            sx={{ ml: 1, fontWeight: location.pathname === '/checkout' ? 700 : 400, borderBottom: location.pathname === '/checkout' ? '2px solid white' : 'none' }}
          >
            Ödeme Simülatörü
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ mt: 3, mb: 3, flex: 1 }}>
        <Outlet />
      </Container>
    </Box>
  );
}
