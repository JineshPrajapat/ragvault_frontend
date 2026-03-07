// components/documents/DocumentList.jsx — Session document list with status + polling
//
// Status-aware behavior:
//   indexed    → "Open" button active, used in chat
//   processing → auto-polls every 4s, shows progress
//   uploaded   → waiting badge, no action needed
//   failed     → shows error hint, suggests re-upload
//
// Polling: if any doc is not yet indexed/failed, we refetch every 4s
// until all docs settle. Uses RTK Query's pollingInterval.

import { useMemo } from 'react';
import {
  Box, Typography, IconButton, Tooltip, Divider,
  alpha, Skeleton,
} from '@mui/material';
import FolderOpenRoundedIcon from '@mui/icons-material/FolderOpenRounded';
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { useDispatch } from 'react-redux';

import { COLORS } from '../../theme';
import DocumentStatusBadge from './DocumentStatusBadge';
import { useGetDocumentsQuery } from '../../features/documents/documentsApi';
import { openDocViewer } from '../../features/documents/documentsSlice';
import { formatDate } from '../../utils';

// Poll every 4 seconds when any doc is still processing/uploaded
const POLL_INTERVAL_MS = 4000;

// Format bytes to human readable
const fmtSize = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const DocumentList = ({ sessionId }) => {
  const dispatch = useDispatch();

  // Determine if we need to poll (any doc still processing or uploaded)
  // We start with a basic fetch then check result
  const { data: docs = [], isLoading, isFetching, refetch } = useGetDocumentsQuery(sessionId, {
    skip: !sessionId,
    // Polling is controlled dynamically below
    pollingInterval: 0, // overridden via skip logic
  });

  // Check if any docs need polling
  const needsPolling = useMemo(
    () => docs.some((d) => d.processing_status === 'uploaded' || d.processing_status === 'processing'),
    [docs]
  );

  // Re-render with polling when needed
  const { data: docsPolled = [] } = useGetDocumentsQuery(sessionId, {
    skip: !sessionId || !needsPolling,
    pollingInterval: needsPolling ? POLL_INTERVAL_MS : 0,
  });

  // Use whichever list is fresher
  const displayDocs = docsPolled.length ? docsPolled : docs;

  const handleOpen = (doc) => {
    dispatch(openDocViewer({
      cd_id: doc.cd_id,
      file_name: doc.file_name,
      file_path: doc.file_path,
      sessionId,
    }));
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {Array(3).fill(0).map((_, i) => (
          <Skeleton key={i} variant="rounded" height={64} sx={{ bgcolor: COLORS.borderLine, borderRadius: 2 }} />
        ))}
      </Box>
    );
  }

  if (!displayDocs.length) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <FolderOpenRoundedIcon sx={{ color: COLORS.dimText, fontSize: 36, mb: 1 }} />
        <Typography variant="body2" sx={{ color: COLORS.dimText, fontSize: '0.82rem' }}>
          No documents yet. Upload a PDF to begin.
        </Typography>
      </Box>
    );
  }

  // Counts by status
  const counts = displayDocs.reduce((acc, d) => {
    acc[d.processing_status] = (acc[d.processing_status] || 0) + 1;
    return acc;
  }, {});
  const indexedCount = counts.indexed || 0;

  return (
    <Box>
      {/* Summary row */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontFamily: '"DM Mono", monospace', fontSize: '0.68rem' }}>
            {displayDocs.length} FILE{displayDocs.length !== 1 ? 'S' : ''} · {indexedCount} READY
          </Typography>
          {needsPolling && (
            <Box
              sx={{
                display: 'flex', alignItems: 'center', gap: 0.4,
                px: 1, py: 0.25, borderRadius: 1.5,
                background: alpha(COLORS.teal, 0.1),
                border: `1px solid ${alpha(COLORS.teal, 0.2)}`,
              }}
            >
              <Box
                sx={{
                  width: 5, height: 5, borderRadius: '50%',
                  background: COLORS.teal,
                  animation: 'livePulse 1.2s ease-in-out infinite',
                  '@keyframes livePulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
                }}
              />
              <Typography sx={{ fontSize: '0.62rem', fontFamily: '"DM Mono", monospace', color: COLORS.teal }}>
                LIVE
              </Typography>
            </Box>
          )}
        </Box>
        <Tooltip title="Refresh documents">
          <IconButton size="small" onClick={refetch} disabled={isFetching} sx={{ width: 26, height: 26 }}>
            <RefreshRoundedIcon sx={{ fontSize: 15, animation: isFetching ? 'spin 1s linear infinite' : 'none', '@keyframes spin': { to: { transform: 'rotate(360deg)' } } }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Document rows */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {displayDocs.map((doc) => (
          <DocumentRow key={doc.cd_id} doc={doc} onOpen={() => handleOpen(doc)} />
        ))}
      </Box>
    </Box>
  );
};

// ── Single document row ───────────────────────────────────────────────────────
const DocumentRow = ({ doc, onOpen }) => {
  const isReady  = doc.processing_status === 'indexed';
  const isFailed = doc.processing_status === 'failed';

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.25,
        px: 1.5, py: 1.25,
        borderRadius: 2,
        background: alpha(COLORS.panelBlue, 0.5),
        border: `1px solid ${
          isFailed ? alpha(COLORS.error, 0.2) :
          isReady  ? alpha(COLORS.success, 0.1) :
          COLORS.borderLine
        }`,
        transition: 'all 0.15s ease',
        '&:hover': {
          background: alpha(COLORS.panelBlue, 0.8),
          border: `1px solid ${isFailed ? alpha(COLORS.error, 0.3) : alpha(COLORS.amber, 0.2)}`,
        },
      }}
    >
      {/* File icon */}
      <Box
        sx={{
          width: 32, height: 32, borderRadius: 1.5, flexShrink: 0,
          background: alpha(isFailed ? COLORS.error : COLORS.amber, 0.1),
          border: `1px solid ${alpha(isFailed ? COLORS.error : COLORS.amber, 0.2)}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', mt: 0.25,
        }}
      >
        <ArticleRoundedIcon sx={{ fontSize: 16, color: isFailed ? COLORS.error : COLORS.amber }} />
      </Box>

      {/* Info */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Tooltip title={doc.file_name} placement="top-start">
          <Typography
            variant="body2"
            noWrap
            sx={{
              fontWeight: 500,
              color: isFailed ? COLORS.error : COLORS.brightText,
              fontSize: '0.82rem',
              lineHeight: 1.3,
              cursor: 'default',
            }}
          >
            {doc.file_name}
          </Typography>
        </Tooltip>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.4, flexWrap: 'wrap' }}>
          <DocumentStatusBadge status={doc.processing_status} compact />
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.67rem' }}>
            {fmtSize(doc.file_size)}
          </Typography>
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.67rem' }}>
            {formatDate(doc.created_at)}
          </Typography>
        </Box>

        {/* Failed hint */}
        {isFailed && doc.error_message && (
          <Typography variant="caption" sx={{ color: COLORS.error, fontSize: '0.68rem', display: 'block', mt: 0.25 }}>
            {doc.error_message}
          </Typography>
        )}
      </Box>

      {/* Open button — only for indexed docs */}
      {isReady && (
        <Tooltip title="View PDF">
          <IconButton
            size="small"
            onClick={onOpen}
            sx={{
              width: 28, height: 28, flexShrink: 0,
              color: COLORS.dimText,
              '&:hover': { color: COLORS.amber, background: alpha(COLORS.amber, 0.1) },
            }}
          >
            <OpenInNewRoundedIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

export default DocumentList;