// App.jsx — Root component: routing + theme + store providers
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import ChatPage from './pages/ChatPage';
import ProtectedLayout from './components/auth/layouts/ProtectedLayout';
import PublicLayout from './components/auth/layouts/PublicLayout';
import AuthInitializer from './components/auth/AuthInitializer';
import SessionChatView from './pages/SessionChatView';

const App = () => {
  return (
    <BrowserRouter>
      <AuthInitializer>
        <Routes>

          {/* Public Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          {/* Protected Routes */}
          <Route element={<ProtectedLayout />}>
            <Route path="/chat" element={<ChatPage />}>
              <Route index element={null} />
              <Route path=":sessionId" element={<SessionChatView />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/chat" replace />} />

        </Routes>
      </AuthInitializer>
    </BrowserRouter>
  )
};

export default App;