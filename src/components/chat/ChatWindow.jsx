
// components/chat/ChatWindow.jsx — Main chat panel with document-awareness
//
// Document-gating logic:
//   • On mount, fetch documents for the session.
//   • If NO indexed documents exist → show "Upload documents first" gate screen.
//   • If documents exist (any indexed) → show normal chat interface.
//   • If all docs are processing/uploaded → show processing banner, disable chat.
//   • Input is only enabled when at least one document is indexed.
//
// Layout:
//   ┌──────────────────────────────┬─────────────────┐
//   │         ChatHeader           │                 │
//   ├──────────────────────────────│  DocumentPanel  │
//   │         Messages             │  (slide-in)     │
//   ├──────────────────────────────│                 │
//   │         ChatInput            │                 │
//   └──────────────────────────────┴─────────────────┘

import { useEffect, useCallback, useRef, useState } from 'react';
import {
  Box, Typography, CircularProgress, Button, alpha, Chip, Tooltip, IconButton,
} from '@mui/material';
import Badge from '@mui/material/Badge';
import { useDispatch, useSelector } from 'react-redux';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';

import { COLORS } from '../../theme';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import TypingDots from '../common/LoadingSpinner';
import EmptyState from '../common/EmptyState';
import DocumentPanel from '../documents/DocumentPanel';
import UploadZone from '../documents/UploadZone';

import {
  initSession, appendMessage, removeTempMessage,
  setSessionSending, setSessionError, prependMessages, setSessionLoading,
  selectMessages, selectIsSending, selectSessionError, selectHasMore, selectIsLoadingHistory,
} from '../../features/chat/chatSlice';
import { useAskQuestionMutation, useGetMessagesQuery } from '../../features/chat/chatApi';
import { useGetDocumentsQuery } from '../../features/documents/documentsApi';
import { useNotify, useAutoScroll } from '../../hooks';
import { genTempId } from '../../utils';

const LIMIT = 20;

