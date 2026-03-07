// components/documents/UploadZone.jsx — Drag-and-drop / click-to-browse PDF upload area
// Supports multiple file selection. Only .pdf allowed (per Phase 1 spec).
// Shows per-file upload progress and success/error feedback inline.

import { useState, useRef, useCallback } from 'react';
import {
  Box, Typography, LinearProgress, IconButton,
  alpha, Chip, Tooltip,
} from '@mui/material';
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { COLORS } from '../../theme';
import { useUploadDocumentMutation } from '../../features/documents/documentsApi';
import { useNotify } from '../../hooks';

const MAX_FILE_SIZE_MB = 50;
const ACCEPTED_TYPES   = ['application/pdf'];

const UploadZone = ({ sessionId, onUploadComplete }) => {
  const notify = useNotify();
  const inputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadQueue, setUploadQueue] = useState([]); // [{ file, status, error }]

  const [uploadDocument] = useUploadDocumentMutation();

  // ── File validation ────────────────────────────────────────────────────
  const validateFile = (file) => {
    if (!ACCEPTED_TYPES.includes(file.type)) return 'Only PDF files are supported.';
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) return `File exceeds ${MAX_FILE_SIZE_MB}MB limit.`;
    return null;
  };

  // ── Process a list of File objects ────────────────────────────────────
  const processFiles = useCallback(async (files) => {
    const valid = [];
    for (const file of files) {
      const err = validateFile(file);
      if (err) {
        notify({ message: `${file.name}: ${err}`, severity: 'warning' });
      } else {
        valid.push({ id: `${Date.now()}_${file.name}`, file, status: 'uploading', error: null });
      }
    }
    if (!valid.length) return;

    setUploadQueue((prev) => [...prev, ...valid]);

    // Upload each file sequentially
    for (const item of valid) {
      try {
        await uploadDocument({ sessionId, file: item.file }).unwrap();
        setUploadQueue((prev) =>
          prev.map((q) => q.id === item.id ? { ...q, status: 'done' } : q)
        );
        onUploadComplete?.();
      } catch (err) {
        const msg = err?.data?.detail || 'Upload failed. Please try again.';
        setUploadQueue((prev) =>
          prev.map((q) => q.id === item.id ? { ...q, status: 'error', error: msg } : q)
        );
        notify({ message: `${item.file.name}: ${msg}`, severity: 'error' });
      }
    }
  }, [sessionId, uploadDocument, onUploadComplete, notify]);

  // ── Drag handlers ──────────────────────────────────────────────────────
  const onDragOver  = (e) => { e.preventDefault(); setIsDragOver(true); };
  const onDragLeave = ()  => setIsDragOver(false);
  const onDrop      = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    processFiles(Array.from(e.dataTransfer.files));
  };
  const onFileInput = (e) => processFiles(Array.from(e.target.files));

  const removeItem  = (id) => setUploadQueue((prev) => prev.filter((q) => q.id !== id));
  const clearDone   = ()   => setUploadQueue((prev) => prev.filter((q) => q.status !== 'done'));

  const activeUploads = uploadQueue.filter((q) => q.status === 'uploading').length;

  return (
    <Box>
      {/* Drop Zone */}
      <Box
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload PDF documents"
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        sx={{
          border: `2px dashed ${isDragOver ? COLORS.amber : COLORS.borderLine}`,
          borderRadius: 3,
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1,
          cursor: 'pointer',
          background: isDragOver ? alpha(COLORS.amber, 0.06) : alpha(COLORS.panelBlue, 0.4),
          transition: 'all 0.2s ease',
          '&:hover': {
            border: `2px dashed ${COLORS.amber}`,
            background: alpha(COLORS.amber, 0.05),
          },
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          style={{ display: 'none' }}
          onChange={onFileInput}
        />

        <Box
          sx={{
            width: 44, height: 44, borderRadius: 2.5,
            background: isDragOver ? alpha(COLORS.amber, 0.2) : alpha(COLORS.amber, 0.1),
            border: `1px solid ${alpha(COLORS.amber, 0.25)}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s',
          }}
        >
          <CloudUploadRoundedIcon sx={{ color: COLORS.amber, fontSize: 22 }} />
        </Box>

        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="body2" sx={{ fontWeight: 500, color: COLORS.brightText, fontSize: '0.85rem' }}>
            {isDragOver ? 'Drop files here' : 'Drag & drop PDFs, or click to browse'}
          </Typography>
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.72rem' }}>
            PDF only · Max {MAX_FILE_SIZE_MB}MB per file · Multiple files supported
          </Typography>
        </Box>
      </Box>

      {/* Upload Queue */}
      {uploadQueue.length > 0 && (
        <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          {/* Clear done button */}
          {uploadQueue.some((q) => q.status === 'done') && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Typography
                variant="caption"
                onClick={clearDone}
                sx={{ color: COLORS.dimText, cursor: 'pointer', fontSize: '0.7rem', '&:hover': { color: COLORS.amber } }}
              >
                Clear completed
              </Typography>
            </Box>
          )}

          {uploadQueue.map((item) => (
            <UploadQueueItem key={item.id} item={item} onRemove={() => removeItem(item.id)} />
          ))}
        </Box>
      )}
    </Box>
  );
};

// ── Single file in the upload queue ─────────────────────────────────────────
const UploadQueueItem = ({ item, onRemove }) => {
  const isUploading = item.status === 'uploading';
  const isDone      = item.status === 'done';
  const isError     = item.status === 'error';

  const color = isError ? COLORS.error : isDone ? COLORS.success : COLORS.teal;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5, py: 1,
        borderRadius: 2,
        background: alpha(color, 0.06),
        border: `1px solid ${alpha(color, 0.15)}`,
        animation: 'fadeIn 0.2s ease',
        '@keyframes fadeIn': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1 } },
      }}
    >
      <InsertDriveFileRoundedIcon sx={{ fontSize: 16, color, flexShrink: 0 }} />

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          variant="caption"
          noWrap
          sx={{ fontWeight: 500, color: COLORS.brightText, fontSize: '0.78rem', display: 'block' }}
        >
          {item.file.name}
        </Typography>
        {isUploading && (
          <LinearProgress sx={{ mt: 0.5, borderRadius: 2, height: 2 }} />
        )}
        {isError && (
          <Typography variant="caption" sx={{ color: COLORS.error, fontSize: '0.68rem' }}>
            {item.error}
          </Typography>
        )}
        {isDone && (
          <Typography variant="caption" sx={{ color: COLORS.success, fontSize: '0.68rem' }}>
            Uploaded successfully
          </Typography>
        )}
      </Box>

      {/* Status icon */}
      {isDone  && <CheckCircleRoundedIcon sx={{ fontSize: 16, color: COLORS.success, flexShrink: 0 }} />}
      {isError && <ErrorRoundedIcon       sx={{ fontSize: 16, color: COLORS.error,   flexShrink: 0 }} />}

      {/* Remove (only when not uploading) */}
      {!isUploading && (
        <Tooltip title="Remove">
          <IconButton
            size="small"
            onClick={onRemove}
            sx={{ width: 22, height: 22, color: COLORS.dimText, '&:hover': { color: COLORS.brightText } }}
          >
            <CloseRoundedIcon sx={{ fontSize: 13 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

export default UploadZone;