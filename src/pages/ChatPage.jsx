// // pages/ChatPage.jsx — Main chat layout: sidebar + chat panel
// import { useEffect } from 'react';
// import { Box, Drawer, IconButton, useMediaQuery, useTheme } from '@mui/material';
// import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
// import { useDispatch, useSelector } from 'react-redux';

// import SessionSidebar from '../components/sessions/SessionSidebar';
// import ChatWindow from '../components/chat/ChatWindow';
// import { selectActiveSessionId } from '../features/sessions/sessionsSlice';
// import { selectMobileSidebarOpen, setMobileSidebarOpen } from '../features/ui/uiSlice';
// import { COLORS } from '../theme';
// import { alpha } from '@mui/material';

// const SIDEBAR_WIDTH = 260;

// const ChatPage = () => {
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('md'));
//   const dispatch = useDispatch();
//   const activeSessionId = useSelector(selectActiveSessionId);
//   const mobileSidebarOpen = useSelector(selectMobileSidebarOpen);

//   // Close mobile sidebar when session is selected
//   useEffect(() => {
//     if (isMobile && activeSessionId) dispatch(setMobileSidebarOpen(false));
//   }, [activeSessionId, isMobile, dispatch]);

//   return (
//     <Box sx={{ display: 'flex', height: '100vh', background: COLORS.inkBlack, overflow: 'hidden' }}>
//       {/* Desktop Sidebar — always visible */}
//       {!isMobile && (
//         <SessionSidebar />
//       )}

//       {/* Mobile Sidebar — drawer */}
//       {isMobile && (
//         <Drawer
//           open={mobileSidebarOpen}
//           onClose={() => dispatch(setMobileSidebarOpen(false))}
//           PaperProps={{
//             sx: {
//               width: SIDEBAR_WIDTH,
//               border: 'none',
//               background: 'transparent',
//             },
//           }}
//         >
//           <SessionSidebar />
//         </Drawer>
//       )}

//       {/* Main Chat Area */}
//       <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
//         {/* Mobile hamburger */}
//         {isMobile && (
//           <Box
//             sx={{
//               position: 'absolute', top: 14, left: 14, zIndex: 10,
//             }}
//           >
//             <IconButton
//               onClick={() => dispatch(setMobileSidebarOpen(true))}
//               sx={{
//                 background: alpha(COLORS.panelBlue, 0.9),
//                 border: `1px solid ${COLORS.borderLine}`,
//                 backdropFilter: 'blur(8px)',
//               }}
//             >
//               <MenuRoundedIcon sx={{ fontSize: 20 }} />
//             </IconButton>
//           </Box>
//         )}

//         <ChatWindow sessionId={activeSessionId} />
//       </Box>
//     </Box>
//   );
// };

// export default ChatPage;



// pages/ChatPage.jsx — Layout shell: sidebar + <Outlet> for child routes
//
// Responsibilities:
//   • Renders the persistent SessionSidebar (desktop) / Drawer (mobile)
//   • Reads :sessionId from the URL and syncs it into Redux (activeSessionId)
//     so sidebar highlights the correct item on refresh / deep link
//   • Renders <Outlet /> — child routes (/chat index OR /chat/:sessionId)
//     fill the right panel
//   • Does NOT own ChatWindow directly — that is SessionChatView's job

import { useEffect } from 'react';
import { Outlet, useParams, useNavigate } from 'react-router-dom';
import { Box, Drawer, IconButton, useMediaQuery, useTheme, alpha } from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { useDispatch, useSelector } from 'react-redux';

import SessionSidebar from '../components/sessions/SessionSidebar';
import ChatWindow from '../components/chat/ChatWindow';         // used only for empty-state
import EmptyState from '../components/common/EmptyState';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import { setActiveSession } from '../features/sessions/sessionsSlice';
import { selectMobileSidebarOpen, setMobileSidebarOpen } from '../features/ui/uiSlice';
import { COLORS } from '../theme';

const SIDEBAR_WIDTH = 260;

const ChatPage = () => {
  const muiTheme  = useTheme();
  const isMobile  = useMediaQuery(muiTheme.breakpoints.down('md'));
  const dispatch  = useDispatch();
  const navigate  = useNavigate();

  // :sessionId comes from the URL — this is the source of truth
  const { sessionId } = useParams();

  const mobileSidebarOpen = useSelector(selectMobileSidebarOpen);

  // ── Sync URL → Redux so sidebar highlights the right item ──────────────
  // When the user refreshes /chat/abc123, useParams gives us "abc123"
  // immediately and we push it into Redux. This replaces the old approach
  // of reading activeSessionId from Redux as the primary source.
  useEffect(() => {
    dispatch(setActiveSession(sessionId ?? null));
  }, [sessionId, dispatch]);

  // ── Close mobile drawer once a session is navigated to ─────────────────
  useEffect(() => {
    if (isMobile && sessionId) dispatch(setMobileSidebarOpen(false));
  }, [sessionId, isMobile, dispatch]);

  return (
    <Box sx={{ display: 'flex', height: '100vh', background: COLORS.inkBlack, overflow: 'hidden' }}>

      {/* ── Desktop Sidebar — always visible ─────────────────────────── */}
      {!isMobile && <SessionSidebar />}

      {/* ── Mobile Sidebar — slide-in drawer ─────────────────────────── */}
      {isMobile && (
        <Drawer
          open={mobileSidebarOpen}
          onClose={() => dispatch(setMobileSidebarOpen(false))}
          PaperProps={{
            sx: { width: SIDEBAR_WIDTH, border: 'none', background: 'transparent' },
          }}
        >
          <SessionSidebar />
        </Drawer>
      )}

      {/* ── Right panel — filled by child route <Outlet> ─────────────── */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>

        {/* Mobile hamburger button */}
        {isMobile && (
          <Box sx={{ position: 'absolute', top: 14, left: 14, zIndex: 10 }}>
            <IconButton
              onClick={() => dispatch(setMobileSidebarOpen(true))}
              aria-label="Open sidebar"
              sx={{
                background: alpha(COLORS.panelBlue, 0.9),
                border: `1px solid ${COLORS.borderLine}`,
                backdropFilter: 'blur(8px)',
              }}
            >
              <MenuRoundedIcon sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        )}

        {/*
          <Outlet /> renders:
            • null           → when route is /chat  (index)     → shows EmptyState below
            • <SessionChatView /> → when route is /chat/:sessionId
        */}
        <Outlet />

        {/* Empty state shown only when no session is in the URL */}
        {!sessionId && (
          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <EmptyState
              icon={ChatBubbleOutlineRoundedIcon}
              title="Select or create a session"
              description='Choose a session from the sidebar, or click "New Chat" to get started.'
            />
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ChatPage;