
// features/documents/documentsApi.js — Document upload & listing RTK Query endpoints
//
// Endpoints:
//   POST  /sessions/{cs_id}/upload   — multipart/form-data, one file at a time
//   GET   /sessions/{cs_id}/documents — list all docs for a session

import { apiSlice } from '../../services/apiSlice';

export const documentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    // ── GET /sessions/{cs_id}/documents ──────────────────────────────────
    getDocuments: builder.query({
      query: (sessionId) => `/sessions/${sessionId}/documents`,
      providesTags: (_result, _err, sessionId) => [
        { type: 'Document', id: sessionId },
      ],
      transformResponse: (response) => response?.data || response || [],
    }),

    // ── POST /sessions/{cs_id}/upload  (multipart) ───────────────────────
    // RTK Query's fetchBaseQuery doesn't auto-handle FormData; we build it manually.
    // The token is still injected by the base query's prepareHeaders.
    uploadDocument: builder.mutation({
      query: ({ sessionId, file }) => {
        const form = new FormData();
        form.append('file', file);
        return {
          url: `/sessions/${sessionId}/upload`,
          method: 'POST',
          body: form,
          // Do NOT set Content-Type — browser must set multipart boundary automatically
          formData: true,
        };
      },
      // After upload, invalidate the documents list so it refetches
      invalidatesTags: (_result, _err, { sessionId }) => [
        { type: 'Document', id: sessionId },
      ],
    }),
  }),
});

export const { useGetDocumentsQuery, useUploadDocumentMutation } = documentsApi;