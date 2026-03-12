import { useState, useCallback } from 'react';
import { Box, Typography, IconButton, Tooltip, alpha, Skeleton } from '@mui/material';
import FolderOpenRoundedIcon from '@mui/icons-material/FolderOpenRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';

import { COLORS } from '../../theme';
import DocumentRow from './DocumentRow';
import ConfirmDialog from '../common/ConfirmDialog';
import { useDocuments } from '../../hooks/useDocuments';
import { useNotify } from '../../hooks';

const DocumentList = () => {
  const notify = useNotify();
  const { docs, indexedDocs, isLoading, isFetching, isPolling, refetch, openPdf, deleteDocument } =
    useDocuments();

  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteRequest = useCallback((doc) => {
    setPendingDelete(doc);
  }, []);

  const handleDeleteCancel = useCallback(() => {
    if (isDeleting) return;
    setPendingDelete(null);
  }, [isDeleting]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!pendingDelete || isDeleting) return;
    setIsDeleting(true);

    const { ok, error } = await deleteDocument(pendingDelete);

    setIsDeleting(false);
    setPendingDelete(null);

    if (ok) {
      notify({
        message: `"${pendingDelete.file_name}" deleted successfully.`,
        severity: 'success',
      });
    } else {
      notify({ message: error || 'Failed to delete document.', severity: 'error' });
    }
  }, [pendingDelete, isDeleting, deleteDocument, notify]);

  //  Loading skeleton
  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {[0, 1, 2].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={64}
            sx={{ bgcolor: COLORS.borderLine, borderRadius: 2 }}
          />
        ))}
      </Box>
    );
  }

  //  Empty state
  if (!docs.length) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <FolderOpenRoundedIcon sx={{ color: COLORS.dimText, fontSize: 36, mb: 1 }} />
        <Typography variant="body2" sx={{ color: COLORS.dimText, fontSize: '0.82rem' }}>
          No documents yet. Upload a PDF to begin.
        </Typography>
      </Box>
    );
  }

  const indexedCount = indexedDocs.length;

  return (
    <>
      {/* ── Summary + controls row ─────────────────────────────────────── */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography
            variant="caption"
            sx={{
              color: COLORS.dimText,
              fontFamily: '"DM Mono", monospace',
              fontSize: '0.68rem',
            }}
          >
            {docs.length} FILE{docs.length !== 1 ? 'S' : ''} · {indexedCount} READY
          </Typography>

          {/* Live polling pulse */}
          {isPolling && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.4,
                px: 1,
                py: 0.25,
                borderRadius: 1.5,
                background: alpha(COLORS.teal, 0.1),
                border: `1px solid ${alpha(COLORS.teal, 0.2)}`,
              }}
            >
              <Box
                sx={{
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: COLORS.teal,
                  animation: 'livePulse 1.2s ease-in-out infinite',
                  '@keyframes livePulse': { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
                }}
              />
              <Typography
                sx={{
                  fontSize: '0.62rem',
                  fontFamily: '"DM Mono", monospace',
                  color: COLORS.teal,
                }}
              >
                LIVE
              </Typography>
            </Box>
          )}
        </Box>

        <Tooltip title="Refresh list">
          <IconButton
            size="small"
            onClick={refetch}
            disabled={isFetching}
            sx={{
              width: 26,
              height: 26,
              color: COLORS.dimText,
              '&:hover': { color: COLORS.brightText },
            }}
          >
            <RefreshRoundedIcon
              sx={{
                fontSize: 15,
                animation: isFetching ? 'spin 1s linear infinite' : 'none',
                '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
              }}
            />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {docs.map((doc) => (
          <DocumentRow
            key={doc.cd_id}
            doc={doc}
            onOpen={() => openPdf(doc)}
            onDelete={() => handleDeleteRequest(doc)}
          />
        ))}
      </Box>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete document?"
        message={
          pendingDelete
            ? `"${pendingDelete.file_name}" will be permanently removed from this session. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Keep"
        severity="error"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onClose={handleDeleteCancel}
      />
    </>
  );
};

export default DocumentList;

// components/documents/DocumentList.jsx
//
// Orchestrates the document list for the active session.
// Owns the delete confirmation flow — opens ConfirmDialog, calls
// useDocuments().deleteDocument(), shows success/error toast.
//
// ── Component responsibilities ────────────────────────────────────────────
//   • Fetching / polling via useDocuments()
//   • Loading skeleton + empty state
//   • Summary row (count, live indicator, refresh button)
//   • Rendering <DocumentRow> for each doc
//   • Holding pendingDelete state and the ConfirmDialog
//
// ── DocumentRow responsibilities ─────────────────────────────────────────
//   • Rendering a single document card (icon, name, status, meta, actions)
//   • Calling onOpen / onDelete callbacks — zero async logic inside
