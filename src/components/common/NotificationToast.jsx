// components/common/NotificationToast.jsx — Global toast notifications
import { useEffect } from 'react';
import { Snackbar, Alert, Stack } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { selectNotifications, removeNotification } from '../../features/ui/uiSlice';

// Renders all queued notifications as stacked toasts
const NotificationToast = () => {
  const dispatch = useDispatch();
  const notifications = useSelector(selectNotifications);

  return (
    <Stack
      spacing={1}
      sx={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 9999,
        minWidth: 300,
        maxWidth: 420,
      }}
    >
      {notifications.map((notif) => (
        <ToastItem
          key={notif.id}
          notif={notif}
          onClose={() => dispatch(removeNotification(notif.id))}
        />
      ))}
    </Stack>
  );
};

// Individual toast — auto-dismisses after duration
const ToastItem = ({ notif, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, notif.duration || 4000);
    return () => clearTimeout(timer);
  }, [notif.duration, onClose]);

  return (
    <Snackbar open anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
      <Alert
        severity={notif.severity || 'info'}
        onClose={onClose}
        variant="filled"
        sx={{
          borderRadius: 2,
          fontSize: '0.85rem',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          '& .MuiAlert-icon': { fontSize: 18 },
        }}
      >
        {notif.message}
      </Alert>
    </Snackbar>
  );
};

export default NotificationToast;