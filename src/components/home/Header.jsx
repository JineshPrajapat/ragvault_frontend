import React, { useState } from 'react';
import { Box, Button, Typography, IconButton, Drawer, List, ListItem, Stack } from '@mui/material';
import { Menu as MenuIcon, Close as CloseIcon } from '@mui/icons-material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { COLORS } from '../../theme';
import { alpha } from '@mui/material/styles';
import { Navigate, useNavigate } from 'react-router-dom';

const Header = () => {
    const [drawerOpen, setDrawerOpen] = useState(false);

    const navLinks = ['Features', 'Pricing', 'Support'];
    const navigate = useNavigate()

    return (
        <Box sx={{
            position: 'sticky',
            top: 20,
            margin: '0 auto',
            width: '95%',
            maxWidth: '1200px',
            backdropFilter: 'blur(12px)',
            backgroundColor: alpha(COLORS.vaultNavy, 0.7),
            border: `1px solid ${COLORS.borderLine}`,
            borderRadius: '16px',
            padding: '12px 24px',
            zIndex: 1100,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        }}>
            <Stack direction="row" spacing={1} alignItems="center">
                <Box
                    sx={{
                        width: 40, height: 40, borderRadius: 2.5,
                        background: `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberGlow})`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: `0 4px 20px ${alpha(COLORS.amber, 0.4)}`,
                    }}
                >
                    <AutoAwesomeRoundedIcon sx={{ fontSize: 22, color: '#000' }} />
                </Box>
                <Typography variant="h5" sx={{ color: COLORS.brightText, letterSpacing: '-0.02em' }}>
                    RAG<span style={{ color: COLORS.amber }}>VAULT</span>
                </Typography>
            </Stack>

            <Stack direction="row" spacing={3} sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
                {navLinks.map((item) => (
                    <Button key={item} sx={{ color: COLORS.mutedText, '&:hover': { color: COLORS.amber }, fontSize: '0.85rem' }}>
                        {item}
                    </Button>
                ))}
                <Box sx={{ width: '1px', height: '20px', bgcolor: COLORS.borderLine, mx: 1 }} />
                <Button variant="text" sx={{ color: COLORS.brightText }} onClick={() => navigate("/login")}>Log In</Button>
                <Button variant="contained" onClick={() => navigate("/login")} >Get Started</Button>
            </Stack>

            <IconButton sx={{ display: { md: 'none' }, color: COLORS.brightText }} onClick={() => setDrawerOpen(true)}>
                <MenuIcon />
            </IconButton>

            {/* Mobile Drawer with matching theme */}
            <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { bgcolor: COLORS.inkBlack, width: 280 } }}>
                <Box sx={{ p: 3 }}>
                    <IconButton onClick={() => setDrawerOpen(false)} sx={{ mb: 2 }}><CloseIcon /></IconButton>
                    <List>
                        {navLinks.map(text => (
                            <ListItem key={text} sx={{ color: COLORS.brightText, py: 2 }}>{text}</ListItem>
                        ))}
                        <Box sx={{ width: 'full', height: '1px', bgcolor: COLORS.borderLine, m: 1 }} />
                        <Box sx={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "left",
                            alignItems: "flex-start"
                        }}>
                            <Button variant="text" sx={{ color: COLORS.brightText }} onClick={() => navigate("/login")}>Log In</Button>
                            <Button variant="contained" onClick={() => navigate("/login")} >Get Started</Button>
                        </Box>
                    </List>
                </Box>
            </Drawer>
        </Box>
    );
};

export default Header;