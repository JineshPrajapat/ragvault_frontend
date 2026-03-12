import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import ChatWindow from '../components/chat/ChatWindow';
import { useGetSessionsQuery } from '../features/sessions/sessionsApi';
import { selectIsAuthenticated } from '../features/auth/authSlice';
import { useNotify } from '../hooks';

const SessionChatView = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const notify = useNotify();
  const isAuthenticated = useSelector(selectIsAuthenticated)

  const { data: sessions = [], isLoading } = useGetSessionsQuery(undefined, { skip: !isAuthenticated, });

  useEffect(() => {
    if (isLoading || !sessions.length) return;

    const exists = sessions.some((s) => s.cs_id === sessionId);
    if (!exists) {
      notify({ message: 'Session not found or has been deleted.', severity: 'warning' });
      navigate('/chat', { replace: true });
    }
  }, [sessionId, sessions, isLoading, navigate, notify]);

  useEffect(() => {
    const session = sessions.find((s) => s.cs_id === sessionId);
    const title = session?.title || 'Chat';
    document.title = `${title} - RAGVault`;
    return () => { document.title = 'RAGVault'; };
  }, [sessionId, sessions]);

  return <ChatWindow />;
};

export default SessionChatView;