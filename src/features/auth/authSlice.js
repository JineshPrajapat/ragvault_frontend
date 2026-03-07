// features/auth/authSlice.js — Auth state + login/logout logic
import { createSlice } from '@reduxjs/toolkit';
import { tokenService } from './token.service';

const USER_KEY = 'ragvault_user';

const initialState = {
    isAuthenticated: !!tokenService.getAccessToken(),
    user: null,
    isLoading: false,
    error: null,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        // Set credentials after successful login
        setCredentials(state, action) {
            state.isAuthenticated = true;
            state.error = null;
            tokenService.setTokens(action.payload);
        },

        setUser(state, action){
            state.user = action.payload
            state.isAuthenticated = true;
        },
        // Clear credentials on logout
        logout(state) {
            state.user = null;
            state.error = null;
            state.isAuthenticated = false;
            tokenService.clear();
        },
        setAuthError(state, action) {
            state.error = action.payload;
            state.isLoading = false;
        },
        clearAuthError(state) {
            state.error = null;
        },
        setAuthLoading(state, action) {
            state.isLoading = action.payload;
        },
    },
});

export const { setCredentials, logout, setAuthError, clearAuthError, setAuthLoading, setUser } = authSlice.actions;

// Selectors
export const selectCurrentUser = (state) => state.auth.user;
export const selectCurrentAccessToken = (state) => state.auth.isAuthenticated ? tokenService.getAccessToken() : null;
export const selectIsAuthenticated = (state) => !!state.auth.isAuthenticated;
export const selectAuthError = (state) => state.auth.error;
export const selectAuthLoading = (state) => state.auth.isLoading;

export default authSlice.reducer;