import { Box, Typography, Button, alpha } from '@mui/material';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import { COLORS } from '../../theme';

const ProcessingBanner = ({ count, onViewDocs }) => (
  <Box
    sx={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: COLORS.inkBlack,
      px: 3,
    }}
  >
    {/* Pulsing orb */}
    <Box
      sx={{
        width: 72, height: 72,
        borderRadius: '50%',
        mb: 3,
        background: `radial-gradient(circle, ${alpha(COLORS.teal, 0.3)}, ${alpha(COLORS.teal, 0.05)})`,
        border: `2px solid ${alpha(COLORS.teal, 0.4)}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'processPulse 2s ease-in-out infinite',
        '@keyframes processPulse': {
          '0%,100%': { boxShadow: `0 0 0 0 ${alpha(COLORS.teal, 0.3)}` },
          '50%':     { boxShadow: `0 0 0 16px ${alpha(COLORS.teal, 0)}` },
        },
      }}
    >
      <SyncRoundedIcon
        sx={{
          fontSize: 32,
          color: COLORS.teal,
          animation: 'spin 1.5s linear infinite',
          '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
        }}
      />
    </Box>

    <Typography
      variant="h6"
      sx={{ fontWeight: 600, color: COLORS.brightText, mb: 1, textAlign: 'center' }}
    >
      Indexing {count} document{count !== 1 ? 's' : ''}…
    </Typography>

    <Typography
      variant="body2"
      sx={{ color: COLORS.mutedText, textAlign: 'center', maxWidth: 360, mb: 2.5, lineHeight: 1.7 }}
    >
      Your documents are being processed and vectorised. This usually takes under a minute.
      Chat will unlock automatically once ready.
    </Typography>

    <Button
      variant="outlined"
      size="small"
      onClick={onViewDocs}
      startIcon={<FolderRoundedIcon sx={{ fontSize: 15 }} />}
      sx={{ borderRadius: 2.5, fontSize: '0.8rem' }}
    >
      View Processing Status
    </Button>
  </Box>
);

export default ProcessingBanner;