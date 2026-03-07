// features/auth/authApi.js — Login / Register RTK Query endpoints
import { apiSlice } from '../../services/apiSlice';
import { setCredentials, setAuthError, setAuthLoading, logout, setUser } from './authSlice';

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // POST /auth/login
    login: builder.mutation({
      queryFn: async ({ email, password }, { dispatch }, _extraOptions, baseQuery) => {
        dispatch(setAuthLoading(true));
        const result = await baseQuery({
          url: '/auth/login',
          method: 'POST',
          body: { email, password },
        });
        if (result.error) {
          const msg = result.error?.data?.detail || 'Invalid credentials. Please try again.';
          dispatch(setAuthError(msg));
          dispatch(setAuthLoading(false));
          return { error: result.error };
        }
        console.log("login result:", result)
        dispatch(setCredentials(result.data));
        dispatch(setAuthLoading(false));
        return { data: result.data };
      },
    }),
    // POST /auth/register
    register: builder.mutation({
      queryFn: async ({ email, password, name }, { dispatch }, _extraOptions, baseQuery) => {
        dispatch(setAuthLoading(true));
        const result = await baseQuery({
          url: '/auth/register',
          method: 'POST',
          body: { email, password, name },
        });
        if (result.error) {
          const msg = result.error?.data?.detail || 'Registration failed. Please try again.';
          dispatch(setAuthError(msg));
          dispatch(setAuthLoading(false));
          return { error: result.error };
        }
        dispatch(setCredentials(result.data));
        dispatch(setAuthLoading(false));
        return { data: result.data };
      },
    }),
    // POST /auth/logout
    logoutUser: builder.mutation({
      queryFn: async (_arg, { dispatch }, _extraOptions, baseQuery) => {
        await baseQuery({ url: '/auth/logout', method: 'POST' });
        dispatch(logout());
        return { data: null };
      },
    }),

    getUser: builder.query({
        queryFn : async (_arg, { dispatch }, _extraOptions, baseQuery) =>{
            const result = await baseQuery({ url:'/user/profile', method: 'GET'})
            if (result.error) {
                dispatch(setAuthError(result.error?.data?.detail || 'Failed to fetch user profile.'));
                return { error: result.error };
            }
            dispatch(setUser(result.data));
            return { data: result.data };
        }
    })
  }),
});

export const { useLoginMutation, useRegisterMutation, useLogoutUserMutation, useGetUserQuery } = authApi;