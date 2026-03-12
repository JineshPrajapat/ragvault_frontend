import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addNotification } from '../features/ui/uiSlice';

// ──────────────────────────────────────────────
// useNotify — Dispatch toast notifications
// ──────────────────────────────────────────────
export const useNotify = () => {
  const dispatch = useDispatch();
  return useCallback(
    ({ message, severity = 'info', duration = 4000 }) =>
      dispatch(addNotification({ message, severity, duration })),
    [dispatch]
  );
};



// // ──────────────────────────────────────────────
// // useAutoScroll — Auto-scroll container to bottom
// // when messages update, stop if user scrolls up
// // ──────────────────────────────────────────────
// export const useAutoScroll = (deps = []) => {
//   const ref = useRef(null);
//   const isAtBottomRef = useRef(true);

//   const checkAtBottom = useCallback(() => {
//     const el = ref.current;
//     if (!el) return;
//     isAtBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
//   }, []);

//   const scrollToBottom = useCallback((behavior = 'smooth') => {
//     const el = ref.current;
//     if (el) el.scrollTo({ top: el.scrollHeight, behavior });
//   }, []);

//   useEffect(() => {
//     if (isAtBottomRef.current) scrollToBottom();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, deps);

//   return { ref, checkAtBottom, scrollToBottom };
// };

// // ──────────────────────────────────────────────
// // useInfiniteScroll — Trigger loadMore when scrolled to top
// // ──────────────────────────────────────────────
// export const useInfiniteScroll = ({ hasMore, isLoading, onLoadMore, threshold = 80 }) => {
//   const containerRef = useRef(null);
//   const prevScrollHeight = useRef(0);

//   const handleScroll = useCallback(() => {
//     const el = containerRef.current;
//     if (!el || isLoading || !hasMore) return;
//     if (el.scrollTop <= threshold) {
//       prevScrollHeight.current = el.scrollHeight;
//       onLoadMore();
//     }
//   }, [hasMore, isLoading, onLoadMore, threshold]);

//   // After loading, preserve scroll position
//   const preserveScrollPosition = useCallback(() => {
//     const el = containerRef.current;
//     if (el && prevScrollHeight.current) {
//       el.scrollTop = el.scrollHeight - prevScrollHeight.current;
//     }
//   }, []);

//   return { containerRef, handleScroll, preserveScrollPosition };
// };

// // ──────────────────────────────────────────────
// // useDebounce — Debounce a value
// // ──────────────────────────────────────────────
// export const useDebounce = (value, delay = 300) => {
//   const [debouncedValue, setDebouncedValue] = useState(value);
//   useEffect(() => {
//     const handler = setTimeout(() => setDebouncedValue(value), delay);
//     return () => clearTimeout(handler);
//   }, [value, delay]);
//   return debouncedValue;
// };

// // ──────────────────────────────────────────────
// // useLocalStorage — Persist state in localStorage
// // ──────────────────────────────────────────────
// export const useLocalStorage = (key, initialValue) => {
//   const [storedValue, setStoredValue] = useState(() => {
//     try {
//       const item = localStorage.getItem(key);
//       return item ? JSON.parse(item) : initialValue;
//     } catch { return initialValue; }
//   });

//   const setValue = useCallback((value) => {
//     try {
//       setStoredValue(value);
//       localStorage.setItem(key, JSON.stringify(value));
//     } catch (e) { console.error(e); }
//   }, [key]);

//   return [storedValue, setValue];
// };

// // ──────────────────────────────────────────────
// // useClickOutside — Detect clicks outside an element
// // ──────────────────────────────────────────────
// export const useClickOutside = (callback) => {
//   const ref = useRef(null);
//   useEffect(() => {
//     const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) callback(e); };
//     document.addEventListener('mousedown', handler);
//     return () => document.removeEventListener('mousedown', handler);
//   }, [callback]);
//   return ref;
// };
