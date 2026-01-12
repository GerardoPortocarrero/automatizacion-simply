import React, { createContext, useState, useMemo, useContext, useEffect } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider } from '@mui/material/styles';

const ThemeContext = createContext();

export const useThemeContext = () => useContext(ThemeContext);

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#F40009',
      dark: '#c00007',
    },
    secondary: {
      main: '#6c757d',
    },
    background: {
      default: '#111111',
      paper: '#111111',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#a0a0a0',
    },
    divider: '#333333',
    success: { main: '#00C49F' },
    warning: { main: '#FFBB28' },
    error: { main: '#FF0000' },
  },
    typography: {
    fontFamily: [
      'Roboto',
      'sans-serif',
    ].join(','),
    fontWeightLight: 400, // All weights to 400
    fontWeightRegular: 400,
    fontWeightMedium: 400,
    fontWeightBold: 400,
    lineHeight: 1.5,
    // Ensure all variants inherit base styles if not otherwise specified
    h1: { fontWeight: 400, lineHeight: 1.5 },
    h2: { fontWeight: 400, lineHeight: 1.5 },
    h3: { fontWeight: 400, lineHeight: 1.5 },
    h4: { fontWeight: 400, lineHeight: 1.5 },
    h5: { fontWeight: 400, lineHeight: 1.5 },
    h6: { fontWeight: 400, lineHeight: 1.5 },
    subtitle1: { fontWeight: 400, lineHeight: 1.5 },
    subtitle2: { fontWeight: 400, lineHeight: 1.5 },
    body1: { fontWeight: 400, lineHeight: 1.5 },
    body2: { fontWeight: 400, lineHeight: 1.5 },
    button: { fontWeight: 400, lineHeight: 1.5, textTransform: 'none' }, // Also apply textTransform: 'none' as in button styleOverrides
    caption: { fontWeight: 400, lineHeight: 1.5 },
    overline: { fontWeight: 400, lineHeight: 1.5 },
  },
  components: {
    MuiTypography: {
        defaultProps: {
            variantMapping: {
                h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', h5: 'h5', h6: 'h6',
                subtitle1: 'p', subtitle2: 'p', body1: 'p', body2: 'p',
                button: 'span', caption: 'span', overline: 'span',
            },
        },
        styleOverrides: {
            root: {
                // Ensure typography elements do not have default margins
                marginTop: 0,
                marginBottom: 0,
            },
        },
    },
    // Global override for sharp edges and no shadows
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: 'none',
          textTransform: 'none', // Keep button text casing as is
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: 'none',
          border: `1px solid #333333`, // Add a subtle border for definition
        },
      },
    },
    MuiDrawer: {
        styleOverrides: {
            paper: {
                borderRadius: 0,
                boxShadow: 'none',
            }
        }
    },
    MuiAppBar: {
        styleOverrides: {
            root: {
                borderRadius: 0,
                boxShadow: 'none',
            }
        }
    },
    // Style for form inputs (TextFields)
    MuiInputBase: {
        styleOverrides: {
            root: {
                backgroundColor: 'transparent', // Fondo Secundario/Alternativo
                '&:before': {
                    borderBottom: '1px solid #333333 !important',
                },
                '&:hover:not(.Mui-disabled):before': {
                    borderBottom: '1px solid #F40009 !important',
                },
                '&.Mui-focused:after': {
                    borderBottom: '2px solid #F40009',
                }
            }
        }
    },
     MuiInput: { // Specifically for standard variant
        styleOverrides: {
            root: {
                '&:before': {
                    borderBottom: '1px solid #333333',
                },
                 '&:hover:not(.Mui-disabled):before': {
                    borderBottom: '1px solid #F40009',
                },
            }
        }
     },
     MuiTableCell: {
        styleOverrides: {
            root: {
                borderBottom: `1px solid #333333`, // Subtle border as per design guide
            },
        },
     },
  },
});

