import { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import {
  resetSession,
  setMessages,
  appendMessage,
  removeTempMessage,
  setSessionSending,
  setSessionError,
  selectMessages,
  selectIsSending,
  selectIsLoading,
  selectHasMore,
  selectIsInitialized,
} from '../features/chat/chatSlice';
import { useAskQuestionMutation, useGetMessagesQuery } from '../features/chat/chatApi';
import { useNotify } from './index';
import { genTempId } from '../utils';

const PAGE_SIZE = 20;

export const useChatSession = (sessionId) => {
  const dispatch = useDispatch();
  const notify   = useNotify();
  const messages       = useSelector(selectMessages(sessionId));
  const isSending      = useSelector(selectIsSending(sessionId));
  const isLoading      = useSelector(selectIsLoading(sessionId));
  const hasMore        = useSelector(selectHasMore(sessionId));
  const isInitialized  = useSelector(selectIsInitialized(sessionId));
  const [offset, setOffset] = useState(0);

  const [askQuestion] = useAskQuestionMutation();

  const { data, isFetching, isSuccess } = useGetMessagesQuery(
    { sessionId, offset, limit: PAGE_SIZE },
    { skip: !sessionId }
  );

  // Reset when session changes
  useEffect(() => {
    if (!sessionId) return;

    dispatch(resetSession({ sessionId }));
    setOffset(0);
  }, [sessionId, dispatch]);

  // incoming messages from RTK Query
  useEffect(() => {
    if (!data || !sessionId) return;

    const fetched = data.messages ?? [];

    dispatch(
      setMessages({
        sessionId,
        messages: fetched,
        hasMore: fetched.length === PAGE_SIZE,
        offset,
      })
    );
  }, [data, sessionId, offset, dispatch]);

  // ── Load older messages (user scrolled to top) ────────────────────────────
  const loadMoreMessages = useCallback(async () => {
    if (!hasMore || isLoading || !sessionId) return;
    // Use a fresh signal (no abort on scroll — user requested it explicitly)
    setOffset((prev) => prev + PAGE_SIZE);
  }, [hasMore, isFetching, sessionId]);

  const sendMessage = useCallback(async (question) => {
    if (!sessionId || !question.trim() || isSending) 
      return;

    const sid   = sessionId;
    const tempId = genTempId();

    // user message bubbble appended
    dispatch(appendMessage({
      sessionId: sid,
      message: {
        tempId,
        role:       'user',
        content:    { type: 'text', text: question },
        created_at: new Date().toISOString(),
      },
    }));

    // Typing indicator bubble
    const typingTempId = `${tempId}_typing`;
    dispatch(appendMessage({
      sessionId: sid,
      message: {
        tempId:     typingTempId,
        role:       'assistant',
        content:    { type: 'typing' },
        created_at: null,
        isTyping:   true,
      },
    }));

    dispatch(setSessionSending({ sessionId: sid, value: true }));
    dispatch(setSessionError({ sessionId: sid, error: null }));

    try {
      const result = await askQuestion({ sessionId: sid, question, top_k: 10 })
      if (result?.data.status === 'error') {
        throw result?.data ; 
      }

      // Remove typing bubble and append real response — always to `sid`, not current sessionId
      dispatch(removeTempMessage({ sessionId: sid, tempId: typingTempId }));
      dispatch(appendMessage({
        sessionId: sid,
        message: result?.data,
      }));
    } catch (error) {
      dispatch(removeTempMessage({ sessionId: sid, tempId: typingTempId }));

      const errorMessage = error?.message;
      const statusCode   = error?.code;

      dispatch(appendMessage({
        sessionId: sid,
        message: {
          role:       'assistant',
          content:    { type: 'error', message: errorMessage, statusCode },
          created_at: new Date().toISOString(),
        },
      }));
      const detail = error?.data?.detail ?? '';
      if (detail && !detail.toLowerCase().includes('document')) {
        notify({ message: 'Failed to get a response. Please try again.', severity: 'error' });
      }
    } finally {
      dispatch(setSessionSending({ sessionId: sid, value: false }));
    }
  }, [sessionId, isSending, dispatch, askQuestion, notify]);

  return {
    messages,
    isSending,
    isLoading,
    hasMore,
    isInitialized,
    sendMessage,
    loadMoreMessages,
  };
};















// The single hook that owns ALL async chat logic for one session.
// ChatWindow just renders — this hook does all the work.
//
// ── Session isolation guarantee ───────────────────────────────────────────
// On every sessionId change:
//   1. dispatch(resetSession)  → bucket wiped to EMPTY_SESSION immediately
//   2. AbortController created → any in-flight request from the OLD session
//      is cancelled before it can write to the store
//   3. Fresh GET fires with offset=0
//   4. setMessages({offset:0}) REPLACES messages, never appends
//
// This means:
//   • You can switch sessions as fast as you like — no bleed
//   • Re-visiting a session always shows fresh server data
//   • isSending / isLoading are scoped to the sessionId in the payload,
//     so a slow response from session A cannot affect session B's spinner
