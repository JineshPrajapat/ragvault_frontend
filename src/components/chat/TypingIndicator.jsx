import { Box } from '@mui/material';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import { COLORS } from '../../theme';
import TypingDots from '../common/LoadingSpinner';

const TypingIndicator = () => (
  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
    {/* AI avatar */}
    <Box
      sx={{
        width: 32,
        height: 32,
        borderRadius: 2,
        flexShrink: 0,
        background: `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberDim})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        mt: 0.5,
      }}
    >
      <SmartToyRoundedIcon sx={{ fontSize: 18, color: '#000' }} />
    </Box>

    {/* Bubble */}
    <Box
      sx={{
        px: 2.5,
        py: 1.75,
        background: COLORS.panelBlue,
        border: `1px solid ${COLORS.borderLine}`,
        borderRadius: '4px 16px 16px 16px',
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <TypingDots />
    </Box>
  </Box>
);

export default TypingIndicator;
