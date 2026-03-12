// Per-session chat state keyed by sessionId.
// Shape of each session bucket:
//   {
//     messages:   [],      ← authoritative list, never mixed across sessions
//     isSending:  false,   ← true while POST /ask is in-flight
//     isLoading:  false,   ← true while GET /messages is in-flight
//     hasMore:    true,    ← false when server returns < LIMIT rows
//     offset:     0,       ← next offset to use for paginated GET
//     initialized:false,   ← true after first successful GET
//     error:      null,
//   }
//
// KEY INVARIANT: messages[] for session A are NEVER visible while session B
// is active. ChatWindow renders messages only from its own sessionId key.
// The hook `useChatSession` hard-resets a bucket before fetching so stale
// messages never bleed through on re-visit.


import { createSlice } from '@reduxjs/toolkit';

const EMPTY_SESSION = () => ({
  messages:    [],
  isSending:   false,
  isLoading:   false,
  hasMore:     true,
  offset:      0,
  initialized: false,
  error:       null,
});

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    sessionStates: {},
  },
  reducers: {
    resetSession(state, action) {
      const { sessionId } = action.payload;
      state.sessionStates[sessionId] = EMPTY_SESSION();
    },

    // ── Set messages for a given page fetch ──────────────────────────────
    // offset=0  → REPLACE messages (first page, fresh load)
    // offset>0  → PREPEND messages (user scrolled up for older ones)
    // This is the single place messages are written from the network.
    setMessages(state, action) {
      const { sessionId, messages, hasMore, offset } = action.payload;
      const bucket = state.sessionStates[sessionId];
      if (!bucket) return;

      if (offset === 0) {
        // First page: authoritative replace — wipes any old data
        bucket.messages     = messages;
        bucket.offset       = messages.length;
        bucket.initialized  = true;
      } else {
        // Subsequent page: prepend older messages
        bucket.messages = [...messages, ...bucket.messages];
        bucket.offset   = bucket.messages.length;
      }
      bucket.hasMore  = hasMore;
      bucket.isLoading = false;
    },

    // ── Optimistic user message + typing placeholder ──────────────────────
    appendMessage(state, action) {
      const { sessionId, message } = action.payload;
      const bucket = state.sessionStates[sessionId];
      if (!bucket) return;
      bucket.messages.push(message);
    },

    // ── Replace the typing placeholder with the real assistant message ────
    // Also used to replace an optimistic user message with the server copy.
    replaceTempMessage(state, action) {
      const { sessionId, tempId, message } = action.payload;
      const bucket = state.sessionStates[sessionId];
      if (!bucket) return;
      const idx = bucket.messages.findIndex((m) => m.tempId === tempId);
      if (idx !== -1) bucket.messages[idx] = message;
    },

    // ── Remove a temp message (typing indicator, failed optimistic) ───────
    removeTempMessage(state, action) {
      const { sessionId, tempId } = action.payload;
      const bucket = state.sessionStates[sessionId];
      if (!bucket) return;
      bucket.messages = bucket.messages.filter((m) => m.tempId !== tempId);
    },

    // ── Granular loading/sending flags ────────────────────────────────────
    setSessionLoading(state, action) {
      const { sessionId, value } = action.payload;
      if (state.sessionStates[sessionId])
        state.sessionStates[sessionId].isLoading = value;
    },

    setSessionSending(state, action) {
      const { sessionId, value } = action.payload;
      if (state.sessionStates[sessionId])
        state.sessionStates[sessionId].isSending = value;
    },

    setSessionError(state, action) {
      const { sessionId, error } = action.payload;
      const bucket = state.sessionStates[sessionId];
      if (bucket) {
        bucket.error     = error;
        bucket.isLoading = false;
        bucket.isSending = false;
      }
    },

    clearSessionError(state, action) {
      const { sessionId } = action.payload;
      if (state.sessionStates[sessionId])
        state.sessionStates[sessionId].error = null;
    },

    // ── Called when a session is deleted from the sidebar ─────────────────
    removeSession(state, action) {
      delete state.sessionStates[action.payload];
    },
  },
});

export const {
  resetSession,
  setMessages,
  appendMessage,
  replaceTempMessage,
  removeTempMessage,
  setSessionLoading,
  setSessionSending,
  setSessionError,
  clearSessionError,
  removeSession,
} = chatSlice.actions;

// ── Selectors (all stable — safe to call in useSelector) ─────────────────────
export const selectMessages = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.messages ?? [];

export const selectIsSending = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.isSending ?? false;

export const selectIsLoading = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.isLoading ?? false;

// Keep old name so existing imports don't break
export const selectIsLoadingHistory = selectIsLoading;

export const selectHasMore = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.hasMore ?? true;

export const selectIsInitialized = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.initialized ?? false;

export const selectSessionError = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.error ?? null;

export const selectOffset = (sessionId) => (state) =>
  state.chat.sessionStates[sessionId]?.offset ?? 0;

export default chatSlice.reducer;