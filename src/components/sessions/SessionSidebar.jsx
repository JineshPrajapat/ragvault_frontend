// components/sessions/SessionSidebar.jsx — Left panel session list
// Features:
//   1. "New Chat" opens a modal to collect session title before creating
//   2. User footer has a ⋮ button that opens a popover menu (Profile / Theme / Logout)

import { useState, useCallback } from 'react';
import {
  Box, Typography, Button, IconButton, TextField, Tooltip,
  List, ListItemButton, Skeleton, alpha, Divider, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Popover, MenuItem, ListItemIcon, ListItemText,
} from '@mui/material';

// Icons — session list
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import ChatRoundedIcon from '@mui/icons-material/ChatRounded';
// Icons — user menu
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import Brightness4RoundedIcon from '@mui/icons-material/Brightness4Rounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';

import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { COLORS } from '../../theme';
import { formatDate, truncate } from '../../utils';
import {
  setDeletingSession,
  selectRenamingSessionId, setRenamingSession,
} from '../../features/sessions/sessionsSlice';
import {
  useGetSessionsQuery, useCreateSessionMutation,
  useRenameSessionMutation, useDeleteSessionMutation,
} from '../../features/sessions/sessionsApi';
import { selectCurrentUser, logout } from '../../features/auth/authSlice';
import { useNotify } from '../../hooks';
import ConfirmDialog from '../common/ConfirmDialog';
import { removeSession } from '../../features/chat/chatSlice';

const SIDEBAR_WIDTH = 260;

