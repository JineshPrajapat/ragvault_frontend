// components/common/EmptyState.jsx — Reusable empty/placeholder state
import { Box, Typography, Button, alpha } from '@mui/material';
import { COLORS } from '../../theme';

const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  actionLabel,
  compact = false,
}) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      py: compact ? 4 : 8,
      px: 3,
      gap: 2,
    }}
  >
    {Icon && (
      <Box
        sx={{
          width: compact ? 48 : 64,
          height: compact ? 48 : 64,
          borderRadius: 3,
          background: alpha(COLORS.amber, 0.08),
          border: `1px solid ${alpha(COLORS.amber, 0.15)}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 0.5,
        }}
      >
        <Icon sx={{ color: COLORS.amber, fontSize: compact ? 24 : 32, opacity: 0.8 }} />
      </Box>
    )}

    <Box>
      <Typography
        variant={compact ? 'body1' : 'h6'}
        sx={{ fontWeight: 600, color: COLORS.brightText, mb: 0.5 }}
      >
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" sx={{ color: COLORS.mutedText, maxWidth: 320, mx: 'auto' }}>
          {description}
        </Typography>
      )}
    </Box>

    {action && actionLabel && (
      <Button variant="contained" onClick={action} size={compact ? 'small' : 'medium'} sx={{ mt: 0.5 }}>
        {actionLabel}
      </Button>
    )}
  </Box>
);

export default EmptyState;