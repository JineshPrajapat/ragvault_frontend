// features/documents/documentsSlice.js — Document panel & viewer UI state
import { createSlice } from '@reduxjs/toolkit';

// processing_status values from backend:
//   uploaded   → file saved on server, not yet processed
//   processing → embedding job running
//   indexed    → vectors stored, chat is enabled
//   failed     → embedding failed

export const PROCESSING_STATUS = {
  UPLOADED:   'uploaded',
  PROCESSING: 'processing',
  INDEXED:    'indexed',
  FAILED:     'failed',
};

const documentsSlice = createSlice({
  name: 'documents',
  initialState: {
    // Which panel tab is open per session: 'chat' | 'documents'
    activePanel: {},           // { [sessionId]: 'chat' | 'documents' }

    // Document currently open in the in-app PDF viewer
    viewerDoc: null,           // { cd_id, file_name, sessionId } | null

    // Track sessions that have any docs in non-indexed state
    // (used to decide if polling is needed)
    pollingSessionIds: [],
  },
  reducers: {
    setActivePanel(state, action) {
      const { sessionId, panel } = action.payload;
      state.activePanel[sessionId] = panel;
    },

    openDocViewer(state, action) {
      state.viewerDoc = action.payload; // { cd_id, file_name, file_path, sessionId }
    },

    closeDocViewer(state) {
      state.viewerDoc = null;
    },

    addPollingSession(state, action) {
      const id = action.payload;
      if (!state.pollingSessionIds.includes(id)) state.pollingSessionIds.push(id);
    },

    removePollingSession(state, action) {
      state.pollingSessionIds = state.pollingSessionIds.filter((id) => id !== action.payload);
    },
  },
});

export const {
  setActivePanel, openDocViewer, closeDocViewer,
  addPollingSession, removePollingSession,
} = documentsSlice.actions;

export const selectActivePanel   = (sessionId) => (state) =>
  state.documents.activePanel[sessionId] || 'chat';
export const selectViewerDoc     = (state) => state.documents.viewerDoc;
export const selectIsPolling     = (sessionId) => (state) =>
  state.documents.pollingSessionIds.includes(sessionId);

export default documentsSlice.reducer;