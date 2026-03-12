import { Box, Typography, Container, Grid, alpha } from '@mui/material';
import { COLORS } from '../../theme';
import { Psychology, Speed, ShieldMoon } from '@mui/icons-material';

const featureList = [
  {
    title: 'Neural Retrieval',
    desc: 'Context-aware RAG engine that understands nuance, not just keywords.',
    icon: <Psychology sx={{ color: COLORS.amber }} />,
  },
  {
    title: 'Zero-Latency',
    desc: 'Optimized vector indexing for sub-second responses on 500+ page docs.',
    icon: <Speed sx={{ color: COLORS.teal }} />,
  },
  {
    title: 'Vault Security',
    desc: 'AES-256 encryption. Your documents are ephemeral and never stored.',
    icon: <ShieldMoon sx={{ color: COLORS.amber }} />,
  },
];

const Features = () => (
  <Box sx={{ py: 12, bgcolor: COLORS.inkBlack }}>
    <Container maxWidth="lg">
      <Typography
        variant="overline"
        sx={{ color: COLORS.amber, display: 'block', mb: 2, textAlign: 'center' }}
      >
        Core Capabilities
      </Typography>
      <Typography variant="h2" sx={{ textAlign: 'center', mb: 8 }}>
        Engineered for Accuracy
      </Typography>

      <Grid container spacing={4}>
        {featureList.map((f, i) => (
          <Grid item xs={12} md={4} key={i}>
            <Box
              sx={{
                p: 4,
                height: '100%',
                bgcolor: alpha(COLORS.panelBlue, 0.4),
                border: `1px solid ${COLORS.borderLine}`,
                borderRadius: '12px',
                transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  borderColor: COLORS.amber,
                  transform: 'translateY(-8px)',
                  boxShadow: `0 12px 40px ${alpha(COLORS.inkBlack, 0.8)}`,
                },
              }}
            >
              <Box sx={{ mb: 2 }}>{f.icon}</Box>
              <Typography variant="h6" gutterBottom>
                {f.title}
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.mutedText }}>
                {f.desc}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Container>
  </Box>
);

export default Features;
