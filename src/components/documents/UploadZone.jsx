import { useState, useRef, useCallback } from 'react';
import { Box, Typography, LinearProgress, IconButton, Tooltip, alpha } from '@mui/material';
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import InsertDriveFileRoundedIcon from '@mui/icons-material/InsertDriveFileRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { COLORS } from '../../theme';
import { useDocuments } from '../../hooks/useDocuments';
import { useNotify } from '../../hooks';

const MAX_FILE_SIZE_MB = 20;

const validateFile = (file) => {
  if (file.type !== 'application/pdf') return 'Only PDF files are supported.';
  if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024)
    return `File exceeds ${MAX_FILE_SIZE_MB} MB limit.`;
  return null;
};

const UploadZone = () => {
  const notify = useNotify();
  const { uploadFile } = useDocuments();

  const inputRef = useRef(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadQueue, setUploadQueue] = useState([]);

  // Process dropped or selected files
  const processFiles = useCallback(
    async (files) => {
      const validItems = [];
      for (const file of files) {
        const err = validateFile(file);
        if (err) {
          notify({ message: `${file.name}: ${err}`, severity: 'warning' });
        } else {
          validItems.push({
            id: `${Date.now()}_${Math.random()}`,
            file,
            status: 'uploading',
            error: null,
          });
        }
      }
      if (!validItems.length) return;

      setUploadQueue((prev) => [...prev, ...validItems]);

      for (const item of validItems) {
        const { ok, error } = await uploadFile(item.file);
        if (ok) {
          setUploadQueue((prev) =>
            prev.map((q) => (q.id === item.id ? { ...q, status: 'done' } : q)),
          );
        } else {
          setUploadQueue((prev) =>
            prev.map((q) => (q.id === item.id ? { ...q, status: 'error', error } : q)),
          );
          notify({ message: `${item.file.name}: ${error}`, severity: 'error' });
        }
      }
    },
    [uploadFile, notify],
  );

  // ── Drag + click handlers ─────────────────────────────────────────────────
  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  const onDragLeave = () => setIsDragOver(false);
  const onDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    processFiles([...e.dataTransfer.files]);
  };
  const onFileInput = (e) => processFiles([...e.target.files]);

  const removeItem = (id) => setUploadQueue((prev) => prev.filter((q) => q.id !== id));
  const clearDone = () => setUploadQueue((prev) => prev.filter((q) => q.status !== 'done'));

  return (
    <Box>
      {/* Drop zone */}
      <Box
        role="button"
        tabIndex={0}
        aria-label="Upload PDF documents"
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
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
            width: 44,
            height: 44,
            borderRadius: 2.5,
            background: isDragOver ? alpha(COLORS.amber, 0.2) : alpha(COLORS.amber, 0.1),
            border: `1px solid ${alpha(COLORS.amber, 0.25)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s',
          }}
        >
          <CloudUploadRoundedIcon sx={{ color: COLORS.amber, fontSize: 22 }} />
        </Box>

        <Box sx={{ textAlign: 'center' }}>
          <Typography
            variant="body2"
            sx={{ fontWeight: 500, color: COLORS.brightText, fontSize: '0.85rem' }}
          >
            {isDragOver ? 'Drop files here' : 'Drag & drop PDFs, or click to browse'}
          </Typography>
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.72rem' }}>
            PDF only · Max {MAX_FILE_SIZE_MB} MB · Multiple files supported
          </Typography>
        </Box>
      </Box>

      {/* Upload queue */}
      {uploadQueue.length > 0 && (
        <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          {uploadQueue.some((q) => q.status === 'done') && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Typography
                variant="caption"
                onClick={clearDone}
                sx={{
                  color: COLORS.dimText,
                  cursor: 'pointer',
                  fontSize: '0.7rem',
                  '&:hover': { color: COLORS.amber },
                }}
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

// ── Single file row in the queue ─────────────────────────────────────────────
const UploadQueueItem = ({ item, onRemove }) => {
  const isUploading = item.status === 'uploading';
  const isDone = item.status === 'done';
  const isError = item.status === 'error';
  const color = isError ? COLORS.error : isDone ? COLORS.success : COLORS.teal;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        py: 1,
        borderRadius: 2,
        background: alpha(color, 0.06),
        border: `1px solid ${alpha(color, 0.15)}`,
        animation: 'fadeIn 0.2s ease',
        '@keyframes fadeIn': {
          from: { opacity: 0, transform: 'translateY(4px)' },
          to: { opacity: 1 },
        },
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
        {isUploading && <LinearProgress sx={{ mt: 0.5, borderRadius: 2, height: 2 }} />}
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

      {isDone && (
        <CheckCircleRoundedIcon sx={{ fontSize: 16, color: COLORS.success, flexShrink: 0 }} />
      )}
      {isError && <ErrorRoundedIcon sx={{ fontSize: 16, color: COLORS.error, flexShrink: 0 }} />}

      {!isUploading && (
        <Tooltip title="Remove">
          <IconButton
            size="small"
            onClick={onRemove}
            sx={{
              width: 22,
              height: 22,
              color: COLORS.dimText,
              '&:hover': { color: COLORS.brightText },
            }}
          >
            <CloseRoundedIcon sx={{ fontSize: 13 }} />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
};

export default UploadZone;
