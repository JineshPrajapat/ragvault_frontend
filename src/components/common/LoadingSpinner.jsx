// components/common/LoadingSpinner.jsx — Animated branded loader
import { Box, keyframes } from '@mui/material';
import { COLORS } from '../../theme';

const pulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
`;

const TypingDots = () => (
  <Box sx={{ display: 'flex', gap: '5px', alignItems: 'center', px: 1 }}>
    {[0, 1, 2].map((i) => (
      <Box
        key={i}
        sx={{
          width: 7, height: 7,
          borderRadius: '50%',
          background: COLORS.amber,
          animation: `${pulse} 1.2s ease-in-out infinite`,
          animationDelay: `${i * 0.2}s`,
        }}
      />
    ))}
  </Box>
);

export default TypingDots;