// utils/index.js — Shared utility functions

// ── Date formatting ──────────────────────────
export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const formatFullDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
};

// ── Message content parsing ──────────────────
// Safely parse JSONB message content from backend
export const parseMessageContent = (content) => {
  if (!content) return { type: 'text', text: '' };
  if (typeof content === 'object') return content;
  try { return JSON.parse(content); }
  catch { return { type: 'text', text: String(content) }; }
};

// ── Generate temp ID for optimistic updates ──
let _tempCounter = 0;
export const genTempId = () => `temp_${Date.now()}_${++_tempCounter}`;

// ── Truncate text ────────────────────────────
export const truncate = (str, maxLen = 40) =>
  str && str.length > maxLen ? `${str.slice(0, maxLen)}…` : str;

// ── Capitalize first letter ──────────────────
export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

// ── Build user initials ──────────────────────
export const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

// ── Detect code language from text ──────────
export const detectLanguage = (code) => {
  if (/^\s*{/.test(code) || /^\s*\[/.test(code)) return 'json';
  if (/def |import |print\(/.test(code)) return 'python';
  if (/const |let |var |function |=>/.test(code)) return 'javascript';
  if (/<[a-z][\s\S]*>/i.test(code)) return 'html';
  return 'text';
};

// ── Error message extractor ──────────────────
export const extractErrorMessage = (error) => {
  if (!error) return 'An unexpected error occurred.';
  if (typeof error === 'string') return error;
  return (
    error?.data?.detail ||
    error?.data?.message ||
    error?.message ||
    'Something went wrong. Please try again.'
  );
};