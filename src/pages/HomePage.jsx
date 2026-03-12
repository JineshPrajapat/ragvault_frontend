import { Box, alpha } from '@mui/material';
import Header from '../components/Home/Header';
import { Hero } from '../components/home/Hero';
import HowItWorks from '../components/Home/HowItWorks';
import Features from '../components/home/Features';
import CTA from '../components/home/CTA';
import Footer from '../components/home/Footer';
import { COLORS } from '../theme';

const HomePage = () => (
  <Box sx={{ 
    minHeight: '100vh', 
    bgcolor: COLORS.inkBlack,
    backgroundImage: `radial-gradient(circle at 2px 2px, ${alpha(COLORS.borderLine, 0.15)} 1px, transparent 0)`,
    backgroundSize: '40px 40px',
  }}>
    <Header />
    <Hero />
    <Box sx={{ py: 10 }}>
       <HowItWorks />
    </Box>
    <Features />
    <CTA />
    <Footer />
  </Box>
);

export default HomePage;