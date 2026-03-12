import { Box, Container, Typography, Grid, Link, Stack, alpha } from '@mui/material';
import { COLORS } from '../../theme';

const Footer = () => (
  <Box
    sx={{
      bgcolor: COLORS.inkBlack,
      borderTop: `1px solid ${COLORS.borderLine}`,
      pt: 10,
      pb: 4,
    }}
  >
    <Container maxWidth="lg">
      <Grid container spacing={4} sx={{ mb: 8 }}>
        <Grid item xs={12} md={4}>
          <Typography variant="h5" sx={{ mb: 2, color: COLORS.brightText }}>
            RAG<span style={{ color: COLORS.amber }}>VAULT</span>
          </Typography>
          <Typography variant="body2" sx={{ color: COLORS.mutedText, maxWidth: '250px' }}>
            Next-generation document intelligence for industrial-scale operations.
          </Typography>
        </Grid>

        <Grid item xs={6} md={2}>
          <Typography variant="overline" sx={{ color: COLORS.amber, mb: 2, display: 'block' }}>
            Platform
          </Typography>
          <Stack spacing={1}>
            {['Features', 'Security', 'Pricing', 'API'].map((item) => (
              <Link
                key={item}
                href="#"
                underline="none"
                sx={{
                  color: COLORS.bodyText,
                  fontSize: '0.85rem',
                  '&:hover': { color: COLORS.amber },
                }}
              >
                {item}
              </Link>
            ))}
          </Stack>
        </Grid>

        <Grid item xs={6} md={2}>
          <Typography variant="overline" sx={{ color: COLORS.amber, mb: 2, display: 'block' }}>
            Company
          </Typography>
          <Stack spacing={1}>
            {['About', 'Terms', 'Privacy', 'Contact'].map((item) => (
              <Link
                key={item}
                href="#"
                underline="none"
                sx={{
                  color: COLORS.bodyText,
                  fontSize: '0.85rem',
                  '&:hover': { color: COLORS.amber },
                }}
              >
                {item}
              </Link>
            ))}
          </Stack>
        </Grid>
      </Grid>

      <Box
        sx={{
          pt: 4,
          borderTop: `1px solid ${alpha(COLORS.borderLine, 0.5)}`,
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: COLORS.dimText, fontFamily: '"DM Mono", monospace' }}
        >
          © 2026 RAGVAULT_SYSTEMS_INC
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: COLORS.dimText, fontFamily: '"DM Mono", monospace' }}
        >
          LAT_40.7128_N_LONG_74.0060_W
        </Typography>
      </Box>
    </Container>
  </Box>
);

export default Footer;
