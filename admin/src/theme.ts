import { defaultTheme } from 'react-admin';

const typography = {
    fontFamily: [
        'Inter',
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'Arial',
        'sans-serif',
    ].join(','),
    h6: { fontWeight: 700 },
    body1: { fontSize: '0.95rem' },
    button: { textTransform: 'none' as const, fontWeight: 600 }
};

const shape = {
    borderRadius: 12, // Скругления как в современных дашбордах
};

const commonComponents = {
    ...defaultTheme.components,
    MuiButton: {
        styleOverrides: {
            root: { borderRadius: 8, padding: '8px 16px' },
            containedPrimary: {
                boxShadow: '0 4px 14px 0 rgba(255, 85, 0, 0.39)',
                '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: '0 6px 20px rgba(255, 85, 0, 0.4)',
                }
            }
        }
    },
    MuiCard: {
        styleOverrides: {
            root: {
                borderRadius: 16,
                backgroundImage: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
            },
        },
    },
};

export const darkTheme = {
    ...defaultTheme,
    palette: {
        mode: 'dark' as const,
        primary: { main: '#FF5500', light: '#ff7733', dark: '#cc4400', contrastText: '#ffffff' },
        secondary: { main: '#00BFFF', contrastText: '#ffffff' },
        background: { default: '#09090b', paper: '#18181b' },
        error: { main: '#ef4444' },
        warning: { main: '#f59e0b' },
        info: { main: '#3b82f6' },
        success: { main: '#10b981' },
    },
    typography,
    shape,
    components: {
        ...commonComponents,
        MuiAppBar: {
            styleOverrides: {
                root: { backgroundColor: '#18181b', backgroundImage: 'none', boxShadow: '0 1px 3px rgba(0,0,0,0.5)', color: '#ffffff' },
            },
        },
        MuiCard: { styleOverrides: { root: { ...commonComponents.MuiCard.styleOverrides.root, border: '1px solid #27272a', boxShadow: '0 4px 20px rgba(0,0,0,0.5)' } } },
        MuiPaper: { styleOverrides: { elevation1: { boxShadow: 'none', border: '1px solid #27272a' } } },
        MuiTableCell: { styleOverrides: { head: { fontWeight: 700, backgroundColor: '#18181b', borderBottom: '1px solid #3f3f46', color: '#a1a1aa' }, body: { borderBottom: '1px solid #27272a' } } },
        MuiTableRow: { styleOverrides: { root: { '&:hover': { backgroundColor: '#27272a !important' } } } },
        RaSidebar: { styleOverrides: { root: { '& .MuiPaper-root': { backgroundColor: '#09090b', borderRight: '1px solid #27272a' } } } },
        RaMenuItemLink: {
            styleOverrides: {
                root: {
                    borderRadius: 8, margin: '4px 8px', padding: '8px 16px', color: '#a1a1aa',
                    '&.RaMenuItemLink-active': { backgroundColor: '#FF550020', color: '#FF5500', fontWeight: 600, '& .MuiListItemIcon-root': { color: '#FF5500' } },
                    '&:hover': { backgroundColor: '#27272a', color: '#ffffff' }
                },
            },
        },
    },
};

export const lightTheme = {
    ...defaultTheme,
    palette: {
        mode: 'light' as const,
        primary: { main: '#FF5500', light: '#ff7733', dark: '#cc4400', contrastText: '#ffffff' },
        secondary: { main: '#4f46e5', contrastText: '#ffffff' },
        background: { default: '#f8fafc', paper: '#ffffff' },
        error: { main: '#ef4444' },
        warning: { main: '#f59e0b' },
        info: { main: '#3b82f6' },
        success: { main: '#10b981' },
        text: { primary: '#0f172a', secondary: '#64748b' }
    },
    typography,
    shape,
    components: {
        ...commonComponents,
        MuiAppBar: {
            styleOverrides: {
                root: { backgroundColor: '#ffffff', color: '#0f172a', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
            },
        },
        MuiCard: { styleOverrides: { root: { ...commonComponents.MuiCard.styleOverrides.root, border: '1px solid #e2e8f0' } } },
        MuiPaper: { styleOverrides: { elevation1: { boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' } } },
        MuiTableCell: { styleOverrides: { head: { fontWeight: 700, backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569' }, body: { borderBottom: '1px solid #e2e8f0' } } },
        MuiTableRow: { styleOverrides: { root: { '&:hover': { backgroundColor: '#f1f5f9 !important' } } } },
        RaSidebar: { styleOverrides: { root: { '& .MuiPaper-root': { backgroundColor: '#f8fafc', borderRight: '1px solid #e2e8f0' } } } },
        RaMenuItemLink: {
            styleOverrides: {
                root: {
                    borderRadius: 8, margin: '4px 8px', padding: '8px 16px', color: '#475569',
                    '&.RaMenuItemLink-active': { backgroundColor: '#FF550015', color: '#FF5500', fontWeight: 600, '& .MuiListItemIcon-root': { color: '#FF5500' } },
                    '&:hover': { backgroundColor: '#e2e8f0', color: '#0f172a' }
                },
            },
        },
    },
};
