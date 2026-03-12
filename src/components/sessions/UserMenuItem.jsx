import {
    Box, Button, alpha, MenuItem, ListItemIcon, ListItemText,
} from '@mui/material';
import { COLORS } from '../../theme';


const UserMenuItem = ({ icon, label, onClick, danger = false, badge }) => (
    <MenuItem
        onClick={onClick}
        sx={{
            px: 2, py: 0.9,
            color: danger ? COLORS.error : COLORS.bodyText,
            fontSize: '0.83rem',
            gap: 1.5,
            transition: 'all 0.12s ease',
            '&:hover': {
                background: danger ? alpha(COLORS.error, 0.08) : alpha(COLORS.amber, 0.06),
                color: danger ? COLORS.error : COLORS.brightText,
            },
        }}
    >
        <ListItemIcon sx={{ minWidth: 0, color: 'inherit' }}>
            {icon}
        </ListItemIcon>
        <ListItemText
            primary={label}
            primaryTypographyProps={{ fontSize: '0.83rem', fontWeight: 400 }}
        />
        {badge && (
            <Box
                sx={{
                    px: 0.8, py: 0.15, borderRadius: 1,
                    background: alpha(COLORS.teal, 0.12),
                    border: `1px solid ${alpha(COLORS.teal, 0.2)}`,
                    fontSize: '0.62rem',
                    fontFamily: '"DM Mono", monospace',
                    color: COLORS.teal,
                    letterSpacing: '0.05em',
                }}
            >
                {badge}
            </Box>
        )}
    </MenuItem>
);

export default UserMenuItem;