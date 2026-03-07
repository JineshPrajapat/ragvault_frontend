// components/documents/DocumentStatusBadge.jsx
// Renders a styled chip for each processing_status value.
// Status flow: uploaded → processing → indexed | failed
//
// UX logic per status:
//   uploaded   → amber "Queued" — file is on server, waiting for embedding job
//   processing → blue pulsing "Processing" — embedding job is running
//   indexed    → green "Ready" — vectors stored, chat is available
//   failed     → red "Failed" — embedding failed, user should re-upload

import { Box, Typography, keyframes, alpha } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import HourglassTopRoundedIcon from '@mui/icons-material/HourglassTopRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import { COLORS } from '../../theme';

const spin = keyframes`from { transform: rotate(0deg); } to { transform: rotate(360deg); }`;
const pulse = keyframes`0%,100% { opacity:1; } 50% { opacity:0.5; }`;

const STATUS_CONFIG = {
  indexed: {
    label: 'Ready',
    color: COLORS.success,
    icon: CheckCircleRoundedIcon,
    animate: null,
    tooltip: 'Indexed and ready for Q&A',
  },
  processing: {
    label: 'Processing',
    color: COLORS.teal,
    icon: SyncRoundedIcon,
    animate: spin,
    tooltip: 'Generating embeddings — this may take a moment',
  },
  uploaded: {
    label: 'Queued',
    color: COLORS.amber,
    icon: HourglassTopRoundedIcon,
    animate: pulse,
    tooltip: 'Uploaded, waiting to be processed',
  },
  failed: {
    label: 'Failed',
    color: COLORS.error,
    icon: ErrorRoundedIcon,
    animate: null,
    tooltip: 'Processing failed — try re-uploading',
  },
};

const DocumentStatusBadge = ({ status, compact = false }) => {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.uploaded;
  const Icon = cfg.icon;

  return (
    <Box
      title={cfg.tooltip}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        px: compact ? 0.75 : 1,
        py: compact ? 0.2 : 0.35,
        borderRadius: 1.5,
        background: alpha(cfg.color, 0.1),
        border: `1px solid ${alpha(cfg.color, 0.25)}`,
        flexShrink: 0,
      }}
    >
      <Icon
        sx={{
          fontSize: compact ? 11 : 13,
          color: cfg.color,
          animation: cfg.animate ? `${cfg.animate} ${status === 'processing' ? '1s' : '1.8s'} linear infinite` : 'none',
        }}
      />
      <Typography
        sx={{
          fontSize: compact ? '0.62rem' : '0.68rem',
          fontFamily: '"DM Mono", monospace',
          fontWeight: 500,
          color: cfg.color,
          letterSpacing: '0.04em',
          lineHeight: 1,
        }}
      >
        {cfg.label}
      </Typography>
    </Box>
  );
};

export default DocumentStatusBadge;