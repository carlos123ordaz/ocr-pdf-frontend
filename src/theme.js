import { createTheme } from '@mui/material/styles'

const theme = createTheme({
    palette: {
        primary: {
            main: '#1F49B6',
            light: '#4E7CDD',
            dark: '#0B3D5C',
            contrastText: '#ffffff',
        },
        secondary: {
            main: '#4E7CDD',
            light: '#7A9FE8',
            dark: '#1F49B6',
            contrastText: '#ffffff',
        },
        background: {
            default: '#F5F7FA',
            paper: '#FFFFFF',
        },
        text: {
            primary: '#0B3D5C',
            secondary: '#4A5568',
        },
        divider: '#E2E8F0',
        success: {
            main: '#10B981',
            light: '#34D399',
        },
        error: {
            main: '#EF4444',
            light: '#F87171',
        },
        warning: {
            main: '#F59E0B',
            light: '#FBBF24',
        },
    },
    typography: {
        fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
        h3: {
            fontWeight: 700,
            color: '#0B3D5C',
        },
        h4: {
            fontWeight: 700,
            color: '#0B3D5C',
        },
        h5: {
            fontWeight: 700,
            color: '#0B3D5C',
        },
        h6: {
            fontWeight: 600,
            color: '#0B3D5C',
        },
        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 12,
    },
    shadows: [
        'none',
        '0 1px 3px 0 rgba(11, 61, 92, 0.08), 0 1px 2px 0 rgba(11, 61, 92, 0.06)',
        '0 4px 6px -1px rgba(11, 61, 92, 0.08), 0 2px 4px -1px rgba(11, 61, 92, 0.06)',
        '0 10px 15px -3px rgba(11, 61, 92, 0.08), 0 4px 6px -2px rgba(11, 61, 92, 0.05)',
        '0 20px 25px -5px rgba(11, 61, 92, 0.08), 0 10px 10px -5px rgba(11, 61, 92, 0.04)',
        '0 25px 50px -12px rgba(11, 61, 92, 0.15)',
        ...Array(19).fill('none'),
    ],
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    padding: '10px 24px',
                    fontSize: '15px',
                    fontWeight: 600,
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: '0 4px 12px rgba(31, 73, 182, 0.25)',
                    },
                },
                contained: {
                    '&:hover': {
                        boxShadow: '0 6px 20px rgba(31, 73, 182, 0.35)',
                    },
                },
                outlined: {
                    borderWidth: 2,
                    '&:hover': {
                        borderWidth: 2,
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    boxShadow: '0 1px 3px 0 rgba(11, 61, 92, 0.08), 0 1px 2px 0 rgba(11, 61, 92, 0.06)',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                },
                elevation1: {
                    boxShadow: '0 1px 3px 0 rgba(11, 61, 92, 0.08), 0 1px 2px 0 rgba(11, 61, 92, 0.06)',
                },
                elevation2: {
                    boxShadow: '0 4px 6px -1px rgba(11, 61, 92, 0.08), 0 2px 4px -1px rgba(11, 61, 92, 0.06)',
                },
                elevation3: {
                    boxShadow: '0 10px 15px -3px rgba(11, 61, 92, 0.08), 0 4px 6px -2px rgba(11, 61, 92, 0.05)',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    fontWeight: 600,
                },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    backgroundColor: '#E2E8F0',
                },
                bar: {
                    borderRadius: 10,
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                root: {
                    borderColor: '#E2E8F0',
                },
                head: {
                    backgroundColor: '#F8FAFC',
                    fontWeight: 700,
                    color: '#475569',
                },
            },
        },
    },
})

export default theme