import { Box, Typography, Container, Grid, alpha, Stack } from '@mui/material';
import { COLORS } from '../../theme';

const steps = [
  {
    id: '01',
    title: 'Data Ingestion',
    desc: 'Securely upload PDFs. Our engine parses structural metadata instantly.',
  },
  {
    id: '02',
    title: 'Vectorization',
    desc: 'Documents are fragmented into high-dimensional embeddings for semantic retrieval.',
  },
  {
    id: '03',
    title: 'Neural Query',
    desc: 'Interact with your data through our precision-tuned LLM interface for instant insights.',
  },
];

const HowItWorks = () => (
  <Box sx={{ py: 12, position: 'relative' }}>
    <Container maxWidth="lg">
      <Stack alignItems="center" spacing={1} sx={{ mb: 10 }}>
        <Typography variant="overline" sx={{ color: COLORS.amber }}>
          System Architecture
        </Typography>
        <Typography variant="h2">The Workflow</Typography>
      </Stack>

      <Grid container spacing={0}>
        {steps.map((step, index) => (
          <Grid item xs={12} md={4} key={step.id}>
            <Box
              sx={{
                position: 'relative',
                p: 4,
                borderLeft: { xs: `2px solid ${COLORS.borderLine}`, md: 'none' },
                borderTop: { md: `2px solid ${COLORS.borderLine}` },
                pt: 6,
              }}
            >
              {/* Connector Dot */}
              <Box
                sx={{
                  position: 'absolute',
                  top: { xs: 0, md: -6 },
                  left: { xs: -6, md: '10%' },
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  bgcolor: COLORS.amber,
                  boxShadow: `0 0 15px ${COLORS.amber}`,
                  zIndex: 2,
                }}
              />

              <Typography
                variant="overline"
                sx={{
                  color: alpha(COLORS.amber, 0.5),
                  fontSize: '2rem',
                  fontWeight: 800,
                  lineHeight: 1,
                  display: 'block',
                  mb: 2,
                }}
              >
                {step.id}
              </Typography>

              <Typography variant="h5" sx={{ mb: 2, color: COLORS.brightText }}>
                {step.title}
              </Typography>

              <Typography variant="body2" sx={{ color: COLORS.mutedText, maxWidth: '280px' }}>
                {step.desc}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Container>
  </Box>
);

export default HowItWorks;
