import React from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  Toolbar, 
  Typography, 
  Drawer, 
  List, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText, 
  Box, 
  CssBaseline, 
  IconButton, 
  FormControl, 
  InputLabel, 
  Select, 
  MenuItem, 
  BottomNavigation, 
  BottomNavigationAction, 
  useMediaQuery 
} from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';
import { FaHome, FaTachometerAlt, FaTruck, FaClock, FaSun, FaMoon, FaDatabase } from 'react-icons/fa';
import logo from '/src/assets/logo.png';
import { useThemeContext } from '../context/ThemeContext';
import { useFleet } from '../context/FleetContext';
import { apiKeys } from '../services/api';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';

const drawerWidth = 240;

const Root = styled(Box)({
  display: 'flex',
});

const DrawerStyled = styled(Drawer)(({ theme }) => ({
  width: drawerWidth,
  flexShrink: 0,
  [`& .MuiDrawer-paper`]: {
    width: drawerWidth,
    boxSizing: 'border-box',
    backgroundColor: theme.palette.background.default,
    borderRight: `1px solid ${theme.palette.divider}`,
  },
}));

const Content = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
  overflow: 'hidden',
}));

const menuItems = [
  { text: 'Inicio', shortText: 'Inicio', path: '/', icon: <FaHome /> },
  { text: 'Ruta', shortText: 'Ruta', path: '/avance-por-ruta', icon: <FaTachometerAlt /> },
  { text: 'Entregas', shortText: 'Entregas', path: '/avance-por-cliente', icon: <FaClock /> },
  { text: 'Capacidad', shortText: 'Capacidad', path: '/capacidad-por-camion', icon: <FaTruck /> },
  { text: 'Datos', shortText: 'Datos', path: '/data', icon: <FaDatabase /> },
];

