import { Box, Typography, Chip, IconButton, Tooltip, alpha } from '@mui/material';
import Badge from '@mui/material/Badge';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import { COLORS } from '../../theme';
import { useDocuments } from '../../hooks/useDocuments';

const useSessionTitle = (sessionId) =>
  useSelector((state) => {
    const cache = state.api?.queries ?? {};
    const key = Object.keys(cache).find((k) => k.startsWith('getSessions('));
    const list = cache[key]?.data ?? [];
    return list.find((s) => s.cs_id === sessionId) ?? null;
  });

const ChatHeader = ({ docPanelOpen, onToggleDocPanel }) => {
  const { sessionId } = useParams();
  const session = useSessionTitle(sessionId);
  const { docs, indexedDocs, processingDocs } = useDocuments();

  const indexedCount = indexedDocs.length;
  const processingCount = processingDocs.length;
  const totalDocs = docs.length;

  const statusDot =
    indexedCount > 0 ? COLORS.success : processingCount > 0 ? COLORS.amber : COLORS.dimText;

  return (
    <Box
      sx={{
        px: { xs: 2, sm: 3 },
        py: 1.5,
        background: COLORS.vaultNavy,
        borderBottom: `1px solid ${COLORS.borderLine}`,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
      }}
    >
      {/* Status dot */}
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          flexShrink: 0,
          background: statusDot,
          boxShadow: `0 0 8px ${statusDot}`,
          transition: 'background 0.4s ease, box-shadow 0.4s ease',
        }}
      />

      {/* Session title + ID */}
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography
          variant="h6"
          noWrap
          sx={{ fontWeight: 600, fontSize: '0.95rem', color: COLORS.brightText, lineHeight: 1.2 }}
        >
          {session?.title ?? 'Chat Session'}
        </Typography>
        <Typography
          variant="caption"
          sx={{ color: COLORS.dimText, fontFamily: '"DM Mono", monospace', fontSize: '0.65rem' }}
        >
          SESSION · {sessionId?.slice(0, 8).toUpperCase()}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {indexedCount > 0 && (
          <Chip
            size="small"
            icon={
              <CheckCircleRoundedIcon
                sx={{ fontSize: '13px !important', color: `${COLORS.success} !important` }}
              />
            }
            label="RAG READY"
            sx={{
              height: 24,
              background: alpha(COLORS.success, 0.1),
              border: `1px solid ${alpha(COLORS.success, 0.2)}`,
              color: COLORS.success,
              fontFamily: '"DM Mono", monospace',
              fontSize: '0.62rem',
              letterSpacing: '0.06em',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        )}

        {processingCount > 0 && indexedCount === 0 && (
          <Chip
            size="small"
            icon={
              <SyncRoundedIcon
                sx={{
                  fontSize: '13px !important',
                  color: `${COLORS.amber} !important`,
                  animation: 'spin 1.2s linear infinite',
                  '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
                }}
              />
            }
            label="PROCESSING"
            sx={{
              height: 24,
              background: alpha(COLORS.amber, 0.1),
              border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
              color: COLORS.amber,
              fontFamily: '"DM Mono", monospace',
              fontSize: '0.62rem',
              letterSpacing: '0.06em',
              '& .MuiChip-label': { px: 0.75 },
            }}
          />
        )}

        {/* Documents toggle */}
        <Tooltip title={docPanelOpen ? 'Close documents' : 'Manage documents'}>
          <IconButton
            onClick={onToggleDocPanel}
            size="small"
            aria-label="Toggle documents panel"
            sx={{
              borderRadius: 2,
              px: 1.2,
              py: 0.6,
              height: 30,
              gap: 0.6,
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
                  fontSize: '0.6rem',
                  minWidth: 15,
                  height: 15,
                  p: 0,
                  background: COLORS.amber,
                  color: '#000',
                  top: -2,
                  right: -2,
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

export default ChatHeader;
