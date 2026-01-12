import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import CssBaseline from '@mui/material/CssBaseline';
import { FleetProvider } from './context/FleetContext.jsx';
import { CustomThemeProvider } from './context/ThemeContext.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <CustomThemeProvider>
      <CssBaseline />
      <FleetProvider>
        <App />
      </FleetProvider>
    </CustomThemeProvider>
  </React.StrictMode>,
);