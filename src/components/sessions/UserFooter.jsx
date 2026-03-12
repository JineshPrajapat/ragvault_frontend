import { useState } from 'react';
import {
    Box, Typography, IconButton, Tooltip,
    alpha, Divider,
    Popover, MenuItem,
} from '@mui/material';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import Brightness4RoundedIcon from '@mui/icons-material/Brightness4Rounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import { useDispatch, useSelector } from 'react-redux';
import { useNotify } from '../../hooks';
import { COLORS } from '../../theme';
import { selectCurrentUser, logout } from '../../features/auth/authSlice';
import UserMenuItem from './UserMenuItem';
import { truncate } from '../../utils';


const UserFooter = () => {
    const dispatch = useDispatch();
    const notify = useNotify();
    const user = useSelector(selectCurrentUser);

    const [anchorEl, setAnchorEl] = useState(null);
    const menuOpen = Boolean(anchorEl);

    const openMenu = (e) => { e.stopPropagation(); setAnchorEl(e.currentTarget); };
    const closeMenu = () => setAnchorEl(null);

    const handleLogout = () => {
        closeMenu();
        dispatch(logout());
        notify({ message: 'Signed out successfully', severity: 'info' });
    };

    const handleProfile = () => {
        closeMenu();
        notify({ message: 'Profile settings coming soon', severity: 'info' });
    };

    const handleTheme = () => {
        closeMenu();
        notify({ message: 'Theme switcher coming soon', severity: 'info' });
    };

    return (
        <Box
            sx={{
                px: 2, py: 1.5,
                borderTop: `1px solid ${COLORS.borderLine}`,
                flexShrink: 0,
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 1, py: 0.75,
                    borderRadius: 2,
                    transition: 'background 0.15s',
                    '&:hover': { background: alpha(COLORS.amber, 0.05) },
                }}
            >
                {/* Avatar initials */}
                <Box
                    sx={{
                        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                        background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.75rem', fontWeight: 700, color: '#fff',
                        boxShadow: `0 2px 8px ${alpha(COLORS.teal, 0.35)}`,
                    }}
                >
                    {user.name?.[0]?.toUpperCase() || '?'}
                </Box>

                {/* Name + email — truncated */}
                <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                        variant="body2"
                        sx={{
                            fontWeight: 500, color: COLORS.brightText, lineHeight: 1.2,
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                            fontSize: '0.82rem',
                        }}
                    >
                        {user.name || user.email}
                    </Typography>
                    <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.68rem', display: 'block' }}>
                        {truncate(user.email, 24)}
                    </Typography>
                </Box>

                {/* ⋮ Options button */}
                <Tooltip title="Options" placement="top">
                    <IconButton
                        size="small"
                        onClick={openMenu}
                        aria-label="User options"
                        sx={{
                            width: 28, height: 28, flexShrink: 0,
                            color: menuOpen ? COLORS.amber : COLORS.dimText,
                            background: menuOpen ? alpha(COLORS.amber, 0.1) : 'transparent',
                            border: `1px solid ${menuOpen ? alpha(COLORS.amber, 0.25) : 'transparent'}`,
                            transition: 'all 0.15s ease',
                            '&:hover': {
                                color: COLORS.amber,
                                background: alpha(COLORS.amber, 0.1),
                                border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
                            },
                        }}
                    >
                        <MoreVertRoundedIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                </Tooltip>
            </Box>

            {/* ── User Options Popover ───────────────────────────────────────── */}
            <Popover
                open={menuOpen}
                anchorEl={anchorEl}
                onClose={closeMenu}
                // Anchors to top-right of the ⋮ button, opens upward
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                disableScrollLock
                PaperProps={{
                    elevation: 0,
                    sx: {
                        mt: -1,
                        minWidth: 210,
                        borderRadius: 2.5,
                        background: COLORS.deepSlate,
                        border: `1px solid ${COLORS.borderLine}`,
                        boxShadow: `0 16px 48px ${alpha(COLORS.inkBlack, 0.75)}, 0 0 0 1px ${alpha(COLORS.amber, 0.04)}`,
                        overflow: 'hidden',
                        // Slide-up entrance
                        animation: 'menuSlideUp 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                        '@keyframes menuSlideUp': {
                            from: { opacity: 0, transform: 'translateY(8px) scale(0.96)' },
                            to: { opacity: 1, transform: 'translateY(0) scale(1)' },
                        },
                    },
                }}
            >
                {/* User identity header */}
                <Box
                    sx={{
                        px: 2, py: 1.5,
                        borderBottom: `1px solid ${COLORS.borderLine}`,
                        background: alpha(COLORS.panelBlue, 0.6),
                    }}
                >
                    <Typography variant="body2" sx={{ fontWeight: 600, color: COLORS.brightText, fontSize: '0.82rem', lineHeight: 1.3 }}>
                        {user.name || 'User'}
                    </Typography>
                    <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.7rem' }}>
                        {user.email}
                    </Typography>
                </Box>

                {/* user menu actiions */}
                <Box sx={{ py: 0.75 }}>
                    <UserMenuItem
                        icon={<AccountCircleOutlinedIcon sx={{ fontSize: 17 }} />}
                        label="View Profile"
                        onClick={handleProfile}
                    />
                    <UserMenuItem
                        icon={<Brightness4RoundedIcon sx={{ fontSize: 17 }} />}
                        label="Switch Theme"
                        badge="Soon"
                        onClick={handleTheme}
                    />
                </Box>

                <Divider sx={{ borderColor: COLORS.borderLine, opacity: 0.5, mx: 1.5 }} />

                <Box sx={{ py: 0.75 }}>
                    <UserMenuItem
                        icon={<LogoutRoundedIcon sx={{ fontSize: 17 }} />}
                        label="Sign Out"
                        onClick={handleLogout}
                        danger
                    />
                </Box>
            </Popover>
        </Box>
    );
};

export default UserFooter