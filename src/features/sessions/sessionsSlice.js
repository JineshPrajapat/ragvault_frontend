import { createSlice } from '@reduxjs/toolkit';

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState: {
    activeSessionId: null,
    renamingSessionId: null,
    deletingSessionId: null,
  },
  reducers: {
    setActiveSession(state, action) {
      state.activeSessionId = action.payload;
    },
    setRenamingSession(state, action) {
      state.renamingSessionId = action.payload;
    },
    setDeletingSession(state, action) {
      state.deletingSessionId = action.payload;
    },
    clearDeletingSession(state) {
      state.deletingSessionId = null;
    },
  },
});

export const { setActiveSession, setRenamingSession, setDeletingSession, clearDeletingSession } = sessionsSlice.actions;

export const selectActiveSessionId = (state) => state.sessions.activeSessionId;
export const selectRenamingSessionId = (state) => state.sessions.renamingSessionId;
export const selectDeletingSessionId = (state) => state.sessions.deletingSessionId;

export default sessionsSlice.reducer;