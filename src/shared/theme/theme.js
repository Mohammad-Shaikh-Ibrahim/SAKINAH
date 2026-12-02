import { createTheme } from '@mui/material/styles';

export const tokens = {
  primary: {
    main: '#356854',
    light: '#63947b',
    dark: '#20493f',
    contrastText: '#ffffff',
  },
  secondary: {
    main: '#887044',
    light: '#ac925b',
    dark: '#6d5631',
    contrastText: '#ffffff',
  },
  background: {
    default: '#f6f7f0',
    paper: '#ffffff',
  },
  text: {
    primary: '#20352c',
    secondary: '#53665d',
  },
  status: {
    success: '#287452',
    warning: '#91630d',
    error: '#a6383a',
    info: '#4b6657',
  },
  dark: {
    primary: { main: '#a7c8ad', light: '#c9dfcc', dark: '#759c80', contrastText: '#17271d' },
    background: { default: '#16221b', paper: '#203027' },
    text: { primary: '#e7efe6', secondary: '#b1c5b6' },
  },
};

const sharedOverrides = {
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '2.5rem', fontWeight: 700 },
    h2: { fontSize: '2rem', fontWeight: 700 },
    h3: { fontSize: '1.75rem', fontWeight: 700 },
    h4: { fontSize: '1.5rem', fontWeight: 500 },
    h5: { fontSize: '1.25rem', fontWeight: 500 },
    h6: { fontSize: '1rem', fontWeight: 500 },
    body1: { fontSize: '1rem', lineHeight: 1.5 },
    body2: { fontSize: '0.875rem', lineHeight: 1.43 },
  },
  shape: { borderRadius: 12 },
};

export const createAppTheme = (mode = 'light', direction = 'ltr') =>
  createTheme({
    ...sharedOverrides,
    direction,
    typography: { ...sharedOverrides.typography, fontFamily: direction === 'rtl' ? 'Tahoma, Arial, sans-serif' : sharedOverrides.typography.fontFamily },
    palette: {
      mode,
      divider: '#dce4da',
      primary: mode === 'dark' ? tokens.dark.primary : tokens.primary,
      secondary: tokens.secondary,
      background: mode === 'dark' ? tokens.dark.background : tokens.background,
      text: mode === 'dark' ? tokens.dark.text : tokens.text,
      success: { main: tokens.status.success },
      warning: { main: tokens.status.warning },
      error: { main: tokens.status.error },
      info: { main: tokens.status.info },
      ...(mode === 'dark' && {
        divider: 'rgba(167, 200, 173, 0.12)',
      }),
    },
    components: {
      MuiToggleButton: { styleOverrides: { root: ({ theme }) => ({
        '&.Mui-selected': { backgroundColor: theme.palette.primary.main, color: theme.palette.primary.contrastText },
        '&.Mui-selected:hover': { backgroundColor: theme.palette.primary.dark },
      }) } },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 700, borderRadius: '8px' },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            boxShadow: mode === 'dark'
              ? '0px 2px 8px rgba(0, 0, 0, 0.4)'
              : '0px 3px 18px rgba(32, 73, 63, 0.055)',
            ...(mode === 'dark' && {
              backgroundImage: 'none',
              border: '1px solid rgba(167, 200, 173, 0.08)',
            }),
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: mode === 'dark' ? {
            backgroundColor: '#203027',
            borderBottom: '1px solid rgba(167, 200, 173, 0.12)',
          } : {},
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: mode === 'dark' ? { borderBottomColor: 'rgba(167, 200, 173, 0.08)' } : {},
        },
      },
      MuiInputBase: {
        styleOverrides: {
          root: mode === 'dark' ? { color: tokens.dark.text.primary } : {},
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          notchedOutline: mode === 'dark' ? { borderColor: 'rgba(167, 200, 173, 0.2)' } : {},
        },
      },
      MuiChip: {
        styleOverrides: {
          root: mode === 'dark' ? { borderColor: 'rgba(167, 200, 173, 0.2)' } : {},
        },
      },
      MuiCssBaseline: {
        styleOverrides: {
          ':root': { '--sk-primary': tokens.primary.main, '--sk-hover': tokens.primary.dark },
          ...(mode === 'dark' ? {
          body: {
            backgroundColor: '#16221b',
            color: tokens.dark.text.primary,
            scrollbarColor: '#a7c8ad #203027',
            '&::-webkit-scrollbar': { width: '8px' },
            '&::-webkit-scrollbar-track': { background: '#203027' },
            '&::-webkit-scrollbar-thumb': { background: '#587562', borderRadius: '4px' },
          },
        } : {}),
        },
      },
    },
  });

export const theme = createAppTheme('light');