const ChatWindow = ({ sessionId }) => {
  const dispatch = useDispatch();
  const notify = useNotify();

  const messages = useSelector(selectMessages(sessionId));
  const isSending = useSelector(selectIsSending(sessionId));
  const hasMore = useSelector(selectHasMore(sessionId));
  const isLoadingHistory = useSelector(selectIsLoadingHistory(sessionId));

  const [askQuestion] = useAskQuestionMutation();
  const [offset, setOffset] = useState(0);
  const [docPanelOpen, setDocPanelOpen] = useState(false);

  // ── Fetch documents for this session ───────────────────────────────────
  const { data: docs = [], isLoading: docsLoading } = useGetDocumentsQuery(sessionId, {
    skip: !sessionId,
  });

  // Derived document states
  const indexedDocs = docs.filter((d) => d.processing_status === 'indexed');
  const processingDocs = docs.filter(
    (d) => d.processing_status === 'processing' || d.processing_status === 'uploaded'
  );
  const hasIndexed = indexedDocs.length > 0;
  const hasAnyDocs = docs.length > 0;
  const isDocReady = hasIndexed;

  // ── Polling: refetch every 4s while any doc is not settled ─────────────
  const { refetch: refetchDocs } = useGetDocumentsQuery(sessionId, {
    skip: !sessionId || !docs.some(
      (d) => d.processing_status === 'uploaded' || d.processing_status === 'processing'
    ),
    pollingInterval: 4000,
  });

  // ── Auto-scroll ─────────────────────────────────────────────────────────
  const { ref: scrollRef, checkAtBottom, scrollToBottom } = useAutoScroll([messages.length]);
  const offsetRef = useRef(0);

  const { data, isFetching, isSuccess } = useGetMessagesQuery(
    { sessionId, offset, limit: LIMIT },
    { skip: !sessionId }
  );

  // Handle incoming data
  useEffect(() => {
    if (!data || !sessionId) return;

    const msgs = data.messages || [];

    if (offset === 0) {
      dispatch(initSession({ sessionId }));
    }

    dispatch(
      prependMessages({
        sessionId,
        messages: msgs,
        hasMore: msgs.length === LIMIT,
      })
    );

    if (offset === 0) {
      setTimeout(() => scrollToBottom('auto'), 50);
    }
  }, [data, offset, sessionId, dispatch, scrollToBottom]);

  // Reset offset when session changes
  useEffect(() => {
    if (!sessionId) return;
    setOffset(0);
  }, [sessionId]);

  // Load older messages
  const loadOlderMessages = useCallback(() => {
    if (!hasMore || isFetching || !sessionId) return;
    setOffset((prev) => prev + LIMIT);
  }, [hasMore, isFetching, sessionId]);

  // ── Send message ─────────────────────────────────────────────────────────
  const handleSend = useCallback(async (question) => {
    if (!sessionId || !question.trim() || !isDocReady) return;

    const tempId = genTempId();
    dispatch(appendMessage({
      sessionId,
      message: { tempId, role: 'user', content: { type: 'text', text: question }, created_at: new Date().toISOString() },
    }));
    dispatch(appendMessage({
      sessionId,
      message: { tempId: `${tempId}_reply`, role: 'assistant', content: { type: 'typing' }, created_at: null, isTyping: true },
    }));
    dispatch(setSessionSending({ sessionId, value: true }));
    dispatch(setSessionError({ sessionId, error: null }));
    scrollToBottom();

    try {
      const result = await askQuestion({ sessionId, question, top_k: 10 }).unwrap();
      dispatch(removeTempMessage({ sessionId, tempId: `${tempId}_reply` }));
      dispatch(appendMessage({
        sessionId,
        message: { role: 'assistant', content: result?.content || result, created_at: new Date().toISOString() },
      }));
    } catch (error) {
      dispatch(removeTempMessage({ sessionId, tempId: `${tempId}_reply` }));
      dispatch(appendMessage({
        sessionId,
        message: { role: 'assistant', content: { type: 'error', message: 'No relevant documents found for this session.' }, created_at: new Date().toISOString() },
      }));
      const msg = error?.data?.detail;
      if (msg && !msg.toLowerCase().includes('document')) {
        notify({ message: 'Failed to get a response. Please try again.', severity: 'error' });
      }
    } finally {
      dispatch(setSessionSending({ sessionId, value: false }));
    }
  }, [sessionId, dispatch, askQuestion, scrollToBottom, notify, isDocReady]);

  if (!sessionId) return null;

  return (
    <Box sx={{ flex: 1, display: 'flex', height: '100vh', overflow: 'hidden' }}>

      {/* ── Left: Chat column ──────────────────────────────────────────── */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        {/* Header with Docs toggle */}
        <ChatHeader
          sessionId={sessionId}
          docs={docs}
          docPanelOpen={docPanelOpen}
          onToggleDocPanel={() => setDocPanelOpen((p) => !p)}
        />

        {/* Loading */}
        {docsLoading && (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: COLORS.inkBlack }}>
            <CircularProgress size={28} sx={{ color: COLORS.amber }} />
          </Box>
        )}

        {/* Gate: no documents uploaded yet */}
        {!docsLoading && !hasAnyDocs && (
          <NoDocumentsGate sessionId={sessionId} />
        )}

        {/* Banner: docs exist but none indexed yet */}
        {!docsLoading && hasAnyDocs && !hasIndexed && (
          <ProcessingBanner
            count={processingDocs.length}
            onViewDocs={() => setDocPanelOpen(true)}
          />
        )}

        {/* Chat: at least one indexed doc */}
        {!docsLoading && hasIndexed && (
          <>
            <Box
              ref={scrollRef}
              onScroll={checkAtBottom}
              sx={{
                flex: 1, overflowY: 'auto',
                px: { xs: 2, sm: 3, md: 5 }, py: 3,
                display: 'flex', flexDirection: 'column', gap: 2.5,
                background: COLORS.inkBlack,
              }}
            >
              {hasMore && !isLoadingHistory && messages.length > 0 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
                  <Button size="small" variant="outlined" onClick={loadOlderMessages}
                    sx={{ borderRadius: 3, fontSize: '0.75rem' }}>
                    Load older messages
                  </Button>
                </Box>
              )}
              {isLoadingHistory && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
                  <CircularProgress size={20} sx={{ color: COLORS.amber }} />
                </Box>
              )}
              {messages.length === 0 && !isLoadingHistory && (
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <EmptyState
                    icon={ChatBubbleOutlineRoundedIcon}
                    title="Start the conversation"
                    description={`${indexedDocs.length} document${indexedDocs.length !== 1 ? 's' : ''} ready. Ask anything about your knowledge base.`}
                    compact
                  />
                </Box>
              )}
              {messages.map((msg, idx) => (
                msg.isTyping
                  ? <TypingIndicator key={msg.tempId || idx} />
                  : <MessageBubble key={msg.id || msg.tempId || idx} message={msg} isOptimistic={!!msg.tempId} />
              ))}
            </Box>

            <ChatInput
              onSend={handleSend}
              isSending={isSending}
              disabled={!isDocReady}
            />
          </>
        )}
      </Box>

      {/* ── Right: Document panel ─────────────────────────────────────── */}
      {docPanelOpen && (
        <DocumentPanel sessionId={sessionId} onClose={() => setDocPanelOpen(false)} />
      )}
    </Box>
  );
};

