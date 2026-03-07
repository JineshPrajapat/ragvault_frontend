// components/chat/ChatInput.jsx — Message input with send button
import { useState, useRef, useCallback } from 'react';
import {
  Box, TextField, IconButton, Tooltip, Typography,
  LinearProgress, alpha, keyframes,
} from '@mui/material';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import StopRoundedIcon from '@mui/icons-material/StopRounded';
import { COLORS } from '../../theme';

const glowPulse = keyframes`
  0%, 100% { box-shadow: 0 0 0 0 ${alpha(COLORS.amber, 0.3)}; }
  50% { box-shadow: 0 0 0 6px ${alpha(COLORS.amber, 0)}; }
`;

const ChatInput = ({ onSend, isSending, disabled }) => {
  const [value, setValue] = useState('');
  const textRef = useRef(null);

  const canSend = value.trim().length > 0 && !isSending && !disabled;

  const handleSend = useCallback(() => {
    const q = value.trim();
    if (!q || isSending) return;
    onSend(q);
    setValue('');
    textRef.current?.focus();
  }, [value, isSending, onSend]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Box
      sx={{
        px: { xs: 1.5, sm: 3 },
        py: 2,
        background: COLORS.vaultNavy,
        borderTop: `1px solid ${COLORS.borderLine}`,
        flexShrink: 0,
      }}
    >
      {isSending && (
        <LinearProgress
          sx={{ mb: 1.5, borderRadius: 4, height: 2 }}
        />
      )}

      <Box
        sx={{
          display: 'flex',
          gap: 1.5,
          alignItems: 'flex-end',
          maxWidth: 860,
          mx: 'auto',
        }}
      >
        <TextField
          inputRef={textRef}
          fullWidth
          multiline
          maxRows={6}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'Select or create a session to start chatting…' : 'Ask a question about your documents…'}
          disabled={disabled || isSending}
          variant="outlined"
          size="small"
          inputProps={{ 'aria-label': 'Chat message input' }}
          sx={{
            '& .MuiOutlinedInput-root': {
              background: COLORS.panelBlue,
              borderRadius: 3,
              fontSize: '0.9rem',
              lineHeight: 1.6,
              transition: 'all 0.2s ease',
              '& fieldset': { borderColor: COLORS.borderLine },
              '&:hover fieldset': { borderColor: COLORS.dimText },
              '&.Mui-focused fieldset': {
                borderColor: COLORS.amber,
                boxShadow: `0 0 0 3px ${alpha(COLORS.amber, 0.1)}`,
              },
              '& textarea': { py: 1.2, px: 0.5 },
            },
          }}
        />

        <Tooltip title={isSending ? 'Waiting for response…' : 'Send (Enter)'} placement="top">
          <Box>
            <IconButton
              onClick={handleSend}
              disabled={!canSend}
              aria-label="Send message"
              sx={{
                width: 44, height: 44,
                background: canSend
                  ? `linear-gradient(135deg, ${COLORS.amber}, ${COLORS.amberGlow})`
                  : COLORS.borderLine,
                color: canSend ? '#000' : COLORS.dimText,
                borderRadius: 2.5,
                flexShrink: 0,
                transition: 'all 0.2s ease',
                animation: canSend ? `${glowPulse} 2s ease infinite` : 'none',
                '&:hover': {
                  background: canSend
                    ? `linear-gradient(135deg, ${COLORS.amberGlow}, ${COLORS.amber})`
                    : COLORS.borderLine,
                  transform: canSend ? 'scale(1.05)' : 'none',
                },
                '&.Mui-disabled': {
                  background: COLORS.borderLine,
                  color: COLORS.dimText,
                },
              }}
            >
              {isSending
                ? <StopRoundedIcon sx={{ fontSize: 20 }} />
                : <SendRoundedIcon sx={{ fontSize: 18 }} />
              }
            </IconButton>
          </Box>
        </Tooltip>
      </Box>

      {/* Hint */}
      <Typography variant="caption" sx={{ display: 'block', textAlign: 'center', color: COLORS.dimText, mt: 1, fontSize: '0.68rem' }}>
        Press Enter to send · Shift+Enter for new line · Answers are grounded in session documents
      </Typography>
    </Box>
  );
};

export default ChatInput;