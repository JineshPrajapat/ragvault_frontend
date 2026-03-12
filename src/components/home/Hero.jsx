import { Box, Button, Typography, Container, Chip, alpha, Stack } from '@mui/material';
import { COLORS } from '../../theme';
import { Bolt, Article } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export const Hero = () => {
    const navigate = useNavigate();

    return (
        <Box sx={{
            position: 'relative',
            pt: { xs: 10, md: 15 },
            pb: { xs: 8, md: 12 },
            overflow: 'hidden'
        }}>
            {/* Ambient Background Glow */}
            <Box sx={{
                position: 'absolute',
                top: '10%',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '600px',
                height: '400px',
                background: `radial-gradient(circle, ${alpha(COLORS.amber, 0.08)} 0%, transparent 70%)`,
                zIndex: -1,
            }} />

            <Container maxWidth="lg" sx={{ textAlign: 'center' }}>
                <Chip
                    label="v1.0 Precision Engine Live"
                    variant="outlined"
                    icon={<Bolt sx={{ fontSize: '14px !important' }} />}
                    sx={{ mb: 4, px: 2, color: COLORS.amber, borderColor: alpha(COLORS.amber, 0.3) }}
                />

                <Typography variant="h1" sx={{
                    fontSize: { xs: '2.5rem', md: '4.5rem' },
                    maxWidth: '900px',
                    margin: '0 auto',
                    lineHeight: 1.1
                }}>
                    Command Your Data with <span style={{ color: COLORS.amber }}>Industrial Precision</span>
                </Typography>

                <Typography variant="body1" sx={{
                    color: COLORS.mutedText,
                    mt: 3,
                    maxWidth: '600px',
                    mx: 'auto',
                    fontSize: '1.1rem'
                }}>
                    RAGVault transforms static PDFs into dynamic intelligence. Securely upload, analyze, and query your documents with neural-speed accuracy.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mt: 6 }}>
                    <Button variant="contained" size="large" startIcon={<Article />} onClick={() => navigate("/login")}>
                        Initialize Vault
                    </Button>
                    {/* <Button variant="outlined" size="large">
          View Documentation
        </Button> */}
                </Stack>
            </Container>
        </Box>
    )
}