function MainLayout() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isExtraSmall = useMediaQuery('(max-width:350px)');
  const { mode, toggleTheme } = useThemeContext();
  const { activeApi, switchApi, selectedDate, changeDate } = useFleet();
  const location = useLocation();
  const navigate = useNavigate();

  const handleApiChange = (event) => {
    switchApi(event.target.value);
  };

  const handleDateChange = (newValue) => {
    changeDate(newValue ? newValue.format('YYYY-MM-DD') : '');
  };

  return (
    <Root>
      <CssBaseline />
      
      {!isMobile && (
        <DrawerStyled variant="permanent" sx={{ 
          '& .MuiDrawer-paper': { 
            borderTop: 'none !important',
            borderBottom: 'none !important',
          } 
        }}>
          <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Typography variant="h5" noWrap sx={{ fontWeight: 'bold' }}>SimplyAYA</Typography>
          </Toolbar>
          
          <Box sx={{ overflow: 'auto' }}>
            <List>
              {menuItems.map((item) => (
                <ListItemButton 
                  key={item.text} 
                  component={NavLink} 
                  to={item.path}
                  sx={{
                      '&.active': {
                          backgroundColor: theme.palette.primary.main,
                          color: theme.palette.primary.contrastText,
                          '& .MuiListItemIcon-root': { color: theme.palette.primary.contrastText },
                          '&:hover': {
                              backgroundColor: theme.palette.primary.main,
                          }
                      },
                      '&:hover': {
                          backgroundColor: theme.palette.action.hover,
                          color: 'inherit',
                          '& .MuiListItemIcon-root': { color: 'inherit' },
                      }
                  }}
                >
                  <ListItemIcon sx={{ color: theme.palette.text.secondary }}>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              ))}
            </List>
          </Box>
        </DrawerStyled>
      )}

      <Content component="main">
        {/* Header Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            borderBottom: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.default,
            flexShrink: 0,
            zIndex: 1100,
          }}
        >
          {/* Top Row: Logo & Theme */}
          <Box sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            px: 2,
            height: isMobile ? '50px' : '64px',
            position: 'relative'
          }}>
            {!isMobile ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <FormControl variant="standard" size="small" sx={{ minWidth: 120 }}>
                    <InputLabel id="api-select-label">API</InputLabel>
                    <Select
                        labelId="api-select-label"
                        id="api-select"
                        value={activeApi}
                        label="API"
                        onChange={handleApiChange}
                        sx={{
                            '.MuiInput-underline:before, .MuiInput-underline:after, .MuiInput-underline:hover:not(.Mui-disabled):before': { borderBottom: 'none !important' },
                        }}
                    >
                        {Object.keys(apiKeys).map((key) => (
                            <MenuItem key={key} value={key}>{key}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
                
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                        label="Fecha"
                        value={dayjs(selectedDate)}
                        onChange={handleDateChange}
                        sx={{ 
                            maxWidth: 140,
                            '& .MuiInputBase-root::before, & .MuiInputBase-root::after': {
                              borderBottom: 'none !important',
                            },
                        }}
                        slotProps={{
                            textField: {
                                variant: 'standard',
                                size: 'small',
                                InputLabelProps: { shrink: true },
                                readOnly: true,
                            },
                        }}
                    />
                </LocalizationProvider>
              </Box>
            ) : (
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold', letterSpacing: 1, color: theme.palette.primary.main }}>
                SIMPLI
              </Typography>
            )}

            {/* Logo - Centered on desktop and mobile */}
            <Box sx={{ 
              position: 'absolute', 
              left: '50%', 
              transform: 'translateX(-50%)', 
              display: 'flex', 
              alignItems: 'center' 
            }}>
                <img src={logo} alt="Logo" style={{ height: isMobile ? '24px' : '40px' }} />
            </Box>

            <IconButton onClick={toggleTheme} color="inherit" size={isMobile ? "small" : "medium"}>
                {mode === 'dark' ? <FaSun /> : <FaMoon />}
            </IconButton>
          </Box>

          {/* Mobile Filter Row */}
          {isMobile && (
            <Box sx={{ 
              px: 2, 
              pb: 1.5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 1.5,
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}>
              {/* API Container */}
              <Box sx={{ 
                flex: 1,
                display: 'flex', 
                alignItems: 'center', 
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 0,
                height: '36px',
                backgroundColor: theme.palette.background.default,
                px: 1
              }}>
                <FormControl variant="standard" size="small" fullWidth>
                    <Select
                        value={activeApi}
                        onChange={handleApiChange}
                        sx={{
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            '.MuiInput-underline:before, .MuiInput-underline:after': { borderBottom: 'none !important' },
                        }}
                    >
                        {Object.keys(apiKeys).map((key) => (
                            <MenuItem key={key} value={key} sx={{ fontSize: '0.75rem' }}>{key}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
              </Box>

              {/* Date Container */}
              <Box sx={{ 
                flex: 1,
                display: 'flex', 
                alignItems: 'center', 
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 0,
                height: '36px',
                backgroundColor: theme.palette.background.default,
                px: 1
              }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                        value={dayjs(selectedDate)}
                        onChange={handleDateChange}
                        sx={{ 
                            width: '100%',
                            '& .MuiInputBase-root::before, & .MuiInputBase-root::after': {
                              borderBottom: 'none !important',
                            },
                        }}
                        slotProps={{
                            textField: {
                                variant: 'standard',
                                size: 'small',
                                inputProps: { 
                                  style: { 
                                    fontSize: '0.75rem', 
                                    fontWeight: 'bold',
                                    textAlign: 'center',
                                    padding: 0
                                  } 
                                },
                                readOnly: true,
                            },
                        }}
                    />
                </LocalizationProvider>
              </Box>
            </Box>
          )}
        </Box>

        <Box sx={{ 
          flexGrow: 1, 
          overflow: 'auto', 
          p: isMobile ? 1 : 0,
          mb: isMobile ? '56px' : 0 // Margin for bottom nav
        }}>
            <Outlet />
        </Box>

        {isMobile && (
          <BottomNavigation
            showLabels
            value={menuItems.findIndex(item => {
              if (item.path === '/') return location.pathname === '/';
              return location.pathname.startsWith(item.path);
            })}
            onChange={(event, newValue) => {
              navigate(menuItems[newValue].path);
            }}
            sx={{ 
              borderTop: `1px solid ${theme.palette.divider}`,
              height: 56,
              position: 'fixed',
              bottom: 0,
              width: '100%',
              zIndex: 1000,
            }}
          >
            {menuItems.map((item) => (
              <BottomNavigationAction 
                key={item.text} 
                label={item.shortText} 
                icon={item.icon} 
              />
            ))}
          </BottomNavigation>
        )}
      </Content>
    </Root>
  );
}

export default MainLayout;