// components/chat/MessageBubble.jsx — Renders a chat message with type-aware content
import { useState } from 'react';
import {
  Box, Typography, Chip, Collapse, Button, alpha, Paper,
} from '@mui/material';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import { COLORS } from '../../theme';
import { parseMessageContent, formatFullDate } from '../../utils';

// ── Root component — dispatches to correct renderer ──────────────────────────
const MessageBubble = ({ message, isOptimistic = false }) => {
  const isUser = message.role === 'user';
  const content = parseMessageContent(message.content);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        gap: 1.5,
        opacity: isOptimistic ? 0.7 : 1,
        transition: 'opacity 0.3s ease',
        alignItems: 'flex-start',
        px: { xs: 1, sm: 0 },
        animation: 'fadeSlideIn 0.25s ease forwards',
        '@keyframes fadeSlideIn': {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
      }}
    >
      {/* Avatar */}
      <Box
        sx={{
          width: 32, height: 32,
          borderRadius: isUser ? '50%' : 2,
          background: isUser
            ? `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`
            : `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberDim})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          mt: 0.5,
          boxShadow: isUser
            ? `0 2px 10px ${alpha(COLORS.teal, 0.35)}`
            : `0 2px 10px ${alpha(COLORS.amber, 0.35)}`,
        }}
      >
        {isUser
          ? <PersonRoundedIcon sx={{ fontSize: 18, color: '#fff' }} />
          : <SmartToyRoundedIcon sx={{ fontSize: 18, color: '#000' }} />
        }
      </Box>

      {/* Bubble */}
      <Box sx={{ maxWidth: '75%', minWidth: 60 }}>
        <Box
          sx={{
            borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
            px: 2, py: 1.5,
            background: isUser
              ? `linear-gradient(135deg, ${alpha(COLORS.teal, 0.18)}, ${alpha(COLORS.teal, 0.08)})`
              : COLORS.panelBlue,
            border: `1px solid ${isUser ? alpha(COLORS.teal, 0.2) : COLORS.borderLine}`,
            position: 'relative',
          }}
        >
          <ContentRenderer content={content} />
        </Box>

        {/* Timestamp */}
        {message.created_at && (
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.68rem', mt: 0.4, display: 'block', textAlign: isUser ? 'right' : 'left', px: 0.5 }}>
            {formatFullDate(message.created_at)}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

// ── Content type renderer — extensible for future content types ───────────────
const ContentRenderer = ({ content }) => {
  switch (content.type) {
    case 'text':
      return <TextContent text={content.text} />;
    case 'structured':
      return <StructuredContent content={content} />;
    case 'error':
      return <ErrorContent message={content.message} />;
    default:
      return <TextContent text={content.text || JSON.stringify(content)} />;
  }
};

// ── Plain text — supports basic markdown-like rendering ──────────────────────
const TextContent = ({ text }) => (
  <Typography
    variant="body2"
    sx={{
      color: COLORS.bodyText,
      lineHeight: 1.7,
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-word',
      '& code': {
        fontFamily: '"DM Mono", monospace',
        background: alpha(COLORS.amber, 0.1),
        color: COLORS.amber,
        px: '4px', py: '1px',
        borderRadius: 1,
        fontSize: '0.82em',
      },
    }}
    dangerouslySetInnerHTML={{
      __html: formatTextContent(text || ''),
    }}
  />
);

// Simple text formatter for bold, code, and line breaks
const formatTextContent = (text) =>
  text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br/>');

// ── Structured answer with collapsible sources ───────────────────────────────
const StructuredContent = ({ content }) => {
  const [sourcesOpen, setSourcesOpen] = useState(false);

  return (
    <Box>
      <TextContent text={content.answer || content.text || ''} />
      {content.sources?.length > 0 && (
        <Box sx={{ mt: 1.5 }}>
          <Button
            size="small"
            startIcon={<ArticleOutlinedIcon sx={{ fontSize: 14 }} />}
            endIcon={sourcesOpen ? <ExpandLessRoundedIcon sx={{ fontSize: 14 }} /> : <ExpandMoreRoundedIcon sx={{ fontSize: 14 }} />}
            onClick={() => setSourcesOpen((p) => !p)}
            sx={{
              color: COLORS.amber, fontSize: '0.72rem', fontFamily: '"DM Mono", monospace',
              background: alpha(COLORS.amber, 0.06),
              border: `1px solid ${alpha(COLORS.amber, 0.15)}`,
              borderRadius: 1.5, px: 1.2, py: 0.4,
              '&:hover': { background: alpha(COLORS.amber, 0.12) },
            }}
          >
            {content.sources.length} Source{content.sources.length > 1 ? 's' : ''}
          </Button>

          <Collapse in={sourcesOpen}>
            <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {content.sources.map((src, i) => (
                <Paper
                  key={i}
                  sx={{
                    p: 1.25, borderRadius: 1.5,
                    background: alpha(COLORS.deepSlate, 0.8),
                    border: `1px solid ${COLORS.borderLine}`,
                  }}
                >
                  <Typography variant="caption" sx={{ color: COLORS.amber, fontFamily: '"DM Mono", monospace', display: 'block', mb: 0.3 }}>
                    [{i + 1}] {src.filename || src.source || `Source ${i + 1}`}
                    {src.page && ` · Page ${src.page}`}
                  </Typography>
                  {src.chunk && (
                    <Typography variant="caption" sx={{ color: COLORS.mutedText, lineHeight: 1.5 }}>
                      {src.chunk}
                    </Typography>
                  )}
                </Paper>
              ))}
            </Box>
          </Collapse>
        </Box>
      )}
    </Box>
  );
};

// ── Error message bubble ─────────────────────────────────────────────────────
const ErrorContent = ({ message }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
    <Chip
      label="No relevant documents found for this session."
      size="small"
      sx={{
        background: alpha(COLORS.error, 0.1),
        color: COLORS.error,
        border: `1px solid ${alpha(COLORS.error, 0.2)}`,
        borderRadius: 1.5, fontSize: '0.78rem', fontFamily: '"DM Mono", monospace',
        height: 'auto', '& .MuiChip-label': { whiteSpace: 'normal', py: 0.6 },
      }}
    />
  </Box>
);

export default MessageBubble;