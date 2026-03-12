import { Box, Button, Typography, Container, alpha, Stack } from '@mui/material';
import { COLORS } from '../../theme';
import { AutoAwesome } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const CTA = () => {
    const navigate = useNavigate();
    return (
        <Container maxWidth="lg" sx={{ py: 10 }}>
            <Box sx={{
                position: 'relative',
                p: { xs: 6, md: 10 },
                borderRadius: '24px',
                overflow: 'hidden',
                textAlign: 'center',
                background: `linear-gradient(135deg, ${alpha(COLORS.panelBlue, 0.8)} 0%, ${alpha(COLORS.deepSlate, 0.9)} 100%)`,
                border: `1px solid ${COLORS.borderLine}`,
                backdropFilter: 'blur(10px)',
            }}>
                {/* Background Decorative Element */}
                <Box sx={{
                    position: 'absolute',
                    bottom: '-50%',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '100%',
                    height: '100%',
                    background: `radial-gradient(circle, ${alpha(COLORS.amber, 0.1)} 0%, transparent 70%)`,
                    zIndex: -1
                }} />

                <AutoAwesome sx={{ color: COLORS.amber, fontSize: 40, mb: 3 }} />

                <Typography variant="h2" sx={{ mb: 2 }}>
                    Ready to Unlock <br />
                    <span style={{ color: COLORS.amber }}>Institutional Knowledge?</span>
                </Typography>

                <Typography sx={{ color: COLORS.bodyText, mb: 5, maxWidth: '500px', mx: 'auto' }}>
                    Deploy your private RAG instance in seconds. No credit card required for the initial setup.
                </Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
                    <Button
                        variant="contained"
                        size="large"
                        sx={{ px: 6, py: 2 }}
                        onClick={()=>navigate("/login")}
                    >
                        Get Started Now
                    </Button>
                    <Button
                        variant="outlined"
                        size="large"
                        sx={{ px: 6, py: 2, borderColor: COLORS.borderLine }}
                    >
                        Contact Sales
                    </Button>
                </Stack>
            </Box>
        </Container>
    );
}

export default CTA;