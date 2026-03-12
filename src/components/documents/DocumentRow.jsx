import { Box, Typography, IconButton, Tooltip, alpha } from '@mui/material';
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';

import { COLORS } from '../../theme';
import DocumentStatusBadge from './DocumentStatusBadge';
import { formatDate } from '../../utils';

// Byte formatter
export const fmtSize = (bytes) => {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const DocumentRow = ({ doc, onOpen, onDelete }) => {
  const isReady = doc.processing_status === 'indexed';
  const isFailed = doc.processing_status === 'failed';
  const isProcessing =
    doc.processing_status === 'processing' || doc.processing_status === 'uploaded';

  // Border tint: error red for failed, success green for ready, neutral otherwise
  const borderColor = isFailed
    ? alpha(COLORS.error, 0.22)
    : isReady
      ? alpha(COLORS.success, 0.14)
      : COLORS.borderLine;

  const hoverBorderColor = isFailed ? alpha(COLORS.error, 0.4) : alpha(COLORS.amber, 0.22);

  // Icon colour follows status
  const iconColor = isFailed ? COLORS.error : COLORS.amber;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.25,
        px: 1.5,
        py: 1.25,
        borderRadius: 2,
        background: alpha(COLORS.panelBlue, 0.5),
        border: `1px solid ${borderColor}`,
        transition: 'all 0.15s ease',
        '&:hover': {
          background: alpha(COLORS.panelBlue, 0.85),
          border: `1px solid ${hoverBorderColor}`,
        },
        // Dimmed while processing — shows activity without blocking interaction
        opacity: isProcessing ? 0.82 : 1,
      }}
    >
      {/* File icon */}
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: 1.5,
          flexShrink: 0,
          background: alpha(iconColor, 0.1),
          border: `1px solid ${alpha(iconColor, 0.2)}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mt: 0.25,
        }}
      >
        <ArticleRoundedIcon sx={{ fontSize: 16, color: iconColor }} />
      </Box>

      {/* File info */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Tooltip title={doc.file_name} placement="top-start">
          <Typography
            variant="body2"
            noWrap
            sx={{
              fontWeight: 500,
              fontSize: '0.82rem',
              lineHeight: 1.3,
              cursor: 'default',
              color: isFailed ? COLORS.error : COLORS.brightText,
            }}
          >
            {doc.file_name}
          </Typography>
        </Tooltip>

        {/* Status badge + meta */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.4, flexWrap: 'wrap' }}>
          <DocumentStatusBadge status={doc.processing_status} compact />
          <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.67rem' }}>
            {fmtSize(doc.file_size)}
          </Typography>
          {doc.created_at && (
            <Typography variant="caption" sx={{ color: COLORS.dimText, fontSize: '0.67rem' }}>
              {formatDate(doc.created_at)}
            </Typography>
          )}
        </Box>

        {/* Error hint */}
        {isFailed && doc.error_message && (
          <Typography
            variant="caption"
            sx={{
              color: COLORS.error,
              fontSize: '0.68rem',
              display: 'block',
              mt: 0.3,
              lineHeight: 1.4,
            }}
          >
            {doc.error_message}
          </Typography>
        )}
      </Box>

      {/* Actions */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, flexShrink: 0 }}>
        {/* View PDF — only for indexed */}
        {isReady && (
          <Tooltip title="View PDF">
            <IconButton
              size="small"
              onClick={onOpen}
              sx={{
                width: 28,
                height: 28,
                color: COLORS.dimText,
                '&:hover': { color: COLORS.amber, background: alpha(COLORS.amber, 0.1) },
              }}
            >
              <OpenInNewRoundedIcon sx={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        )}

        {/* Delete — always available */}
        <Tooltip title="Delete document">
          <IconButton
            size="small"
            onClick={onDelete}
            sx={{
              width: 28,
              height: 28,
              color: COLORS.dimText,
              '&:hover': { color: COLORS.error, background: alpha(COLORS.error, 0.1) },
            }}
          >
            <DeleteOutlineRoundedIcon sx={{ fontSize: 15 }} />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default DocumentRow;
