import { Box, Typography, IconButton, Divider, alpha } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import FileUploadRoundedIcon from '@mui/icons-material/FileUploadRounded';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';

import { COLORS } from '../../theme';
import UploadZone from './UploadZone';
import DocumentList from './DocumentList';

const PANEL_WIDTH = 320;

const DocumentPanel = ({ onClose }) => (
  <Box
    sx={{
      width: PANEL_WIDTH,
      flexShrink: 0,
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: COLORS.vaultNavy,
      borderLeft: `1px solid ${COLORS.borderLine}`,
      overflow: 'hidden',
      animation: 'slideInRight 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
      '@keyframes slideInRight': {
        from: { opacity: 0, transform: 'translateX(24px)' },
        to: { opacity: 1, transform: 'translateX(0)' },
      },
    }}
  >
    {/* Header */}
    <Box
      sx={{
        px: 2.5,
        py: 1.55,
        borderBottom: `1px solid ${COLORS.borderLine}`,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: 1.5,
          background: alpha(COLORS.amber, 0.1),
          border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <FolderRoundedIcon sx={{ fontSize: 15, color: COLORS.amber }} />
      </Box>

      <Box sx={{ flex: 1 }}>
        <Typography
          variant="body2"
          sx={{ fontWeight: 600, color: COLORS.brightText, fontSize: '0.875rem', lineHeight: 1.2 }}
        >
          Documents
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: COLORS.dimText, fontFamily: '"DM Mono", monospace', fontSize: '0.62rem' }}
        >
          SESSION KNOWLEDGE BASE
        </Typography>
      </Box>

      <IconButton
        size="small"
        onClick={onClose}
        aria-label="Close documents panel"
        sx={{
          color: COLORS.dimText,
          width: 26,
          height: 26,
          '&:hover': { color: COLORS.brightText },
        }}
      >
        <CloseRoundedIcon sx={{ fontSize: 16 }} />
      </IconButton>
    </Box>

    {/* Scrollable body */}
    <Box
      sx={{
        flex: 1,
        overflowY: 'auto',
        px: 2,
        py: 2,
        display: 'flex',
        flexDirection: 'column',
        gap: 3,
      }}
    >
      <Box>
        <SectionLabel icon={<FileUploadRoundedIcon sx={{ fontSize: 12 }} />} label="Upload New" />
        <UploadZone />
      </Box>

      <Divider sx={{ borderColor: COLORS.borderLine, opacity: 0.5 }} />

      <Box>
        <SectionLabel
          icon={<FolderRoundedIcon sx={{ fontSize: 12 }} />}
          label="Session Documents"
        />
        <DocumentList />
      </Box>
    </Box>
  </Box>
);

const SectionLabel = ({ icon, label }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
    <Box sx={{ color: COLORS.dimText }}>{icon}</Box>
    <Typography
      variant="overline"
      sx={{ color: COLORS.dimText, fontSize: '0.65rem', letterSpacing: '0.1em' }}
    >
      {label}
    </Typography>
  </Box>
);

export default DocumentPanel;
