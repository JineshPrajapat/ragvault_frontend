// features/chat/chatApi.js — Chat message RTK Query endpoints
import { apiSlice } from '../../services/apiSlice';

const MESSAGES_LIMIT = 20;

export const chatApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /sessions/{cs_id}/messages?offset=&limit=
    getMessages: builder.query({
      query: ({ sessionId, offset = 0, limit = MESSAGES_LIMIT }) =>
        `/sessions/${sessionId}/messages?offset=${offset}&limit=${limit}`,
      providesTags: (_r, _e, { sessionId }) => [{ type: 'Message', id: sessionId }],
      transformResponse: (response) => ({
        messages: response?.messages || response || [],
        hasMore: (response?.messages || response || []).length === MESSAGES_LIMIT,
        total: response?.total || 0,
      }),
    }),

    // POST /sessions/{cs_id}/ask
    askQuestion: builder.mutation({
      query: ({ sessionId, question, top_k = 10 }) => ({
        url: `/sessions/${sessionId}/ask`,
        method: 'POST',
        body: { question, top_k },
      }),
      // Don't auto-invalidate — chat slice handles optimistic updates manually
      invalidatesTags: [],
    }),
  }),
});

export const { useGetMessagesQuery, useAskQuestionMutation } = chatApi;
export { MESSAGES_LIMIT };