import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useGetDocumentsQuery, useUploadDocumentMutation, useDeleteDocumentMutation } from '../features/documents/documentsApi';
import { openDocViewer } from '../features/documents/documentsSlice';
import { useNotify } from './index';

const POLL_INTERVAL_MS = 4000;

export const useDocuments = () => {
  const { sessionId } = useParams();
  const dispatch = useDispatch();
  const notify = useNotify();

  const [pollInterval, setPollInterval] = useState(0);


  const {
    data: docs = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetDocumentsQuery(sessionId, {
    skip: !sessionId,
    pollingInterval: pollInterval,
    refetchOnMountOrArgChange: true,
  });

  // ── Control polling dynamically ─────────────────────────
  useEffect(() => {
    if (!docs.length) {
      setPollInterval(0);
      return;
    }

    const needsPolling = docs.some(
      (d) =>
        d.processing_status === 'uploaded' ||
        d.processing_status === 'processing'
    );

    setPollInterval(needsPolling ? POLL_INTERVAL_MS : 0);
  }, [docs]);

  const indexedDocs = docs.filter((d) => d.processing_status === 'indexed');
  const processingDocs = docs.filter(
    (d) => d.processing_status === 'processing' || d.processing_status === 'uploaded'
  );
  const failedDocs = docs.filter((d) => d.processing_status === 'failed');
  const hasAnyDocs = docs.length > 0;
  const hasIndexed = indexedDocs.length > 0;
  const isPolling = shouldPoll(docs);

  const [uploadDocumentMutation] = useUploadDocumentMutation();
  const [deleteDocumentMutation] = useDeleteDocumentMutation();

  const uploadFile = async (file) => {
    if (!sessionId) return { ok: false, error: 'No active session' };
    try {
      await uploadDocumentMutation({ sessionId, file }).unwrap();
      return { ok: true };
    } catch (err) {
      const msg = err?.data?.detail || 'Upload failed. Please try again.';
      return { ok: false, error: msg };
    }
  };

  const deleteDocument = async (doc) => {
    if (!sessionId || !doc?.cd_id) return { ok: false, error: 'Invalid document' };
    try {
      await deleteDocumentMutation({ sessionId, documentId: doc.cd_id }).unwrap();
      return { ok: true };
    } catch (err) {
      const error = err?.data?.message || err?.data?.detail || 'Delete failed. Please try again.';
      return { ok: false, error };
    }
  };

  const openPdf = (doc) => {
    dispatch(openDocViewer({
      cd_id: doc.cd_id,
      file_name: doc.file_name,
      file_path: doc.file_path,
      sessionId,
    }));
  };

  return {
    sessionId,

    docs,
    indexedDocs,
    processingDocs,
    failedDocs,

    hasIndexed: indexedDocs.length > 0,
    hasAnyDocs: docs.length > 0,
    isLoading,
    isFetching,
    isPolling,

    refetch,
    uploadFile,
    openPdf,
    deleteDocument,
  };
};

// Pure helper — kept outside the hook so it doesn't recreate on every render
function shouldPoll(docs) {
  return docs.some(
    (d) => d.processing_status === 'uploaded' || d.processing_status === 'processing'
  );
}