import { Box } from '@mui/material';
import { useGetUserQuery } from '../../features/auth/authApi';
import { tokenService } from '../../features/auth/token.service';
import TypingDots from '../common/LoadingSpinner';

const AuthInitializer = ({ children }) => {
  const token = tokenService.getAccessToken();

  const { isLoading } = useGetUserQuery(undefined, {
    skip: !token,
  });

  if (token && isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          gap: 2,
          height: '100vh',
          background: 'transparent',
        }}
      >
        <TypingDots />
        <p>Initializing session...</p>
      </Box>
    );
  }

  return children;
};

export default AuthInitializer;
