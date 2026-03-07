# RAGVault Frontend

A production-ready React frontend for the RAG-Based Multi-Session Chat Application.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 19 + Vite |
| State Management | Redux Toolkit + RTK Query |
| UI Library | Material UI v5 |
| Routing | React Router v6 |
| HTTP | RTK Query (auto-caching, optimistic updates) |

---

## Project Structure

```
src/
├── app/
│   └── store.js                  # Redux store configuration
│
├── theme/
│   └── index.js                  # MUI theme: colors, typography, component overrides
│
├── features/                     # Feature slices (Redux Toolkit pattern)
│   ├── auth/
│   │   ├── authSlice.js          # Auth state: token, user, error
│   │   └── authApi.js            # Login / Register RTK Query mutations
│   ├── sessions/
│   │   ├── sessionsSlice.js      # Active session, renaming/deleting state
│   │   └── sessionsApi.js        # CRUD for sessions (RTK Query)
│   ├── chat/
│   │   ├── chatSlice.js          # Per-session message state + optimistic updates
│   │   └── chatApi.js            # getMessages + askQuestion endpoints
│   └── ui/
│       └── uiSlice.js            # Sidebar, notifications, global UI state
│
├── services/
│   └── apiSlice.js               # RTK Query base API with auth token injection
│
├── hooks/
│   └── index.js                  # useNotify, useAutoScroll, useInfiniteScroll, useDebounce
│
├── utils/
│   └── index.js                  # formatDate, parseMessageContent, genTempId, etc.
│
├── components/
│   ├── common/
│   │   ├── TypingDots.jsx        # Animated typing indicator
│   │   ├── ConfirmDialog.jsx     # Reusable confirmation modal
│   │   ├── NotificationToast.jsx # Global toast notifications
│   │   └── EmptyState.jsx        # Reusable empty/placeholder state
│   ├── auth/
│   │   └── ProtectedRoute.jsx    # Route guard → redirect to /login
│   ├── sessions/
│   │   └── SessionSidebar.jsx    # Left panel: session list, create, rename, delete
│   └── chat/
│       ├── ChatWindow.jsx        # Main chat panel: history + infinite scroll
│       ├── ChatInput.jsx         # Message input with send button
│       └── MessageBubble.jsx     # Type-aware message renderer (text, structured, error)
│
├── pages/
│   ├── LoginPage.jsx             # Sign in / Create account page
│   └── ChatPage.jsx              # Main app layout: sidebar + chat
│
├── App.jsx                       # Root: routing + theme + store providers
└── main.jsx                      # React DOM entry point
```

---

## State Architecture

### Global State (Redux)
```
auth           → { token, user, isLoading, error }
sessions       → { activeSessionId, renamingSessionId, deletingSessionId }
chat           → { sessionStates: { [sessionId]: { messages, isSending, hasMore, ... } } }
ui             → { sidebarOpen, notifications, globalError }
api (RTK Query)→ cache for sessions list, messages
```

### State Flow: Sending a Message
1. User types → local `useState` in `ChatInput`
2. User submits → `ChatWindow.handleSend()` dispatches optimistic messages
3. RTK Query mutation fires → `POST /sessions/{id}/ask`
4. On success → `replaceTempMessage` swaps temp with real data
5. On error → `removeTempMessage` + append error bubble

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit VITE_API_URL to point to your backend

# 3. Start dev server
npm run dev
```

---

## API Endpoints Used

| Action | Endpoint |
|--------|----------|
| Login | `POST /auth/login` |
| Register | `POST /auth/register` |
| List sessions | `GET /sessions?u_id={id}` |
| Create session | `POST /sessions` |
| Rename session | `PATCH /sessions/{cs_id}` |
| Delete session | `DELETE /sessions/{cs_id}` |
| Load messages | `GET /sessions/{cs_id}/messages?offset=&limit=` |
| Ask question | `POST /sessions/{cs_id}/ask` |

---

## Key Patterns

### DRY Principles
- `parseMessageContent()` — single source of truth for JSONB parsing
- `EmptyState` — reused across sidebar and chat for empty states
- `ConfirmDialog` — single delete confirmation modal used everywhere
- `useNotify()` — centralized toast dispatch hook

### Extensibility (Message Types)
Add new content types in `MessageBubble.jsx → ContentRenderer`:
```js
case 'table': return <TableContent data={content.data} />;
case 'code': return <CodeBlock code={content.code} lang={content.lang} />;
```

### Optimistic Updates
- User message appears instantly on send
- Typing indicator shown while waiting for API
- Error bubble replaces indicator if request fails
- No duplicate submissions (send button disabled while loading)

### Infinite Scroll
- Loads 20 messages initially
- "Load older messages" button at top
- Scroll position preserved after prepend