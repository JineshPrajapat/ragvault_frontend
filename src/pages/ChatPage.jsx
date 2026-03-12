import { useEffect } from 'react';
import { Outlet, useParams, useNavigate } from 'react-router-dom';
import { Box, Drawer, IconButton, useMediaQuery, useTheme, alpha } from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { useDispatch, useSelector } from 'react-redux';
import SessionSidebar from '../components/sessions/SessionSidebar';
import EmptyState from '../components/common/EmptyState';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import { setActiveSession } from '../features/sessions/sessionsSlice';
import { selectMobileSidebarOpen, setMobileSidebarOpen } from '../features/ui/uiSlice';
import { COLORS } from '../theme';

const SIDEBAR_WIDTH = 260;

const ChatPage = () => {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const dispatch = useDispatch();
  const { sessionId } = useParams();

  const mobileSidebarOpen = useSelector(selectMobileSidebarOpen);

  useEffect(() => {
    dispatch(setActiveSession(sessionId ?? null));
  }, [sessionId, dispatch]);

  // Close mobile drawer once a session is navigated to
  useEffect(() => {
    if (isMobile && sessionId) dispatch(setMobileSidebarOpen(false));
  }, [sessionId, isMobile, dispatch]);

  return (
    <Box sx={{ display: 'flex', height: '100vh', background: COLORS.inkBlack, overflow: 'hidden' }}>
      <>
        {/* Desktop Sidebar: always visible*/}
        {!isMobile && <SessionSidebar />}

        {/* Mobile Sidebar: slide-in drawer*/}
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
      </>

      {/* Right panel- <Outlet>  */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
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

        <Outlet />

        {!sessionId && (
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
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
