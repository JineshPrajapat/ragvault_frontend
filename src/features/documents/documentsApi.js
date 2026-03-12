import { apiSlice } from '../../services/apiSlice';

export const documentsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    getDocuments: builder.query({
      query: (sessionId) => `/sessions/${sessionId}/documents`,
      providesTags: (_result, _err, sessionId) => [
        { type: 'Document', id: sessionId },
      ],
      transformResponse: (response) => response?.data || response || [],
    }),

    uploadDocument: builder.mutation({
      query: ({ sessionId, file }) => {
        const form = new FormData();
        form.append('file', file);
        return {
          url: `/sessions/${sessionId}/upload`,
          method: 'POST',
          body: form,
          formData: true,
        };
      },
      invalidatesTags: (_result, _err, { sessionId }) => [
        { type: 'Document', id: sessionId },
      ],
    }),

    deleteDocument: builder.mutation({
      query: ({ sessionId, documentId }) => ({
        url:    `/sessions/${sessionId}/documents/${documentId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _err, { sessionId }) => [
        { type: 'Document', id: sessionId },
      ],
    }),
  }),
});

export const { useGetDocumentsQuery, useUploadDocumentMutation, useDeleteDocumentMutation } = documentsApi;