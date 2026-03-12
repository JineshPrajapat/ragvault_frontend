import { useEffect, useRef, useCallback } from 'react';
import { Box, Button, CircularProgress } from '@mui/material';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import { COLORS } from '../../theme';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import EmptyState from '../common/EmptyState';

const MessageList = ({
  messages,
  isLoading,
  hasMore,
  isInitialized,
  indexedDocCount,
  onLoadMore,
}) => {
  const scrollRef    = useRef(null);
  const isAtBottomRef = useRef(true);
  const prevMsgCount  = useRef(0);
  const prevScrollH   = useRef(0);

  // ── Track whether user is near the bottom ──────────────────────────────
  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    isAtBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  }, []);

  // ── Auto-scroll on new messages ─────────────────────────────────────────
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const msgCount = messages.length;
    if (msgCount > prevMsgCount.current && isAtBottomRef.current) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
    prevMsgCount.current = msgCount;
  }, [messages.length]);

  // ── On first initialisation, jump to bottom immediately ────────────────
  useEffect(() => {
    if (!isInitialized) return;
    const el = scrollRef.current;
    if (el) {
      // rAF ensures the DOM has painted the new messages before we scroll
      requestAnimationFrame(() => {
        el.scrollTo({ top: el.scrollHeight, behavior: 'auto' });
        isAtBottomRef.current = true;
      });
    }
  }, [isInitialized]);

  // ── After loading older messages, restore scroll position ──────────────
  const handleLoadMore = useCallback(() => {
    const el = scrollRef.current;
    if (el) prevScrollH.current = el.scrollHeight;
    onLoadMore();
  }, [onLoadMore]);

  useEffect(() => {
    if (!isLoading && prevScrollH.current > 0) {
      const el = scrollRef.current;
      if (el) {
        requestAnimationFrame(() => {
          el.scrollTop = el.scrollHeight - prevScrollH.current;
          prevScrollH.current = 0;
        });
      }
    }
  }, [isLoading]);

  return (
    <Box
      ref={scrollRef}
      onScroll={handleScroll}
      sx={{
        flex: 1,
        overflowY: 'auto',
        px: { xs: 2, sm: 3, md: 5 },
        py: 3,
        display: 'flex',
        flexDirection: 'column',
        gap: 2.5,
        background: COLORS.inkBlack,
        // Custom scrollbar
        '&::-webkit-scrollbar': { width: 5 },
        '&::-webkit-scrollbar-track': { background: 'transparent' },
        '&::-webkit-scrollbar-thumb': {
          background: COLORS.borderLine,
          borderRadius: 4,
          '&:hover': { background: COLORS.dimText },
        },
      }}
    >
      {/* Load-more button at top */}
      {hasMore && !isLoading && messages.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1, flexShrink: 0 }}>
          <Button
            size="small"
            variant="outlined"
            onClick={handleLoadMore}
            sx={{ borderRadius: 3, fontSize: '0.75rem', py: 0.5, px: 2 }}
          >
            Load older messages
          </Button>
        </Box>
      )}

      {/* History loading spinner (prepend) */}
      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 1, flexShrink: 0 }}>
          <CircularProgress size={20} sx={{ color: COLORS.amber }} />
        </Box>
      )}

      {/* Empty state — after init, no messages */}
      {isInitialized && messages.length === 0 && !isLoading && (
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <EmptyState
            icon={ChatBubbleOutlineRoundedIcon}
            title="Start the conversation"
            description={
              indexedDocCount > 0
                ? `${indexedDocCount} document${indexedDocCount !== 1 ? 's' : ''} ready. Ask anything about your knowledge base.`
                : 'Your session is ready. Ask a question to begin.'
            }
            compact
          />
        </Box>
      )}

      {/* Message bubbles */}
      {messages?.map((msg, idx) =>
        msg.isTyping ? (
          <TypingIndicator key={msg.tempId ?? `typing_${idx}`} />
        ) : (
          <MessageBubble
            key={msg.id ?? msg.tempId ?? idx}
            message={msg}
            isOptimistic={!!msg.tempId && !msg.isTyping}
          />
        )
      )}
    </Box>
  );
};

export default MessageList;