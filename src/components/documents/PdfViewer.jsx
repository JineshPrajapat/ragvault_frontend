// components/documents/PdfViewer.jsx — In-app PDF viewer modal
//
// Renders the PDF using an <iframe> with the backend's file serving URL.
// Opened from DocumentList when the user clicks "View PDF" on an indexed doc.
// Falls back to a direct download link if the browser can't render the PDF.

import { useDispatch, useSelector } from 'react-redux';
import {
    Dialog, DialogTitle, DialogContent, Box, Typography,
    IconButton, Tooltip, alpha, Button, LinearProgress,
} from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import { useState } from 'react';

import { COLORS } from '../../theme';
import { selectViewerDoc, closeDocViewer } from '../../features/documents/documentsSlice';

const PDF_VIEWER_URL = import.meta.env.VITE_PDF_VIEWER_URL;

const PdfViewer = () => {
    const dispatch = useDispatch();
    const viewerDoc = useSelector(selectViewerDoc);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    const open = !!viewerDoc;

    const filePath = viewerDoc?.file_path || "";
    // Normalize both backslashes and forward slashes
    const fileName = filePath.split(/[/\\]/).pop();

    const pdfUrl = viewerDoc
        ? `${PDF_VIEWER_URL}/${fileName}`
        : null;

    // Token for auth header — PDFs may need the auth token.
    // We pass it as a query param as iframe src doesn't support custom headers.
    const token = localStorage.getItem('ragvault_token');
    const srcUrl = pdfUrl ? `${pdfUrl}?token=${token}` : null;

    const handleClose = () => {
        dispatch(closeDocViewer());
        setIsLoading(true);
        setLoadError(false);
    };

    const handleLoad = () => { setIsLoading(false); setLoadError(false); };
    const handleError = () => { setIsLoading(false); setLoadError(true); };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth={false}
            fullWidth
            PaperProps={{
                sx: {
                    width: '90vw',
                    maxWidth: 1100,
                    height: '92vh',
                    borderRadius: 3,
                    background: COLORS.deepSlate,
                    border: `1px solid ${COLORS.borderLine}`,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                },
            }}
        >
            {/* Header */}
            <DialogTitle
                sx={{
                    py: 1.5, px: 2.5,
                    background: COLORS.vaultNavy,
                    borderBottom: `1px solid ${COLORS.borderLine}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    flexShrink: 0,
                }}
            >
                {/* File icon */}
                <Box
                    sx={{
                        width: 32, height: 32, borderRadius: 1.5,
                        background: alpha(COLORS.amber, 0.12),
                        border: `1px solid ${alpha(COLORS.amber, 0.2)}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                    }}
                >
                    <ArticleRoundedIcon sx={{ fontSize: 17, color: COLORS.amber }} />
                </Box>

                {/* File name */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography
                        variant="body2"
                        noWrap
                        sx={{ fontWeight: 600, color: COLORS.brightText, fontSize: '0.9rem', lineHeight: 1.2 }}
                    >
                        {viewerDoc?.file_name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: COLORS.dimText, fontFamily: '"DM Mono", monospace', fontSize: '0.65rem' }}>
                        PDF DOCUMENT
                    </Typography>
                </Box>

                {/* Actions */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Tooltip title="Open in new tab">
                        <IconButton
                            size="small"
                            component="a"
                            href={srcUrl || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ color: COLORS.dimText, '&:hover': { color: COLORS.amber } }}
                        >
                            <OpenInNewRoundedIcon sx={{ fontSize: 17 }} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Download">
                        <IconButton
                            size="small"
                            component="a"
                            href={srcUrl || '#'}
                            download={viewerDoc?.file_name}
                            sx={{ color: COLORS.dimText, '&:hover': { color: COLORS.amber } }}
                        >
                            <DownloadRoundedIcon sx={{ fontSize: 17 }} />
                        </IconButton>
                    </Tooltip>
                    <Tooltip title="Close">
                        <IconButton
                            size="small"
                            onClick={handleClose}
                            sx={{ color: COLORS.dimText, '&:hover': { color: COLORS.brightText, background: alpha(COLORS.error, 0.1) } }}
                        >
                            <CloseRoundedIcon sx={{ fontSize: 18 }} />
                        </IconButton>
                    </Tooltip>
                </Box>
            </DialogTitle>

            {/* PDF loading progress */}
            {isLoading && !loadError && (
                <LinearProgress sx={{ height: 2, flexShrink: 0 }} />
            )}

            {/* PDF Content */}
            <DialogContent sx={{ p: 0, flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                {loadError ? (
                    // Fallback when browser can't embed the PDF
                    <Box
                        sx={{
                            flex: 1, display: 'flex', flexDirection: 'column',
                            alignItems: 'center', justifyContent: 'center', gap: 2, p: 4,
                        }}
                    >
                        <ArticleRoundedIcon sx={{ fontSize: 48, color: COLORS.dimText, opacity: 0.5 }} />
                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="body1" sx={{ fontWeight: 500, color: COLORS.brightText, mb: 0.5 }}>
                                Cannot display PDF in-app
                            </Typography>
                            <Typography variant="body2" sx={{ color: COLORS.dimText, mb: 2 }}>
                                Your browser may require plugins or permissions to view PDFs inline.
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 1.5 }}>
                            <Button
                                variant="contained"
                                component="a"
                                href={srcUrl || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                startIcon={<OpenInNewRoundedIcon />}
                            >
                                Open in New Tab
                            </Button>
                            <Button
                                variant="outlined"
                                component="a"
                                href={srcUrl || '#'}
                                download={viewerDoc?.file_name}
                                startIcon={<DownloadRoundedIcon />}
                            >
                                Download
                            </Button>
                        </Box>
                    </Box>
                ) : (
                    <iframe
                        key={srcUrl}   // remount when doc changes
                        src={srcUrl || ''}
                        title={viewerDoc?.file_name || 'PDF Document'}
                        onLoad={handleLoad}
                        onError={handleError}
                        style={{
                            flex: 1,
                            width: '100%',
                            height: '100%',
                            border: 'none',
                            background: COLORS.inkBlack,
                            display: isLoading ? 'none' : 'block',
                        }}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
};

export default PdfViewer;