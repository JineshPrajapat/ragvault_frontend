import { useState } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { useParams } from 'react-router-dom';

import { COLORS } from '../../theme';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import ChatInput from './ChatInput';
import NoDocumentsGate from './NoDocumentsGate';
import ProcessingBanner from './ProcessingBanner';
import DocumentPanel from '../documents/DocumentPanel';

import { useChatSession } from '../../hooks/useChatSession';
import { useDocuments } from '../../hooks/useDocuments';

const ChatWindow = () => {
  const { sessionId } = useParams();
  const [docPanelOpen, setDocPanelOpen] = useState(false);

  const { hasAnyDocs, hasIndexed, processingDocs, isLoading: docsLoading } = useDocuments();
  const { messages, isSending, isLoading: chatLoading, hasMore,
    isInitialized, sendMessage, loadMoreMessages,
  } = useChatSession(sessionId);

  if (!sessionId) 
    return null;

  const showDocLoading = docsLoading;
  const showGate = !docsLoading && !hasAnyDocs;
  const showProcessing = !docsLoading && hasAnyDocs && processingDocs.length > 0;;
  const showChat = !docsLoading && hasIndexed;

  return (
    <Box sx={{ flex: 1, display: 'flex', height: '100vh', overflow: 'hidden' }}>

      {/* Chat column */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>

        <ChatHeader
          docPanelOpen={docPanelOpen}
          onToggleDocPanel={() => setDocPanelOpen((p) => !p)}
        />

        {/* Docs loading */}
        {showDocLoading && (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: COLORS.inkBlack }}>
            <CircularProgress size={28} sx={{ color: COLORS.amber }} />
          </Box>
        )}

        {/* No documents — gate with inline upload */}
        {showGate && <NoDocumentsGate />}

        {/* Docs uploaded but not indexed yet */}
        {showProcessing && (
          <ProcessingBanner
            count={processingDocs.length}
            onViewDocs={() => setDocPanelOpen(true)}
          />
        )}

        {/* Chat messages */}
        {showChat && (
          <>
            <MessageList
              messages={messages}
              isLoading={chatLoading}
              hasMore={hasMore}
              isInitialized={isInitialized}
              indexedDocCount={0}           // derived inside MessageList from useDocuments
              onLoadMore={loadMoreMessages}
            />
            <ChatInput
              onSend={sendMessage}
              isSending={isSending}
              disabled={!hasIndexed}
            />
          </>
        )}
      </Box>

      {docPanelOpen && (
        <DocumentPanel onClose={() => setDocPanelOpen(false)} />
      )}
    </Box>
  );
};

export default ChatWindow;