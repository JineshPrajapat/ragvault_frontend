// pages/SessionChatView.jsx — Mounted at /chat/:sessionId
//
// This is the child route component rendered inside ChatPage's <Outlet>.
// It reads :sessionId from the URL (useParams) and passes it directly
// to <ChatWindow>. If the session is not found after loading, it redirects
// back to /chat (empty state) with an error notification.
//
// Why a separate component?
//   • Clean separation: ChatPage = layout, SessionChatView = content
//   • React Router remounts this component when :sessionId changes,
//     which naturally triggers ChatWindow's useEffect to reload messages
//   • Easy to add per-session meta (document title, breadcrumb) here

import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useDispatch } from 'react-redux';

import ChatWindow from '../components/chat/ChatWindow';
import { useGetSessionsQuery } from '../features/sessions/sessionsApi';
import { selectCurrentUser } from '../features/auth/authSlice';
import { useNotify } from '../hooks';

const SessionChatView = () => {
  const { sessionId } = useParams();   // URL is the source of truth
  const navigate      = useNavigate();
  const notify        = useNotify();
  const user          = useSelector(selectCurrentUser);

  // We use the already-cached sessions list to validate the sessionId.
  // RTK Query returns from cache instantly on subsequent renders —
  // no extra network request is made.
  const { data: sessions = [], isLoading } = useGetSessionsQuery(user?.id, {
    skip: !user?.id,
  });

  // ── Guard: redirect if sessionId is not in the user's session list ──────
  // Wait until sessions have loaded before deciding — avoids false redirects
  // on first paint when the cache is still empty.
  useEffect(() => {
    if (isLoading || !sessions.length) return;

    const exists = sessions.some((s) => s.cs_id === sessionId);
    if (!exists) {
      notify({ message: 'Session not found or has been deleted.', severity: 'warning' });
      navigate('/chat', { replace: true });
    }
  }, [sessionId, sessions, isLoading, navigate, notify]);

  // ── Update document title for deep-link UX ─────────────────────────────
  useEffect(() => {
    const session = sessions.find((s) => s.cs_id === sessionId);
    const title   = session?.title || 'Chat';
    document.title = `${title} — RAGVault`;
    return () => { document.title = 'RAGVault'; };
  }, [sessionId, sessions]);

  // Render ChatWindow — it initialises its own message loading via useEffect
  // keyed on sessionId, so switching sessions re-runs the fetch automatically
  return <ChatWindow sessionId={sessionId} />;
};

export default SessionChatView;