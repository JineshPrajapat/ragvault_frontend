// features/sessions/sessionsApi.js — Session CRUD RTK Query endpoints
import { apiSlice } from '../../services/apiSlice';

export const sessionsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /sessions?u_id={userId}
    getSessions: builder.query({
      query: () => `/sessions`,
      providesTags: (result) =>
        result
          ? [...result.map(({ cs_id }) => ({ type: 'Session', id: cs_id })), { type: 'Session', id: 'LIST' }]
          : [{ type: 'Session', id: 'LIST' }],
      // Sort by last activity desc
      transformResponse: (response) =>
        [...(response || [])].sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at)),
    }),

    // POST /sessions
    createSession: builder.mutation({
      query: ({ title }) => ({
        url: '/sessions',
        method: 'POST',
        body: { title: title || 'New Chat' },
      }),
      invalidatesTags: [{ type: 'Session', id: 'LIST' }],
    }),

    // PATCH /sessions/{cs_id}
    renameSession: builder.mutation({
      query: ({ sessionId, title }) => ({
        url: `/sessions/${sessionId}`,
        method: 'PATCH',
        body: { title },
      }),
      // Optimistic update
      async onQueryStarted({ sessionId, title, userId }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          sessionsApi.util.updateQueryData('getSessions', userId, (draft) => {
            const session = draft.find((s) => s.cs_id === sessionId);
            if (session) session.title = title;
          })
        );
        try { await queryFulfilled; }
        catch { patch.undo(); }
      },
      invalidatesTags: (_r, _e, { sessionId }) => [{ type: 'Session', id: sessionId }],
    }),

    // DELETE /sessions/{cs_id}
    deleteSession: builder.mutation({
      query: (sessionId) => ({
        url: `/sessions/${sessionId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Session', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetSessionsQuery,
  useCreateSessionMutation,
  useRenameSessionMutation,
  useDeleteSessionMutation,
} = sessionsApi;