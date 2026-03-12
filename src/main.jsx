import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Provider } from 'react-redux';
import App from './App.jsx';
import theme from './theme';
import store from './app/store';
import NotificationToast from './components/common/NotificationToast';
import PdfViewer from './components/documents/PdfViewer.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <App />
        <NotificationToast />
        <PdfViewer />
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
