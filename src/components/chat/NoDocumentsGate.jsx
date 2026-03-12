import { Box, Typography, alpha } from '@mui/material';
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import { COLORS } from '../../theme';
import UploadZone from '../documents/UploadZone';

const STATUS_LEGEND = [
  { color: COLORS.amber, label: 'Queued — waiting to process' },
  { color: COLORS.teal, label: 'Processing — generating embeddings' },
  { color: COLORS.success, label: 'Ready — available for Q&A' },
  { color: COLORS.error, label: 'Failed — re-upload required' },
];

const NoDocumentsGate = () => (
  <Box
    sx={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: COLORS.inkBlack,
      px: 3,
      py: 6,
      overflowY: 'auto',
    }}
  >
    <Box
      sx={{
        width: 72,
        height: 72,
        borderRadius: 4,
        mb: 3,
        background: `linear-gradient(135deg, ${alpha(COLORS.amber, 0.15)}, ${alpha(COLORS.amber, 0.05)})`,
        border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: `0 8px 32px ${alpha(COLORS.amber, 0.1)}`,
      }}
    >
      <CloudUploadRoundedIcon sx={{ fontSize: 34, color: COLORS.amber }} />
    </Box>

    <Typography
      variant="h5"
      sx={{ fontWeight: 700, color: COLORS.brightText, mb: 1, textAlign: 'center' }}
    >
      Upload documents to begin
    </Typography>
    <Typography
      variant="body2"
      sx={{ color: COLORS.mutedText, textAlign: 'center', maxWidth: 380, mb: 3.5, lineHeight: 1.7 }}
    >
      This session has no documents yet. Upload one or more PDFs — once indexed, you can ask
      questions grounded in their content.
    </Typography>

    <Box sx={{ width: '100%', maxWidth: 460 }}>
      <UploadZone />
    </Box>

    <Box sx={{ display: 'flex', gap: 2.5, mt: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
      {STATUS_LEGEND.map(({ color, label }) => (
        <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
          <Box
            sx={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }}
          />
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.7rem' }}>
            {label}
          </Typography>
        </Box>
      ))}
    </Box>
  </Box>
);

export default NoDocumentsGate;
