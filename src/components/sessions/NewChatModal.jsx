import {
    Box, Typography, Button, TextField, alpha, CircularProgress,
    Dialog, DialogTitle, DialogContent, DialogActions,
} from '@mui/material';
import ChatRoundedIcon from '@mui/icons-material/ChatRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { COLORS } from '../../theme';

const NewChatModal = ({ open, title, error, isCreating, onTitleChange, onSubmit, onClose }) => {
    const handleKeyDown = (e) => {
        if (e.key === 'Enter')
            onSubmit();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: 3,
                    background: COLORS.panelBlue,
                    border: `1px solid ${COLORS.borderLine}`,
                    overflow: 'hidden',
                },
            }}
        >
            {/* Amber accent bar at top */}
            <Box sx={{ height: 3, background: `linear-gradient(90deg, ${COLORS.amber}, ${COLORS.amberGlow})` }} />

            <DialogTitle sx={{ pb: 1, pt: 2.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box
                        sx={{
                            width: 34, height: 34, borderRadius: 2, flexShrink: 0,
                            background: alpha(COLORS.amber, 0.12),
                            border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        <ChatRoundedIcon sx={{ fontSize: 18, color: COLORS.amber }} />
                    </Box>
                    <Box>
                        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem', color: COLORS.brightText, lineHeight: 1.2 }}>
                            New Chat Session
                        </Typography>
                        <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.72rem' }}>
                            Give your session a descriptive title
                        </Typography>
                    </Box>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ pt: '12px !important', pb: 1 }}>
                <TextField
                    autoFocus
                    fullWidth
                    value={title}
                    onChange={(e) => onTitleChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g. Q3 Financial Report Analysis"
                    label="Session Title"
                    size="small"
                    error={!!error}
                    helperText={error || 'You can rename this session later from the sidebar.'}
                    inputProps={{ maxLength: 80 }}
                    sx={{
                        '& .MuiFormHelperText-root': {
                            color: error ? COLORS.error : COLORS.dimText,
                            fontSize: '0.72rem',
                            mt: 0.75,
                        },
                    }}
                />
                {/* Character counter */}
                <Typography
                    variant="caption"
                    sx={{ display: 'block', textAlign: 'right', color: COLORS.dimText, fontSize: '0.68rem', mt: 0.5 }}
                >
                    {title.length} / 80
                </Typography>
            </DialogContent>

            <DialogActions sx={{ px: 2.5, pb: 2.5, pt: 1, gap: 1 }}>
                <Button variant="outlined" onClick={onClose} disabled={isCreating} sx={{ flex: 1, borderRadius: 2 }}>
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    onClick={onSubmit}
                    disabled={isCreating || !title.trim()}
                    startIcon={isCreating ? <CircularProgress size={14} sx={{ color: '#000' }} /> : <AddRoundedIcon />}
                    sx={{ flex: 1, borderRadius: 2 }}
                >
                    {isCreating ? 'Creating…' : 'Create Session'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default NewChatModal