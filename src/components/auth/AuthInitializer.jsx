// components/auth/AuthInitializer.jsx

import { useGetUserQuery } from '../../features/auth/authApi';
import { tokenService } from '../../features/auth/token.service';

const AuthInitializer = ({ children }) => {
  const token = tokenService.getAccessToken();

  const { isLoading } = useGetUserQuery(undefined, {
    skip: !token, // only call if token exists
  });

  if (token && isLoading) {
    return <div>Initializing session...</div>;
  }

  return children;
};

export default AuthInitializer;