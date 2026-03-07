// features/chat/chatSlice.js — Per-session chat state (messages, pagination, loading)
import { createSlice } from '@reduxjs/toolkit';

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    // Keyed by sessionId: { messages: [], isLoading, hasMore, offset, error }
    sessionStates: {},
  },
  reducers: {
    // Initialize state for a session when first opened
    initSession(state, action) {
      const { sessionId } = action.payload;
      if (!state.sessionStates[sessionId]) {
        state.sessionStates[sessionId] = {
          messages: [],
          isLoading: false,
          isSending: false,
          hasMore: true,
          offset: 0,
          error: null,
        };
      }
    },

    // Prepend older messages (infinite scroll up)
    prependMessages(state, action) {
      const { sessionId, messages, hasMore } = action.payload;
      const session = state.sessionStates[sessionId];
      if (!session) return;
      session.messages = [...messages, ...session.messages];
      session.hasMore = hasMore;
      session.offset = session.messages.length;
      session.isLoading = false;
    },

    // Append a single new message (optimistic or from response)
    appendMessage(state, action) {
      const { sessionId, message } = action.payload;
      const session = state.sessionStates[sessionId];
      if (!session) return;
      // Remove any temp placeholder with same tempId
      if (message.tempId) {
        session.messages = session.messages.filter((m) => m.tempId !== message.tempId);
      }
      session.messages.push(message);
    },

    // Replace temp optimistic message after API responds
    replaceTempMessage(state, action) {
      const { sessionId, tempId, message } = action.payload;
      const session = state.sessionStates[sessionId];
      if (!session) return;
      const idx = session.messages.findIndex((m) => m.tempId === tempId);
      if (idx !== -1) session.messages[idx] = message;
    },

    // Remove a temp message (on error)
    removeTempMessage(state, action) {
      const { sessionId, tempId } = action.payload;
      const session = state.sessionStates[sessionId];
      if (!session) return;
      session.messages = session.messages.filter((m) => m.tempId !== tempId);
    },

    setSessionLoading(state, action) {
      const { sessionId, value } = action.payload;
      if (state.sessionStates[sessionId]) state.sessionStates[sessionId].isLoading = value;
    },

    setSessionSending(state, action) {
      const { sessionId, value } = action.payload;
      if (state.sessionStates[sessionId]) state.sessionStates[sessionId].isSending = value;
    },

    setSessionError(state, action) {
      const { sessionId, error } = action.payload;
      if (state.sessionStates[sessionId]) {
        state.sessionStates[sessionId].error = error;
        state.sessionStates[sessionId].isLoading = false;
        state.sessionStates[sessionId].isSending = false;
      }
    },

    clearSessionError(state, action) {
      const { sessionId } = action.payload;
      if (state.sessionStates[sessionId]) state.sessionStates[sessionId].error = null;
    },

    // Full reset when session is deleted
    removeSession(state, action) {
      delete state.sessionStates[action.payload];
    },
  },
});

export const {
  initSession, prependMessages, appendMessage, replaceTempMessage,
  removeTempMessage, setSessionLoading, setSessionSending,
  setSessionError, clearSessionError, removeSession,
} = chatSlice.actions;

// Selectors
export const selectSessionState = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId] || null;
export const selectMessages = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.messages || [];
export const selectIsSending = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.isSending || false;
export const selectIsLoadingHistory = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.isLoading || false;
export const selectHasMore = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.hasMore ?? true;
export const selectSessionError = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.error || null;

export default chatSlice.reducer;