import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { tokenService } from '../features/auth/token.service';

const BASE_URL = import.meta.env.VITE_API_URL;

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers, { }) => {
    const token = tokenService.getAccessToken();

    if (token)
      headers.set('Authorization', `Bearer ${token}`);

    if (!headers.get('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    headers.set('app-token', import.meta.env.VITE_APP_TOKEN);
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const attemptQuery = async () => {
    return await baseQuery(args, api, extraOptions);
  };

  let result = await attemptQuery();

  // Check for authentication errors (status 401)
  if (result.error?.status !== 401) {
    return handleResponse(result);
  }

  const refreshToken = tokenService.getRefreshToken();
  if (!refreshToken) {
    logout(api);
    return;
  }

  try {
    const refreshResponse = await fetch(`${BASE_URL}/auth/refresh-token`, {
      method: 'POST',
      headers: {
          "Content-Type": "application/json",
          "app-token": import.meta.env.VITE_APP_TOKEN,
        },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    const refreshData = await refreshResponse.json();

    if (refreshData.status !== "success") {
      logout(api);
      return;
    }

    tokenService.setTokens(refreshData.data);
    result = await attemptQuery();

  } catch (err) {
    handleError(err, api);
    return { data: { status: 'error', message: 'Network error', code: 500 } };
  }

  return handleResponse(result);

};

const handleResponse = (result) => {
  if (!result?.data) {
    return result;
  }

  const { status, message, code } = result.data;

  if (status === "error") {
    return {
      data: {
        status: "error",
        message: message || "Network Error",
        code: code || 500
      },
    };
  }

  return result.data;
};

const logout = (api) => {
  tokenService.clear();
  api.dispatch({ type: 'auth/logout' });
};

const handleError = (err, api) => {
  console.error("Error during token refresh:", err);
  logout(api);
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Session', 'Message', 'Document'],
  endpoints: () => ({}), 
});