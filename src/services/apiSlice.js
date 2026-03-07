// services/apiSlice.js — RTK Query base API with auth token injection
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { tokenService } from '../features/auth/token.service';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8010';

// Base query that automatically attaches the JWT token from Redux state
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

// Error-handling wrapper that catches 401s and handles session expiry
const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  if (result.error?.status === 401) {
    api.dispatch({ type: 'auth/logout' });
  }
  return result.data;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Session', 'Message'],
  endpoints: () => ({}), // Injected by feature slices
});