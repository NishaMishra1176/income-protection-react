import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import AppRoutes from './routes/AppRoutes';
import FloatingSupportWidget from './components/common/FloatingSupportWidget';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <AppRoutes />
          <FloatingSupportWidget />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
