// components/common/ConfirmDialog.jsx — Reusable confirmation modal
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Typography, Box, alpha,
} from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { COLORS } from '../../theme';

const ConfirmDialog = ({
  open,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  severity = 'error', // 'error' | 'warning'
  isLoading = false,
  onConfirm,
  onClose,
}) => {
  const color = severity === 'error' ? COLORS.error : COLORS.amber;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          border: `1px solid ${alpha(color, 0.3)}`,
          background: COLORS.panelBlue,
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36, height: 36,
              borderRadius: 2,
              background: alpha(color, 0.12),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <WarningAmberRoundedIcon sx={{ color, fontSize: 20 }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem', color: COLORS.brightText }}>
            {title}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" sx={{ color: COLORS.bodyText, lineHeight: 1.6 }}>
          {message}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ p: 2.5, pt: 1, gap: 1 }}>
        <Button variant="outlined" onClick={onClose} disabled={isLoading} sx={{ flex: 1 }}>
          {cancelLabel}
        </Button>
        <Button
          variant="contained"
          onClick={onConfirm}
          disabled={isLoading}
          sx={{
            flex: 1,
            background: `linear-gradient(135deg, ${color}, ${alpha(color, 0.7)})`,
            color: '#fff',
            boxShadow: `0 4px 16px ${alpha(color, 0.3)}`,
            '&:hover': { boxShadow: `0 6px 20px ${alpha(color, 0.45)}` },
          }}
        >
          {isLoading ? 'Deleting…' : confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;