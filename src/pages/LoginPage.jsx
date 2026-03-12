import { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Tab,
  Tabs,
  Alert,
  CircularProgress,
  alpha,
  InputAdornment,
  IconButton,
} from '@mui/material';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useDispatch, useSelector } from 'react-redux';
import { selectAuthError, selectAuthLoading, clearAuthError } from '../features/auth/authSlice';
import { useLoginMutation, useRegisterMutation } from '../features/auth/authApi';
import { COLORS } from '../theme';

const LoginPage = () => {
  const dispatch = useDispatch();
  const authError = useSelector(selectAuthError);
  const isLoading = useSelector(selectAuthLoading);

  const [tab, setTab] = useState(0); // 0 = login, 1 = register
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: '',
    name: '',
  });

  const [login] = useLoginMutation();
  const [register] = useRegisterMutation();

  const handleChange = (field) => (e) => {
    setForm((p) => ({ ...p, [field]: e.target.value }));
    if (authError) dispatch(clearAuthError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (tab === 0) {
        await login({ email: form.email, password: form.password }).unwrap();
      } else {
        await register({ email: form.email, password: form.password, name: form.name }).unwrap();
        setTab(0);
        setForm({ email: '', password: '', name: '' });
      }
    } catch (err) {
      console.error('Auth error:', err);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: COLORS.inkBlack,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        // Ambient background effect
        '&::before': {
          content: '""',
          position: 'absolute',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${alpha(COLORS.amber, 0.06)} 0%, transparent 70%)`,
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none',
        },
      }}
    >
      {/* Decorative grid */}
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `linear-gradient(${alpha(COLORS.borderLine, 0.4)} 1px, transparent 1px), linear-gradient(90deg, ${alpha(COLORS.borderLine, 0.4)} 1px, transparent 1px)`,
          backgroundSize: '40px 40px',
          mask: 'radial-gradient(ellipse at center, black 20%, transparent 80%)',
          pointerEvents: 'none',
        }}
      />

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: 420,
          mx: 2,
          background: COLORS.deepSlate,
          border: `1px solid ${COLORS.borderLine}`,
          borderRadius: 4,
          overflow: 'hidden',
          boxShadow: `0 24px 80px ${alpha(COLORS.inkBlack, 0.8)}, 0 0 0 1px ${alpha(COLORS.amber, 0.05)}`,
        }}
      >
        {/* Top accent bar */}
        <Box
          sx={{ height: 3, background: `linear-gradient(90deg, ${COLORS.amber}, ${COLORS.teal})` }}
        />

        <Box sx={{ px: 4, pt: 4, pb: 4 }}>
          {/* Brand */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: 2.5,
                background: `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberGlow})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 20px ${alpha(COLORS.amber, 0.4)}`,
              }}
            >
              <AutoAwesomeRoundedIcon sx={{ fontSize: 22, color: '#000' }} />
            </Box>
            <Box>
              <Typography
                variant="h5"
                sx={{
                  fontFamily: '"Syne", sans-serif',
                  fontWeight: 800,
                  lineHeight: 1,
                  color: COLORS.brightText,
                }}
              >
                RAGVault
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: COLORS.dimText,
                  fontFamily: '"DM Mono", monospace',
                  letterSpacing: '0.1em',
                  fontSize: '0.65rem',
                }}
              >
                AI KNOWLEDGE ENGINE
              </Typography>
            </Box>
          </Box>

          <Tabs
            value={tab}
            onChange={(_, v) => {
              setTab(v);
              dispatch(clearAuthError());
            }}
            sx={{
              mb: 3,
              '& .MuiTabs-root': { minHeight: 36 },
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '0.85rem',
                minHeight: 36,
                color: COLORS.mutedText,
              },
              '& .Mui-selected': { color: `${COLORS.amber} !important` },
              '& .MuiTabs-indicator': { background: COLORS.amber, height: 2, borderRadius: 2 },
            }}
          >
            <Tab label="Sign In" />
            <Tab label="Create Account" />
          </Tabs>

          {authError && (
            <Alert
              severity="error"
              sx={{ mb: 2.5, borderRadius: 2, fontSize: '0.82rem' }}
              onClose={() => dispatch(clearAuthError())}
            >
              {authError}
            </Alert>
          )}

          {/* INput Fields */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {tab === 1 && (
              <TextField
                label="Full Name"
                value={form.name}
                onChange={handleChange('name')}
                required
                fullWidth
                autoComplete="name"
                size="small"
              />
            )}
            <TextField
              label="Email Address"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              required
              fullWidth
              autoComplete="email"
              size="small"
            />
            <TextField
              label="Password"
              type={showPass ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange('password')}
              required
              fullWidth
              autoComplete={tab === 0 ? 'current-password' : 'new-password'}
              size="small"
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setShowPass((p) => !p)} edge="end">
                      {showPass ? (
                        <VisibilityOffRoundedIcon sx={{ fontSize: 18 }} />
                      ) : (
                        <VisibilityRoundedIcon sx={{ fontSize: 18 }} />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isLoading}
              startIcon={
                isLoading ? (
                  <CircularProgress size={16} sx={{ color: '#000' }} />
                ) : (
                  <LockOutlinedIcon sx={{ fontSize: 18 }} />
                )
              }
              sx={{ mt: 0.5, py: 1.2, fontSize: '0.9rem', borderRadius: 2.5 }}
            >
              {isLoading
                ? tab === 0
                  ? 'Signing in…'
                  : 'Creating account…'
                : tab === 0
                  ? 'Sign In'
                  : 'Create Account'}
            </Button>
          </Box>

          <Typography
            variant="caption"
            sx={{
              display: 'block',
              textAlign: 'center',
              color: COLORS.dimText,
              mt: 2.5,
              lineHeight: 1.5,
            }}
          >
            Your conversations are private and isolated per session.
            <br />
            All answers are grounded in your uploaded documents.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default LoginPage;