const lightTheme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#F40009',
            dark: '#c00007',
        },
        secondary: {
            main: '#6c757d',
        },
        background: {
            default: '#ffffff',
            paper: '#ffffff',
        },
        text: {
            primary: '#000000',
            secondary: '#555555',
        },
        divider: '#e0e0e0',
        success: { main: '#00a080' },
        warning: { main: '#ffaa00' },
        error: { main: '#d32f2f' },
    },
    typography: {
    fontFamily: [
      'Roboto',
      'sans-serif',
    ].join(','),
    fontWeightLight: 400, // All weights to 400
    fontWeightRegular: 400,
    fontWeightMedium: 400,
    fontWeightBold: 400,
    lineHeight: 1.5,
    // Ensure all variants inherit base styles if not otherwise specified
    h1: { fontWeight: 400, lineHeight: 1.5 },
    h2: { fontWeight: 400, lineHeight: 1.5 },
    h3: { fontWeight: 400, lineHeight: 1.5 },
    h4: { fontWeight: 400, lineHeight: 1.5 },
    h5: { fontWeight: 400, lineHeight: 1.5 },
    h6: { fontWeight: 400, lineHeight: 1.5 },
    subtitle1: { fontWeight: 400, lineHeight: 1.5 },
    subtitle2: { fontWeight: 400, lineHeight: 1.5 },
    body1: { fontWeight: 400, lineHeight: 1.5 },
    body2: { fontWeight: 400, lineHeight: 1.5 },
    button: { fontWeight: 400, lineHeight: 1.5, textTransform: 'none' }, // Also apply textTransform: 'none' as in button styleOverrides
    caption: { fontWeight: 400, lineHeight: 1.5 },
    overline: { fontWeight: 400, lineHeight: 1.5 },
  },
  components: {
    MuiTypography: {
        defaultProps: {
            variantMapping: {
                h1: 'h1', h2: 'h2', h3: 'h3', h4: 'h4', h5: 'h5', h6: 'h6',
                subtitle1: 'p', subtitle2: 'p', body1: 'p', body2: 'p',
                button: 'span', caption: 'span', overline: 'span',
            },
        },
        styleOverrides: {
            root: {
                // Ensure typography elements do not have default margins
                marginTop: 0,
                marginBottom: 0,
            },
        },
    },
    // Global override for sharp edges and no shadows
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: 'none',
          textTransform: 'none', // Keep button text casing as is
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          boxShadow: 'none',
          border: `1px solid #e0e0e0`, // Add a subtle border for definition
        },
      },
    },
    MuiDrawer: {
        styleOverrides: {
            paper: {
                borderRadius: 0,
                boxShadow: 'none',
            }
        }
    },
    MuiAppBar: {
        styleOverrides: {
            root: {
                borderRadius: 0,
                boxShadow: 'none',
            }
        }
    },
    // Style for form inputs (TextFields)
    MuiInputBase: {
        styleOverrides: {
            root: {
                backgroundColor: 'transparent',
                '&:before': {
                    borderBottom: '1px solid #e0e0e0 !important',
                },
                '&:hover:not(.Mui-disabled):before': {
                    borderBottom: '1px solid #F40009 !important',
                },
                '&.Mui-focused:after': {
                    borderBottom: '2px solid #F40009',
                }
            }
        }
    },
     MuiInput: { // Specifically for standard variant
        styleOverrides: {
            root: {
                '&:before': {
                    borderBottom: '1px solid #e0e0e0',
                },
                 '&:hover:not(.Mui-disabled):before': {
                    borderBottom: '1px solid #F40009',
                },
            }
        }
     },
     MuiTableCell: {
        styleOverrides: {
            root: {
                borderBottom: `1px solid #e0e0e0`, // Subtle border as per design guide
            },
        },
     },
  },
});

export const CustomThemeProvider = ({ children }) => {
  const [mode, setMode] = useState('dark');

  useEffect(() => {
    const body = document.body;
    body.classList.remove('light', 'dark');
    body.classList.add(mode);
  }, [mode]);

  const toggleTheme = () => {
    setMode((prevMode) => (prevMode === 'light' ? 'dark' : 'light'));
  };

  const theme = useMemo(() => (mode === 'light' ? lightTheme : darkTheme), [mode]);

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <MuiThemeProvider theme={theme}>
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
};