// ── Chat Header ──────────────────────────────────────────────────────────────
const ChatHeader = ({ sessionId, docs, docPanelOpen, onToggleDocPanel }) => {
  const sessions = useSelector((s) => {
    const user = s.auth.user;
    if (!user) return [];
    return s.api?.queries?.[`getSessions("${user.id}")`]?.data || [];
  });
  const session = sessions.find((s) => s.cs_id === sessionId);

  const indexedCount = docs.filter((d) => d.processing_status === 'indexed').length;
  const processingCount = docs.filter(
    (d) => d.processing_status === 'processing' || d.processing_status === 'uploaded'
  ).length;
  const totalDocs = docs.length;
  const statusDot = indexedCount > 0 ? COLORS.success : processingCount > 0 ? COLORS.amber : COLORS.dimText;

  return (
    <Box
      sx={{
        px: { xs: 2, sm: 3 }, py: 1.5,
        background: COLORS.vaultNavy,
        borderBottom: `1px solid ${COLORS.borderLine}`,
        flexShrink: 0,
        display: 'flex', alignItems: 'center', gap: 2,
      }}
    >
      <Box sx={{
        width: 8, height: 8, borderRadius: '50%',
        background: statusDot, boxShadow: `0 0 8px ${statusDot}`, flexShrink: 0,
      }} />

      <Box sx={{ minWidth: 0 }}>
        <Typography variant="h6" noWrap
          sx={{ fontWeight: 600, fontSize: '0.95rem', color: COLORS.brightText, lineHeight: 1.2 }}>
          {session?.title || 'Chat Session'}
        </Typography>
        <Typography variant="caption"
          sx={{ color: COLORS.dimText, fontFamily: '"DM Mono", monospace', fontSize: '0.65rem' }}>
          SESSION · {sessionId?.slice(0, 8)?.toUpperCase()}
        </Typography>
      </Box>

      <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
        {indexedCount > 0 && (
          <Chip size="small"
            icon={<CheckCircleRoundedIcon sx={{ fontSize: '13px !important', color: `${COLORS.success} !important` }} />}
            label="RAG READY"
            sx={{
              height: 24,
              background: alpha(COLORS.success, 0.1),
              border: `1px solid ${alpha(COLORS.success, 0.2)}`,
              color: COLORS.success,
              fontFamily: '"DM Mono", monospace', fontSize: '0.62rem', letterSpacing: '0.06em',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        )}
        {processingCount > 0 && indexedCount === 0 && (
          <Chip size="small"
            icon={<SyncRoundedIcon sx={{
              fontSize: '13px !important', color: `${COLORS.amber} !important`,
              animation: 'spin 1.2s linear infinite',
              '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
            }} />}
            label="PROCESSING"
            sx={{
              height: 24,
              background: alpha(COLORS.amber, 0.1),
              border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
              color: COLORS.amber,
              fontFamily: '"DM Mono", monospace', fontSize: '0.62rem', letterSpacing: '0.06em',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        )}

        {/* Docs toggle button with badge */}
        <Tooltip title={docPanelOpen ? 'Close documents' : 'Manage documents'}>
          <IconButton
            onClick={onToggleDocPanel}
            size="small"
            sx={{
              borderRadius: 2, px: 1.2, py: 0.6, height: 30, gap: 0.6,
              background: docPanelOpen ? alpha(COLORS.amber, 0.12) : 'transparent',
              border: `1px solid ${docPanelOpen ? alpha(COLORS.amber, 0.3) : COLORS.borderLine}`,
              color: docPanelOpen ? COLORS.amber : COLORS.mutedText,
              transition: 'all 0.15s ease',
              '&:hover': {
                background: alpha(COLORS.amber, 0.1),
                border: `1px solid ${alpha(COLORS.amber, 0.25)}`,
                color: COLORS.amber,
              },
            }}
          >
            <Badge
              badgeContent={totalDocs}
              max={99}
              sx={{
                '& .MuiBadge-badge': {
                  fontSize: '0.6rem', minWidth: 15, height: 15, p: 0,
                  background: COLORS.amber, color: '#000', top: -2, right: -2,
                },
              }}
            >
              <FolderRoundedIcon sx={{ fontSize: 16 }} />
            </Badge>
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 500, lineHeight: 1 }}>
              Docs
            </Typography>
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

// ── Gate: no documents at all ────────────────────────────────────────────────
const NoDocumentsGate = ({ sessionId }) => (
  <Box
    sx={{
      flex: 1, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: COLORS.inkBlack, px: 3, py: 6,
    }}
  >
    <Box
      sx={{
        width: 72, height: 72, borderRadius: 4, mb: 3,
        background: `linear-gradient(135deg, ${alpha(COLORS.amber, 0.15)}, ${alpha(COLORS.amber, 0.05)})`,
        border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 8px 32px ${alpha(COLORS.amber, 0.1)}`,
      }}
    >
      <CloudUploadRoundedIcon sx={{ fontSize: 34, color: COLORS.amber }} />
    </Box>

    <Typography variant="h5" sx={{ fontWeight: 700, color: COLORS.brightText, mb: 1, textAlign: 'center' }}>
      Upload documents to begin
    </Typography>
    <Typography variant="body2"
      sx={{ color: COLORS.mutedText, textAlign: 'center', maxWidth: 380, mb: 3.5, lineHeight: 1.7 }}>
      This session has no documents yet. Upload one or more PDFs — once indexed, you can ask questions grounded in their content.
    </Typography>

    <Box sx={{ width: '100%', maxWidth: 460 }}>
      <UploadZone sessionId={sessionId} />
    </Box>

    <Box sx={{ display: 'flex', gap: 2.5, mt: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
      {[
        { color: COLORS.amber, label: 'Queued — waiting to process' },
        { color: COLORS.teal, label: 'Processing — generating embeddings' },
        { color: COLORS.success, label: 'Ready — available for Q&A' },
        { color: COLORS.error, label: 'Failed — re-upload required' },
      ].map(({ color, label }) => (
        <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
          <Box sx={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.7rem' }}>{label}</Typography>
        </Box>
      ))}
    </Box>
  </Box>
);

// ── Banner: docs exist but processing ───────────────────────────────────────
const ProcessingBanner = ({ count, onViewDocs }) => (
  <Box
    sx={{
      flex: 1, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: COLORS.inkBlack, px: 3,
    }}
  >
    <Box
      sx={{
        width: 72, height: 72, borderRadius: '50%', mb: 3,
        background: `radial-gradient(circle, ${alpha(COLORS.teal, 0.3)}, ${alpha(COLORS.teal, 0.05)})`,
        border: `2px solid ${alpha(COLORS.teal, 0.4)}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: 'processPulse 2s ease-in-out infinite',
        '@keyframes processPulse': {
          '0%,100%': { boxShadow: `0 0 0 0 ${alpha(COLORS.teal, 0.3)}` },
          '50%': { boxShadow: `0 0 0 16px ${alpha(COLORS.teal, 0)}` },
        },
      }}
    >
      <SyncRoundedIcon sx={{
        fontSize: 32, color: COLORS.teal,
        animation: 'spin 1.5s linear infinite',
        '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
      }} />
    </Box>

    <Typography variant="h6" sx={{ fontWeight: 600, color: COLORS.brightText, mb: 1, textAlign: 'center' }}>
      Indexing {count} document{count !== 1 ? 's' : ''}…
    </Typography>
    <Typography variant="body2"
      sx={{ color: COLORS.mutedText, textAlign: 'center', maxWidth: 360, mb: 2.5, lineHeight: 1.7 }}>
      Your documents are being processed and vectorised. This usually takes under a minute.
      Chat will unlock automatically once ready.
    </Typography>

    <Button variant="outlined" size="small" onClick={onViewDocs}
      startIcon={<FolderRoundedIcon sx={{ fontSize: 15 }} />}
      sx={{ borderRadius: 2.5, fontSize: '0.8rem' }}>
      View Processing Status
    </Button>
  </Box>
);

// ── Typing indicator ─────────────────────────────────────────────────────────
const TypingIndicator = () => (
  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
    <Box sx={{
      width: 32, height: 32, borderRadius: 2, flexShrink: 0,
      background: `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberDim})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.5,
    }}>
      <SmartToyRoundedIcon sx={{ fontSize: 18, color: '#000' }} />
    </Box>
    <Box sx={{
      px: 2.5, py: 1.75, background: COLORS.panelBlue,
      border: `1px solid ${COLORS.borderLine}`,
      borderRadius: '4px 16px 16px 16px', display: 'flex', alignItems: 'center',
    }}>
      <TypingDots />
    </Box>
  </Box>
);

export default ChatWindow;