import { useState, useCallback } from 'react';
import { Box, Typography, Button, Skeleton, alpha, Divider, List } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { COLORS } from '../../theme';
import {
  setDeletingSession,
  selectRenamingSessionId,
  setRenamingSession,
  selectDeletingSessionId,
} from '../../features/sessions/sessionsSlice';
import {
  useGetSessionsQuery,
  useCreateSessionMutation,
  useRenameSessionMutation,
  useDeleteSessionMutation,
} from '../../features/sessions/sessionsApi';
import { selectCurrentUser } from '../../features/auth/authSlice';
import { useNotify } from '../../hooks';
import ConfirmDialog from '../common/ConfirmDialog';
import { removeSession } from '../../features/chat/chatSlice';
import NewChatModal from './NewChatModal';
import UserFooter from './UserFooter';
import SessionItem from './SessionItem';

const SIDEBAR_WIDTH = 260;

// Main Sidebar (sessions listing)
const SessionSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const notify = useNotify();
  const user = useSelector(selectCurrentUser);
  const { sessionId: activeId } = useParams();

  const renamingId = useSelector(selectRenamingSessionId);
  const deletingId = useSelector(selectDeletingSessionId);

  const { data: sessions = [], isLoading } = useGetSessionsQuery();
  const [createSession, { isLoading: isCreating }] = useCreateSessionMutation();
  const [renameSession, { isLoading: isRenaming }] = useRenameSessionMutation();
  const [deleteSession, { isLoading: isDeleting }] = useDeleteSessionMutation();

  // "New Chat" modal state
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [newChatTitle, setNewChatTitle] = useState('');
  const [newChatError, setNewChatError] = useState('');

  const openNewChatModal = () => {
    setNewChatTitle('');
    setNewChatError('');
    setNewChatOpen(true);
  };
  const closeNewChatModal = () => {
    setNewChatOpen(false);
    setNewChatTitle('');
    setNewChatError('');
  };

  const handleCreateSession = async () => {
    const title = newChatTitle.trim();
    if (!title) {
      setNewChatError('Please enter a session title.');
      return;
    }
    try {
      const result = await createSession({ title }).unwrap();
      navigate(`/chat/${result.cs_id}`);
      notify({ message: `Session "${title}" created`, severity: 'success' });
      closeNewChatModal();
    } catch {
      notify({ message: 'Failed to create session', severity: 'error' });
    }
  };

  // Inline rename state
  const [renameValue, setRenameValue] = useState('');

  const handleStartRename = useCallback(
    (session, e) => {
      e.stopPropagation();
      dispatch(setRenamingSession(session.cs_id));
      setRenameValue(session.title);
    },
    [dispatch],
  );

  const handleSaveRename = async (sessionId) => {
    if (!renameValue.trim()) return handleCancelRename();
    try {
      await renameSession({ sessionId, title: renameValue.trim() }).unwrap();
      dispatch(setRenamingSession(null));
    } catch {
      notify({ message: 'Failed to rename session', severity: 'error' });
    }
  };

  const handleCancelRename = () => {
    dispatch(setRenamingSession(null));
    setRenameValue('');
  };

  // Delete confirm
  const handleConfirmDelete = async () => {
    try {
      await deleteSession(deletingId).unwrap();
      dispatch(removeSession(deletingId));
      if (activeId === deletingId) navigate('/chat', { replace: true });
      dispatch(setDeletingSession(null));
      notify({ message: 'Session deleted', severity: 'info' });
    } catch {
      notify({ message: 'Failed to delete session', severity: 'error' });
    }
  };

  return (
    <>
      <Box
        sx={{
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          background: COLORS.vaultNavy,
          borderRight: `1px solid ${COLORS.borderLine}`,
          overflow: 'hidden',
        }}
      >
        {/* ************************* Brand Header ************************* */}
        <Box sx={{ px: 2.5, pt: 3, pb: 2.5, flexShrink: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberGlow})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 4px 14px ${alpha(COLORS.amber, 0.4)}`,
              }}
            >
              <AutoAwesomeRoundedIcon sx={{ fontSize: 18, color: '#000' }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: '"Syne", sans-serif',
                  fontWeight: 700,
                  fontSize: '1rem',
                  lineHeight: 1,
                  color: COLORS.brightText,
                }}
              >
                RAGVault
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: COLORS.dimText,
                  fontSize: '0.65rem',
                  fontFamily: '"DM Mono", monospace',
                }}
              >
                AI · KNOWLEDGE ENGINE
              </Typography>
            </Box>
          </Box>

          {/* New Chat Button */}
          <Button
            fullWidth
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={openNewChatModal}
            disabled={isCreating}
            sx={{ borderRadius: 2.5, py: 1.1, fontSize: '0.85rem' }}
          >
            New Chat
          </Button>
        </Box>

        <Divider sx={{ borderColor: COLORS.borderLine, opacity: 0.6 }} />

        {/************************** Sessions label ************************* */}
        <Box sx={{ px: 2.5, py: 1.5, flexShrink: 0 }}>
          <Typography variant="overline" sx={{ color: COLORS.dimText }}>
            Sessions · {sessions?.length}
          </Typography>
        </Box>

        {/* ************************* Sessions List ************************* */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 1 }}>
          {isLoading ? (
            <Box sx={{ px: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
              {Array(5)
                .fill(0)
                .map((_, i) => (
                  <Skeleton
                    key={i}
                    variant="rounded"
                    height={56}
                    sx={{ bgcolor: COLORS.borderLine, borderRadius: 2 }}
                  />
                ))}
            </Box>
          ) : sessions.length === 0 ? (
            <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
              <ChatBubbleOutlineRoundedIcon sx={{ color: COLORS.dimText, fontSize: 28, mb: 1 }} />
              <Typography variant="body2" sx={{ color: COLORS.dimText, fontSize: '0.8rem' }}>
                No sessions yet. Start by creating a new chat.
              </Typography>
            </Box>
          ) : (
            <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              {sessions.map((session) => (
                <SessionItem
                  key={session.cs_id}
                  session={session}
                  isActive={session.cs_id === activeId}
                  isRenaming={session.cs_id === renamingId}
                  renameValue={renameValue}
                  onRenameChange={setRenameValue}
                  onSelect={() => navigate(`/chat/${session.cs_id}`)}
                  onStartRename={(e) => handleStartRename(session, e)}
                  onSaveRename={() => handleSaveRename(session.cs_id)}
                  onCancelRename={handleCancelRename}
                  onDelete={(e) => {
                    e.stopPropagation();
                    dispatch(setDeletingSession(session.cs_id));
                  }}
                  isRenameLoading={isRenaming}
                />
              ))}
            </List>
          )}
        </Box>

        {/* ************************* User Footer ************************* */}
        {user && <UserFooter />}
      </Box>

      <NewChatModal
        open={newChatOpen}
        title={newChatTitle}
        error={newChatError}
        isCreating={isCreating}
        onTitleChange={(v) => {
          setNewChatTitle(v);
          if (newChatError) setNewChatError('');
        }}
        onSubmit={handleCreateSession}
        onClose={closeNewChatModal}
      />

      {/* ── Delete Confirm Modal ───────────────────────────────────────── */}
      <ConfirmDialog
        open={!!deletingId}
        title="Delete Session"
        message="This session and all its messages will be permanently deleted. This action cannot be undone."
        confirmLabel="Delete Session"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => dispatch(setDeletingSession(null))}
      />
    </>
  );
};

export default SessionSidebar;
