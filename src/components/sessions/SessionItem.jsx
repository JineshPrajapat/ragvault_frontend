import {
    Box, Typography, IconButton, TextField, Tooltip,
    ListItemButton, alpha,

} from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { COLORS } from '../../theme';
import { formatDate } from '../../utils';

const SessionItem = ({
    session, isActive, isRenaming, renameValue,
    onRenameChange, onSelect, onStartRename, onSaveRename,
    onCancelRename, onDelete, isRenameLoading,
}) => {
    const handleKeyDown = (e) => {
        if (e.key === 'Enter') onSaveRename();
        if (e.key === 'Escape') onCancelRename();
    };

    return (
        <ListItemButton
            onClick={onSelect}
            selected={isActive}
            sx={{
                borderRadius: 2,
                px: 1.5, py: 1,
                minHeight: 56,
                transition: 'all 0.15s ease',
                '&.Mui-selected': {
                    background: alpha(COLORS.amber, 0.1),
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        left: 0, top: '20%', bottom: '20%',
                        width: 3, borderRadius: '0 3px 3px 0',
                        background: COLORS.amber,
                    },
                },
                '&:hover': { background: alpha(COLORS.amber, 0.06) },
                '&:hover .session-actions': { opacity: 1 },
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <Box sx={{ flex: 1, minWidth: 0 }}>
                {isRenaming ? (
                    <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
                        <TextField
                            value={renameValue}
                            onChange={(e) => onRenameChange(e.target.value)}
                            onKeyDown={handleKeyDown}
                            autoFocus
                            size="small"
                            sx={{
                                flex: 1,
                                '& .MuiOutlinedInput-root': { fontSize: '0.8rem', py: 0 },
                                '& .MuiInputBase-input': { py: 0.6 },
                            }}
                        />
                        <IconButton size="small" onClick={onSaveRename} disabled={isRenameLoading} sx={{ color: COLORS.success }}>
                            <CheckRoundedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                        <IconButton size="small" onClick={onCancelRename} sx={{ color: COLORS.error }}>
                            <CloseRoundedIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                    </Box>
                ) : (
                    <>
                        <Typography
                            variant="body2" noWrap
                            sx={{ fontWeight: isActive ? 500 : 400, color: isActive ? COLORS.brightText : COLORS.bodyText, fontSize: '0.85rem', pr: 5 }}
                        >
                            {session.title || 'Untitled Chat'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: COLORS.dimText, display: 'block', fontSize: '0.7rem', mt: 0.2 }}>
                            {formatDate(session.updated_at || session.created_at)}
                        </Typography>
                    </>
                )}
            </Box>

            {/* Hover actions */}
            {!isRenaming && (
                <Box
                    className="session-actions"
                    sx={{
                        position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)',
                        display: 'flex', gap: 0.3, opacity: 0, transition: 'opacity 0.15s',
                    }}
                >
                    <Tooltip title="Rename">
                        <IconButton size="small" onClick={onStartRename} sx={{ width: 26, height: 26 }}>
                            <EditRoundedIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                        <IconButton
                            size="small" onClick={onDelete}
                            sx={{ width: 26, height: 26, '&:hover': { color: COLORS.error, background: alpha(COLORS.error, 0.1) } }}
                        >
                            <DeleteOutlineRoundedIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                    </Tooltip>
                </Box>
            )}
        </ListItemButton>
    );
};

export default SessionItem;