// ─────────────────────────────────────────────────────────────────────────────
// Main Sidebar
// ─────────────────────────────────────────────────────────────────────────────
const SessionSidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const notify   = useNotify();
  const user     = useSelector(selectCurrentUser);

  // ── URL is the source of truth for the active session ──────────────────
  // useParams reads :sessionId from the current route.
  // This means sidebar highlighting is always in sync with the URL —
  // even on refresh, direct link, or browser back/forward navigation.
  const { sessionId: activeId } = useParams();

  const renamingId = useSelector(selectRenamingSessionId);
  const deletingId = useSelector((s) => s.sessions.deletingSessionId);

  const { data: sessions = [], isLoading } = useGetSessionsQuery();
  const [createSession, { isLoading: isCreating }] = useCreateSessionMutation();
  const [renameSession, { isLoading: isRenaming }] = useRenameSessionMutation();
  const [deleteSession, { isLoading: isDeleting }] = useDeleteSessionMutation();

  // ── "New Chat" modal state ──────────────────────────────────────────────
  const [newChatOpen, setNewChatOpen]   = useState(false);
  const [newChatTitle, setNewChatTitle] = useState('');
  const [newChatError, setNewChatError] = useState('');

  const openNewChatModal  = () => { setNewChatTitle(''); setNewChatError(''); setNewChatOpen(true); };
  const closeNewChatModal = () => { setNewChatOpen(false); setNewChatTitle(''); setNewChatError(''); };

  const handleCreateSession = async () => {
    const title = newChatTitle.trim();
    if (!title) { setNewChatError('Please enter a session title.'); return; }
    try {
      const result = await createSession({title }).unwrap();
      // Navigate to the new session — URL drives the active session
      navigate(`/chat/${result.cs_id}`);
      notify({ message: `Session "${title}" created`, severity: 'success' });
      closeNewChatModal();
    } catch {
      notify({ message: 'Failed to create session', severity: 'error' });
    }
  };

  // ── Inline rename state ─────────────────────────────────────────────────
  const [renameValue, setRenameValue] = useState('');

  const handleStartRename = useCallback((session, e) => {
    e.stopPropagation();
    dispatch(setRenamingSession(session.cs_id));
    setRenameValue(session.title);
  }, [dispatch]);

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

  // ── Delete confirm ──────────────────────────────────────────────────────
  const handleConfirmDelete = async () => {
    try {
      await deleteSession(deletingId).unwrap();
      dispatch(removeSession(deletingId));
      // If the deleted session is currently active, navigate back to /chat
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
        {/* ── Brand Header ─────────────────────────────────────────────── */}
        <Box sx={{ px: 2.5, pt: 3, pb: 2.5, flexShrink: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
            <Box
              sx={{
                width: 32, height: 32, borderRadius: 2,
                background: `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberGlow})`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 4px 14px ${alpha(COLORS.amber, 0.4)}`,
              }}
            >
              <AutoAwesomeRoundedIcon sx={{ fontSize: 18, color: '#000' }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{ fontFamily: '"Syne", sans-serif', fontWeight: 700, fontSize: '1rem', lineHeight: 1, color: COLORS.brightText }}
              >
                RAGVault
              </Typography>
              <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.65rem', fontFamily: '"DM Mono", monospace' }}>
                AI · KNOWLEDGE ENGINE
              </Typography>
            </Box>
          </Box>

          {/* New Chat Button — opens title modal */}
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

        {/* ── Sessions label ────────────────────────────────────────────── */}
        <Box sx={{ px: 2.5, py: 1.5, flexShrink: 0 }}>
          <Typography variant="overline" sx={{ color: COLORS.dimText }}>
            Sessions · {sessions?.length}
          </Typography>
        </Box>

        {/* ── Sessions List ─────────────────────────────────────────────── */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 1 }}>
          {isLoading ? (
            <Box sx={{ px: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
              {Array(5).fill(0).map((_, i) => (
                <Skeleton key={i} variant="rounded" height={56} sx={{ bgcolor: COLORS.borderLine, borderRadius: 2 }} />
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
                  onDelete={(e) => { e.stopPropagation(); dispatch(setDeletingSession(session.cs_id)); }}
                  isRenameLoading={isRenaming}
                />
              ))}
            </List>
          )}
        </Box>

        {/* ── User Footer ───────────────────────────────────────────────── */}
        {user && <UserFooter user={user} />}
      </Box>

      {/* ── New Chat Modal ─────────────────────────────────────────────── */}
      <NewChatModal
        open={newChatOpen}
        title={newChatTitle}
        error={newChatError}
        isCreating={isCreating}
        onTitleChange={(v) => { setNewChatTitle(v); if (newChatError) setNewChatError(''); }}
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

// ─────────────────────────────────────────────────────────────────────────────
// New Chat Modal — collects session title before creating
// ─────────────────────────────────────────────────────────────────────────────
const NewChatModal = ({ open, title, error, isCreating, onTitleChange, onSubmit, onClose }) => {
  const handleKeyDown = (e) => { if (e.key === 'Enter') onSubmit(); };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: COLORS.panelBlue,
          border: `1px solid ${COLORS.borderLine}`,
          overflow: 'hidden',
        },
      }}
    >
      {/* Amber accent bar at top */}
      <Box sx={{ height: 3, background: `linear-gradient(90deg, ${COLORS.amber}, ${COLORS.amberGlow})` }} />

      <DialogTitle sx={{ pb: 1, pt: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 34, height: 34, borderRadius: 2, flexShrink: 0,
              background: alpha(COLORS.amber, 0.12),
              border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <ChatRoundedIcon sx={{ fontSize: 18, color: COLORS.amber }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1rem', color: COLORS.brightText, lineHeight: 1.2 }}>
              New Chat Session
            </Typography>
            <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.72rem' }}>
              Give your session a descriptive title
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: '12px !important', pb: 1 }}>
        <TextField
          autoFocus
          fullWidth
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. Q3 Financial Report Analysis"
          label="Session Title"
          size="small"
          error={!!error}
          helperText={error || 'You can rename this session later from the sidebar.'}
          inputProps={{ maxLength: 80 }}
          sx={{
            '& .MuiFormHelperText-root': {
              color: error ? COLORS.error : COLORS.dimText,
              fontSize: '0.72rem',
              mt: 0.75,
            },
          }}
        />
        {/* Character counter */}
        <Typography
          variant="caption"
          sx={{ display: 'block', textAlign: 'right', color: COLORS.dimText, fontSize: '0.68rem', mt: 0.5 }}
        >
          {title.length} / 80
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 2.5, pb: 2.5, pt: 1, gap: 1 }}>
        <Button variant="outlined" onClick={onClose} disabled={isCreating} sx={{ flex: 1, borderRadius: 2 }}>
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={onSubmit}
          disabled={isCreating || !title.trim()}
          startIcon={isCreating ? <CircularProgress size={14} sx={{ color: '#000' }} /> : <AddRoundedIcon />}
          sx={{ flex: 1, borderRadius: 2 }}
        >
          {isCreating ? 'Creating…' : 'Create Session'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// User Footer — avatar + name + ⋮ button → popover menu
// ─────────────────────────────────────────────────────────────────────────────
const UserFooter = ({ user }) => {
  const dispatch = useDispatch();
  const notify   = useNotify();

  // Popover anchor: the ⋮ IconButton element
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  const openMenu  = (e) => { e.stopPropagation(); setAnchorEl(e.currentTarget); };
  const closeMenu = () => setAnchorEl(null);

  const handleLogout = () => {
    closeMenu();
    dispatch(logout());
    notify({ message: 'Signed out successfully', severity: 'info' });
  };

  const handleProfile = () => {
    closeMenu();
    notify({ message: 'Profile settings coming soon', severity: 'info' });
  };

  const handleTheme = () => {
    closeMenu();
    notify({ message: 'Theme switcher coming soon', severity: 'info' });
  };

  return (
    <Box
      sx={{
        px: 2, py: 1.5,
        borderTop: `1px solid ${COLORS.borderLine}`,
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1, py: 0.75,
          borderRadius: 2,
          transition: 'background 0.15s',
          '&:hover': { background: alpha(COLORS.amber, 0.05) },
        }}
      >
        {/* Avatar initials */}
        <Box
          sx={{
            width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
            background: `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.75rem', fontWeight: 700, color: '#fff',
            boxShadow: `0 2px 8px ${alpha(COLORS.teal, 0.35)}`,
          }}
        >
          {user.name?.[0]?.toUpperCase() || '?'}
        </Box>

        {/* Name + email — truncated */}
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 500, color: COLORS.brightText, lineHeight: 1.2,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              fontSize: '0.82rem',
            }}
          >
            {user.name || user.email}
          </Typography>
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.68rem', display: 'block' }}>
            {truncate(user.email, 24)}
          </Typography>
        </Box>

        {/* ⋮ Options button */}
        <Tooltip title="Options" placement="top">
          <IconButton
            size="small"
            onClick={openMenu}
            aria-label="User options"
            sx={{
              width: 28, height: 28, flexShrink: 0,
              color: menuOpen ? COLORS.amber : COLORS.dimText,
              background: menuOpen ? alpha(COLORS.amber, 0.1) : 'transparent',
              border: `1px solid ${menuOpen ? alpha(COLORS.amber, 0.25) : 'transparent'}`,
              transition: 'all 0.15s ease',
              '&:hover': {
                color: COLORS.amber,
                background: alpha(COLORS.amber, 0.1),
                border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
              },
            }}
          >
            <MoreVertRoundedIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* ── User Options Popover ───────────────────────────────────────── */}
      <Popover
        open={menuOpen}
        anchorEl={anchorEl}
        onClose={closeMenu}
        // Anchors to top-right of the ⋮ button, opens upward
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        disableScrollLock
        PaperProps={{
          elevation: 0,
          sx: {
            mt: -1,
            minWidth: 210,
            borderRadius: 2.5,
            background: COLORS.deepSlate,
            border: `1px solid ${COLORS.borderLine}`,
            boxShadow: `0 16px 48px ${alpha(COLORS.inkBlack, 0.75)}, 0 0 0 1px ${alpha(COLORS.amber, 0.04)}`,
            overflow: 'hidden',
            // Slide-up entrance
            animation: 'menuSlideUp 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
            '@keyframes menuSlideUp': {
              from: { opacity: 0, transform: 'translateY(8px) scale(0.96)' },
              to:   { opacity: 1, transform: 'translateY(0) scale(1)' },
            },
          },
        }}
      >
        {/* User identity header */}
        <Box
          sx={{
            px: 2, py: 1.5,
            borderBottom: `1px solid ${COLORS.borderLine}`,
            background: alpha(COLORS.panelBlue, 0.6),
          }}
        >
          <Typography variant="body2" sx={{ fontWeight: 600, color: COLORS.brightText, fontSize: '0.82rem', lineHeight: 1.3 }}>
            {user.name || 'User'}
          </Typography>
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.7rem' }}>
            {user.email}
          </Typography>
        </Box>

        {/* Menu actions */}
        <Box sx={{ py: 0.75 }}>
          <UserMenuItem
            icon={<AccountCircleOutlinedIcon sx={{ fontSize: 17 }} />}
            label="View Profile"
            onClick={handleProfile}
          />
          <UserMenuItem
            icon={<Brightness4RoundedIcon sx={{ fontSize: 17 }} />}
            label="Switch Theme"
            badge="Soon"
            onClick={handleTheme}
          />
        </Box>

        <Divider sx={{ borderColor: COLORS.borderLine, opacity: 0.5, mx: 1.5 }} />

        {/* Logout — danger style */}
        <Box sx={{ py: 0.75 }}>
          <UserMenuItem
            icon={<LogoutRoundedIcon sx={{ fontSize: 17 }} />}
            label="Sign Out"
            onClick={handleLogout}
            danger
          />
        </Box>
      </Popover>
    </Box>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Reusable popover menu item row
// ─────────────────────────────────────────────────────────────────────────────
const UserMenuItem = ({ icon, label, onClick, danger = false, badge }) => (
  <MenuItem
    onClick={onClick}
    sx={{
      px: 2, py: 0.9,
      color: danger ? COLORS.error : COLORS.bodyText,
      fontSize: '0.83rem',
      gap: 1.5,
      transition: 'all 0.12s ease',
      '&:hover': {
        background: danger ? alpha(COLORS.error, 0.08) : alpha(COLORS.amber, 0.06),
        color: danger ? COLORS.error : COLORS.brightText,
      },
    }}
  >
    <ListItemIcon sx={{ minWidth: 0, color: 'inherit' }}>
      {icon}
    </ListItemIcon>
    <ListItemText
      primary={label}
      primaryTypographyProps={{ fontSize: '0.83rem', fontWeight: 400 }}
    />
    {badge && (
      <Box
        sx={{
          px: 0.8, py: 0.15, borderRadius: 1,
          background: alpha(COLORS.teal, 0.12),
          border: `1px solid ${alpha(COLORS.teal, 0.2)}`,
          fontSize: '0.62rem',
          fontFamily: '"DM Mono", monospace',
          color: COLORS.teal,
          letterSpacing: '0.05em',
        }}
      >
        {badge}
      </Box>
    )}
  </MenuItem>
);

// ─────────────────────────────────────────────────────────────────────────────
// Individual Session List Item
// ─────────────────────────────────────────────────────────────────────────────
const SessionItem = ({
  session, isActive, isRenaming, renameValue,
  onRenameChange, onSelect, onStartRename, onSaveRename,
  onCancelRename, onDelete, isRenameLoading,
}) => {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') onSaveRename();
    if (e.key === 'Escape') onCancelRename();
  };

  return (
    <ListItemButton
      onClick={onSelect}
      selected={isActive}
      sx={{
        borderRadius: 2,
        px: 1.5, py: 1,
        minHeight: 56,
        transition: 'all 0.15s ease',
        '&.Mui-selected': {
          background: alpha(COLORS.amber, 0.1),
          '&::before': {
            content: '""',
            position: 'absolute',
            left: 0, top: '20%', bottom: '20%',
            width: 3, borderRadius: '0 3px 3px 0',
            background: COLORS.amber,
          },
        },
        '&:hover': { background: alpha(COLORS.amber, 0.06) },
        '&:hover .session-actions': { opacity: 1 },
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        {isRenaming ? (
          <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
            <TextField
              value={renameValue}
              onChange={(e) => onRenameChange(e.target.value)}
              onKeyDown={handleKeyDown}
              autoFocus
              size="small"
              sx={{
                flex: 1,
                '& .MuiOutlinedInput-root': { fontSize: '0.8rem', py: 0 },
                '& .MuiInputBase-input': { py: 0.6 },
              }}
            />
            <IconButton size="small" onClick={onSaveRename} disabled={isRenameLoading} sx={{ color: COLORS.success }}>
              <CheckRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
            <IconButton size="small" onClick={onCancelRename} sx={{ color: COLORS.error }}>
              <CloseRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>
        ) : (
          <>
            <Typography
              variant="body2" noWrap
              sx={{ fontWeight: isActive ? 500 : 400, color: isActive ? COLORS.brightText : COLORS.bodyText, fontSize: '0.85rem', pr: 5 }}
            >
              {session.title || 'Untitled Chat'}
            </Typography>
            <Typography variant="caption" sx={{ color: COLORS.dimText, display: 'block', fontSize: '0.7rem', mt: 0.2 }}>
              {formatDate(session.updated_at || session.created_at)}
            </Typography>
          </>
        )}
      </Box>

      {/* Hover actions */}
      {!isRenaming && (
        <Box
          className="session-actions"
          sx={{
            position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)',
            display: 'flex', gap: 0.3, opacity: 0, transition: 'opacity 0.15s',
          }}
        >
          <Tooltip title="Rename">
            <IconButton size="small" onClick={onStartRename} sx={{ width: 26, height: 26 }}>
              <EditRoundedIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              size="small" onClick={onDelete}
              sx={{ width: 26, height: 26, '&:hover': { color: COLORS.error, background: alpha(COLORS.error, 0.1) } }}
            >
              <DeleteOutlineRoundedIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </ListItemButton>
  );
};

export default SessionSidebar;