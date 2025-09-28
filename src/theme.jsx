// src/theme.js
import { createTheme } from '@mui/material/styles';

export const highContrastTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#90caf9', // Light blue
    },
    background: {
      default: '#000000',
      paper: '#1a1a1a',
    },
    text: {
      primary: '#ffffff',
      secondary: '#e0e0e0',
    },
    error: { // Define error color for potential future use
        main: '#f44336',
    }
  },
  typography: {
    fontSize: 15, // Slightly larger base font size
    h4: { // Style for Home page title
        fontWeight: 700,
    },
    button: { // Style for Button text
        textTransform: 'none', // Prevent uppercase buttons if desired
        fontWeight: 600,
    }
  },
  components: {
     MuiButton: {
         styleOverrides: {
            root: { // Ensure minimum size for accessibility globally if desired
                 // minWidth: '48px',
                 // minHeight: '48px',
            },
            contained: { // High contrast contained buttons
                color: '#000', // Dark text on light blue background
                backgroundColor: '#90caf9',
                '&:hover': {
                     backgroundColor: '#e3f2fd', // Lighter blue on hover
                }
            },
            outlined: { // High contrast outlined buttons
                 borderColor: '#90caf9', // Use primary color for border
                 color: '#90caf9', // Use primary color for text
                  '&:hover': {
                     backgroundColor: 'rgba(144, 202, 249, 0.1)', // Slight primary bg tint on hover
                     borderColor: '#e3f2fd', // Lighter border on hover
                 }
            }
         }
     },
    MuiCircularProgress: {
      styleOverrides: {
        colorPrimary: {
          color: '#90caf9',
        },
      },
    },
     MuiPaper: {
        styleOverrides: {
            root: {
                border: '1px solid #424242'
            }
        }
     }
  },
});