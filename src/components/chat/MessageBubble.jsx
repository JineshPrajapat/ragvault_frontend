import { useState } from 'react';
import { Box, Typography, Chip, Collapse, Button, alpha, Paper } from '@mui/material';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { COLORS } from '../../theme';
import { parseMessageContent, formatFullDate } from '../../utils';

const MessageBubble = ({ message, isOptimistic = false }) => {
  const isUser = message.role === 'user';
  const content = parseMessageContent(message.content);
  const isError = content.type === 'error';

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
          width: 32,
          height: 32,
          borderRadius: isUser ? '50%' : 2,
          background: isError
            ? `linear-gradient(135deg, ${COLORS.errorDim}, ${alpha(COLORS.error, 0.5)})`
            : isUser
              ? `linear-gradient(135deg, ${COLORS.teal}, ${COLORS.tealDim})`
              : `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberDim})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          mt: 0.5,
          boxShadow: isError
            ? `0 2px 10px ${alpha(COLORS.error, 0.3)}`
            : isUser
              ? `0 2px 10px ${alpha(COLORS.teal, 0.35)}`
              : `0 2px 10px ${alpha(COLORS.amber, 0.35)}`,
        }}
      >
        {isError ? (
          <ErrorOutlineRoundedIcon sx={{ fontSize: 17, color: '#fff' }} />
        ) : isUser ? (
          <PersonRoundedIcon sx={{ fontSize: 18, color: '#fff' }} />
        ) : (
          <SmartToyRoundedIcon sx={{ fontSize: 18, color: '#000' }} />
        )}
      </Box>

      {/* Bubble */}
      <Box sx={{ maxWidth: '75%', minWidth: 60 }}>
        <Box
          sx={{
            borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
            px: 2,
            py: 1.5,
            background: isError
              ? alpha(COLORS.error, 0.06)
              : isUser
                ? `linear-gradient(135deg, ${alpha(COLORS.teal, 0.18)}, ${alpha(COLORS.teal, 0.08)})`
                : COLORS.panelBlue,
            border: `1px solid ${
              isError
                ? alpha(COLORS.error, 0.2)
                : isUser
                  ? alpha(COLORS.teal, 0.2)
                  : COLORS.borderLine
            }`,
          }}
        >
          <ContentRenderer content={content} />
        </Box>

        {/* Timestamp
        {message.created_at && (
          <Typography variant="caption" sx={{
            color: COLORS.dimText, fontSize: '0.68rem', mt: 0.4,
            display: 'block', textAlign: isUser ? 'right' : 'left', px: 0.5,
          }}>
            {formatFullDate(message.created_at)}
          </Typography>
        )} */}
      </Box>
    </Box>
  );
};

// ── Content type router ──────────────────────────────────────────────────────
const ContentRenderer = ({ content }) => {
  switch (content.type) {
    case 'text':
      return <MarkDownContent text={content.text} />;
    case 'structured':
      return <StructuredContent content={content} />;
    case 'error':
      return <ErrorContent message={content.message} statusCode={content.statusCode} />;
    default:
      return <TextContent text={content.text || JSON.stringify(content)} />;
  }
};

// ── Plain text ───────────────────────────────────────────────────────────────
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
        px: '4px',
        py: '1px',
        borderRadius: 1,
        fontSize: '0.82em',
      },
    }}
    dangerouslySetInnerHTML={{ __html: formatTextContent(text || '') }}
  />
);

const MarkDownContent = ({ text }) => (
  <Box
    sx={{
      color: COLORS.bodyText,
      lineHeight: 1.7,
      wordBreak: 'break-word',
      // Existing code styling
      '& code': {
        fontFamily: '"DM Mono", monospace',
        background: alpha(COLORS.amber, 0.1),
        color: COLORS.amber,
        px: '4px',
        py: '1px',
        borderRadius: 1,
        fontSize: '0.82em',
      },
      // Table styling (Essential for RAG)
      '& table': {
        width: '100%',
        borderCollapse: 'collapse',
        my: 2,
        border: `1px solid ${alpha(COLORS.bodyText, 0.2)}`,
      },
      '& th, & td': {
        border: `1px solid ${alpha(COLORS.bodyText, 0.2)}`,
        p: 1,
        textAlign: 'left',
      },
      '& th': {
        background: alpha(COLORS.bodyText, 0.05),
      },
    }}
  >
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ node, ...props }) => <Typography variant="body2" {...props} sx={{ mb: 1 }} />,
        h3: ({ node, ...props }) => (
          <Typography variant="subtitle1" {...props} sx={{ fontWeight: 'bold', mt: 2 }} />
        ),
        code: ({ node, inline, ...props }) => <code {...props} />,
      }}
    >
      {text || ''}
    </ReactMarkdown>
  </Box>
);

const formatTextContent = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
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
            endIcon={
              sourcesOpen ? (
                <ExpandLessRoundedIcon sx={{ fontSize: 14 }} />
              ) : (
                <ExpandMoreRoundedIcon sx={{ fontSize: 14 }} />
              )
            }
            onClick={() => setSourcesOpen((p) => !p)}
            sx={{
              color: COLORS.amber,
              fontSize: '0.72rem',
              fontFamily: '"DM Mono", monospace',
              background: alpha(COLORS.amber, 0.06),
              border: `1px solid ${alpha(COLORS.amber, 0.15)}`,
              borderRadius: 1.5,
              px: 1.2,
              py: 0.4,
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
                    p: 1.25,
                    borderRadius: 1.5,
                    background: alpha(COLORS.deepSlate, 0.8),
                    border: `1px solid ${COLORS.borderLine}`,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      color: COLORS.amber,
                      fontFamily: '"DM Mono", monospace',
                      display: 'block',
                      mb: 0.3,
                    }}
                  >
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

// ── Error bubble ─────────────────────────────────────────────────────────────
//
// Renders the DYNAMIC message extracted from the backend error response.
// The message is always passed from useChatSession via extractBackendMessage().
//
// Examples of what `message` will contain:
//   "429 RESOURCE_EXHAUSTED"                         ← quota exceeded
//   "No relevant documents found for this session."  ← RAG miss
//   "Not enough documents found"                     ← FastAPI detail
//   "Request failed (HTTP 500)"                      ← bare HTTP error
//   "TypeError: Failed to fetch"                     ← network error
const ErrorContent = ({ message, statusCode }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
    {/* Header: "Error" chip + optional HTTP status code */}
    {/* <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
      <Chip
        label="Error"
        size="small"
        sx={{
          background: alpha(COLORS.error, 0.12),
          color: COLORS.error,
          border: `1px solid ${alpha(COLORS.error, 0.25)}`,
          borderRadius: 1.5,
          height: 20,
          fontSize: '0.67rem',
          fontFamily: '"DM Mono", monospace',
          fontWeight: 700,
          letterSpacing: '0.06em',
          '& .MuiChip-label': { px: 0.75 },
        }}
      />
      {statusCode && (
        <Typography sx={{
          fontSize: '0.67rem',
          fontFamily: '"DM Mono", monospace',
          color: alpha(COLORS.error, 0.55),
          letterSpacing: '0.04em',
        }}>
          {statusCode}
        </Typography>
      )}
    </Box> */}

    {/* Dynamic message from the backend — full text, wraps naturally */}
    <Typography
      variant="body2"
      sx={{
        color: alpha(COLORS.error, 0.85),
        fontSize: '0.845rem',
        lineHeight: 1.65,
        wordBreak: 'break-word',
        whiteSpace: 'pre-wrap',
      }}
    >
      {message || 'An unexpected error occurred.'}
    </Typography>
  </Box>
);

export default MessageBubble;
