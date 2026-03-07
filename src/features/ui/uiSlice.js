// features/ui/uiSlice.js — Global UI state (sidebar, notifications, modals)
import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,         // Desktop sidebar visibility
    mobileSidebarOpen: false,  // Mobile drawer
    notifications: [],         // Toast notifications queue
    globalError: null,
  },
  reducers: {
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen(state, action) { state.sidebarOpen = action.payload; },
    toggleMobileSidebar(state) { state.mobileSidebarOpen = !state.mobileSidebarOpen; },
    setMobileSidebarOpen(state, action) { state.mobileSidebarOpen = action.payload; },

    addNotification(state, action) {
      state.notifications.push({ id: Date.now(), ...action.payload });
    },
    removeNotification(state, action) {
      state.notifications = state.notifications.filter((n) => n.id !== action.payload);
    },

    setGlobalError(state, action) { state.globalError = action.payload; },
    clearGlobalError(state) { state.globalError = null; },
  },
});

export const {
  toggleSidebar, setSidebarOpen, toggleMobileSidebar, setMobileSidebarOpen,
  addNotification, removeNotification, setGlobalError, clearGlobalError,
} = uiSlice.actions;

export const selectSidebarOpen = (state) => state.ui.sidebarOpen;
export const selectMobileSidebarOpen = (state) => state.ui.mobileSidebarOpen;
export const selectNotifications = (state) => state.ui.notifications;

export default uiSlice.reducer;