// RAGVault Theme — Dark industrial-precision aesthetic
// Deep navy base, amber accents, monospace typography touches
import { createTheme, alpha } from '@mui/material/styles';

const COLORS = {
  inkBlack: '#0A0C10',
  vaultNavy: '#0F1520',
  deepSlate: '#141C2E',
  panelBlue: '#1A2540',
  borderLine: '#232E45',
  dimText: '#4A5A78',
  mutedText: '#7B8DB5',
  bodyText: '#B8C7E0',
  brightText: '#E8EEFF',
  amber: '#F59E0B',
  amberGlow: '#FCD34D',
  amberDim: '#92400E',
  teal: '#0EA5E9',
  tealDim: '#0C4A6E',
  error: '#EF4444',
  errorDim: '#7F1D1D',
  success: '#10B981',
  successDim: '#064E3B',
};
 
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: COLORS.amber, light: COLORS.amberGlow, dark: COLORS.amberDim, contrastText: '#000' },
    secondary: { main: COLORS.teal, light: '#38BDF8', dark: COLORS.tealDim },
    background: { default: COLORS.inkBlack, paper: COLORS.deepSlate },
    text: { primary: COLORS.brightText, secondary: COLORS.bodyText, disabled: COLORS.dimText },
    divider: COLORS.borderLine,
    error: { main: COLORS.error, dark: COLORS.errorDim },
    success: { main: COLORS.success, dark: COLORS.successDim },
  },
  typography: {
    fontFamily: '"DM Sans", "Segoe UI", sans-serif',
    h1: { fontFamily: '"Syne", sans-serif', fontWeight: 800, letterSpacing: '-0.03em' },
    h2: { fontFamily: '"Syne", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontFamily: '"Syne", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Syne", sans-serif', fontWeight: 600 },
    h5: { fontFamily: '"Syne", sans-serif', fontWeight: 600 },
    h6: { fontFamily: '"Syne", sans-serif', fontWeight: 600 },
    body1: { lineHeight: 1.7, fontSize: '0.9375rem' },
    body2: { lineHeight: 1.6, fontSize: '0.875rem' },
    caption: { color: COLORS.mutedText, fontSize: '0.75rem' },
    button: { fontFamily: '"DM Sans", sans-serif', fontWeight: 600, letterSpacing: '0.02em' },
    overline: { fontFamily: '"DM Mono", monospace', letterSpacing: '0.12em', fontSize: '0.7rem' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCssBaseline: {
      styleOverrides: `
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.borderLine}; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: ${COLORS.dimText}; }
        ::selection { background: ${alpha(COLORS.amber, 0.25)}; color: ${COLORS.brightText}; }
      `,
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          textTransform: 'none',
          transition: 'all 0.2s ease',
          '&:hover': { transform: 'translateY(-1px)' },
          '&:active': { transform: 'translateY(0)' },
        },
        contained: {
          background: `linear-gradient(135deg, ${COLORS.amber} 0%, ${COLORS.amberGlow} 100%)`,
          color: '#000',
          boxShadow: `0 4px 20px ${alpha(COLORS.amber, 0.3)}`,
          '&:hover': { boxShadow: `0 6px 28px ${alpha(COLORS.amber, 0.45)}` },
        },
        outlined: {
          borderColor: COLORS.borderLine,
          color: COLORS.bodyText,
          '&:hover': { borderColor: COLORS.amber, color: COLORS.amber, background: alpha(COLORS.amber, 0.06) },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            background: COLORS.panelBlue,
            '& fieldset': { borderColor: COLORS.borderLine },
            '&:hover fieldset': { borderColor: COLORS.dimText },
            '&.Mui-focused fieldset': { borderColor: COLORS.amber, boxShadow: `0 0 0 3px ${alpha(COLORS.amber, 0.12)}` },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          background: COLORS.deepSlate,
          border: `1px solid ${COLORS.borderLine}`,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: 'all 0.2s ease',
          '&:hover': { background: alpha(COLORS.amber, 0.08), color: COLORS.amber },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { background: COLORS.panelBlue, border: `1px solid ${COLORS.borderLine}` },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          background: alpha(COLORS.amber, 0.1),
          color: COLORS.amber,
          border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
          fontFamily: '"DM Mono", monospace',
          fontSize: '0.7rem',
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          background: COLORS.panelBlue,
          border: `1px solid ${COLORS.borderLine}`,
          color: COLORS.bodyText,
          fontSize: '0.75rem',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { background: COLORS.borderLine, borderRadius: 4 },
        bar: { background: `linear-gradient(90deg, ${COLORS.amber}, ${COLORS.amberGlow})` },
      },
    },
  },
});

export { COLORS };
export default theme;