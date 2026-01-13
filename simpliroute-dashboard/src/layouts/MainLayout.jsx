import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { Toolbar, Typography, Drawer, List, ListItemButton, ListItemIcon, ListItemText, Box, CssBaseline, IconButton, FormControl, InputLabel, Select, MenuItem, Divider, TextField } from '@mui/material';
import { styled, useTheme } from '@mui/material/styles';
import { FaTachometerAlt, FaTruck, FaClock, FaSun, FaMoon, FaDatabase } from 'react-icons/fa';
import logo from '/src/assets/logo.png';
import { useThemeContext } from '../context/ThemeContext';
import { useFleet } from '../context/FleetContext';
import { apiKeys } from '../services/api';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs'; // Import dayjs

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

const Content = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  height: '100vh',
});

const menuItems = [
  { text: 'Reporte Ruta', path: '/avance-por-ruta', icon: <FaTachometerAlt /> },
  { text: 'Reporte Entregas', path: '/avance-por-cliente', icon: <FaClock /> },
  { text: 'Reporte Capacidad', path: '/capacidad-por-camion', icon: <FaTruck /> },
  { text: 'Datos', path: '/data', icon: <FaDatabase /> },
];

function MainLayout() {
  const theme = useTheme();
  const { mode, toggleTheme } = useThemeContext();
  const { activeApi, switchApi, selectedDate, changeDate } = useFleet();

  const handleApiChange = (event) => {
    switchApi(event.target.value);
  };

  const handleDateChange = (newValue) => {
    // newValue is a Dayjs object, convert to YYYY-MM-DD string
    changeDate(newValue ? newValue.format('YYYY-MM-DD') : '');
  };

  return (
    <Root>
      <CssBaseline />
      <DrawerStyled variant="permanent" sx={{ 
        color: 'red !important',
        // Esto busca el Paper interno del Drawer y le quita el borde
        '& .MuiDrawer-paper': { 
          borderTop: 'none !important',
          borderBottom: 'none !important',
        } 
      }}>
        <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Typography variant="h5" noWrap>SimplyAYA</Typography>
        </Toolbar>
        {/* API Selector was here, now moved to header */}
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
                        backgroundColor: theme.palette.action.hover, // Updated for consistency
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
      <Content component="main">
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between', // Changed to space-between to push items to ends
            position: 'relative',
            paddingY: 1,
            paddingX: 2,
            borderBottom: `1px solid ${theme.palette.divider}`,
            height: '64px', // Standard AppBar height for consistent spacing
          }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                {/* API Selector (left) */}
                <FormControl variant="standard" size="small" sx={{ minWidth: 120, mr: 2 }}>
                    <InputLabel id="api-select-label">API</InputLabel>
                    <Select
                        labelId="api-select-label"
                        id="api-select"
                        value={activeApi}
                        label="API"
                        onChange={handleApiChange}
                        sx={{
                            '.MuiInput-underline:before': { borderBottom: 'none !important' },
                            '.MuiInput-underline:after': { borderBottom: 'none !important' },
                            '.MuiInput-underline:hover:not(.Mui-disabled):before': { borderBottom: 'none !important' },
                        }}
                    >
                        {Object.keys(apiKeys).map((key) => (
                            <MenuItem key={key} value={key}>{key}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
                
                {/* Date Filter */}
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                    <DatePicker
                        label="Fecha"
                        value={dayjs(selectedDate)} // Convert string to Dayjs object for DatePicker
                        onChange={handleDateChange}
                        sx={{ // Apply sx directly here for higher specificity
                            width: 170,
                            // Ensure all variants of the underline are removed
                            '& .MuiInput-underline::before': { borderBottom: 'none !important' },
                            '& .MuiInput-underline::after': { borderBottom: 'none !important' },
                            '& .MuiInput-underline:hover:not(.Mui-disabled)::before': { borderBottom: 'none !important' },
                            // Specifically target the DatePicker's input base pseudo-elements if different
                            // from the general MuiInput-underline
                            '& .MuiInputBase-root': {
                                borderBottom: 'none !important',
                            },
                            '& .MuiInputBase-root::before': {
                              borderBottom: 'none !important',
                            },
                            '& .MuiInputBase-root::after': {
                              borderBottom: 'none !important',
                            },
                            '& .MuiInputBase-root:hover:not(.Mui-disabled)::before': {
                              borderBottom: 'none !important',
                            },
                            '& .MuiInputBase-root.Mui-focused::after': {
                              borderBottom: 'none !important',
                            },
                            // NEW: Target the specific generated class provided by the user
                            // This will likely have the highest specificity needed to override
                            '& .css-y0y3uq-MuiPickersInputBase-root-MuiPickersInput-root::before': {
                              borderBottom: 'none !important',
                            },
                            // Also consider the ::after part if it's related to the active state of this specific class
                            '& .css-y0y3uq-MuiPickersInputBase-root-MuiPickersInput-root::after': {
                              borderBottom: 'none !important',
                            },
                        }}
                        slotProps={{
                            textField: {
                                variant: 'standard',
                                InputLabelProps: {
                                    shrink: true,
                                },
                                readOnly: true, // Prevent manual typing
                            },
                        }}
                    />
                </LocalizationProvider>
            </Box>
            
            {/* Logo (centered) */}
            <Box sx={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center' }}>
                <img src={logo} alt="Logo Empresa" style={{ height: '40px' }} />
            </Box>

            {/* Theme Toggle (right) */}
            <IconButton onClick={toggleTheme} color="inherit" sx={{ position: 'absolute', right: 16 }}>
                {mode === 'dark' ? <FaSun /> : <FaMoon />}
            </IconButton>
        </Box>

        <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
            <Outlet />
        </Box>
      </Content>
    </Root>
  );
}

export default MainLayout;
