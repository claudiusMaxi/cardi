import React, { useEffect, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ReactQueryDevtools } from 'react-query/devtools';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './i18n';
import { Layout } from './components/Layout/Layout';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CardsPage } from './pages/CardsPage';
import { CreateCardPage } from './pages/CreateCardPage';
import { EditCardPage } from './pages/EditCardPage';
import { PublicCardPage } from './pages/PublicCardPage';
import { ProfilePage } from './pages/ProfilePage';
import { TemplatesPage } from './pages/TemplatesPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { GDPRPage } from './pages/GDPRPage';
import { ProtectedRoute } from './components/Auth/ProtectedRoute';
import { AdminRoute } from './components/Auth/AdminRoute';
import { InstallPrompt } from './components/PWA/InstallPrompt';
import { OfflineIndicator } from './components/PWA/OfflineIndicator';
import { UpdatePrompt } from './components/PWA/UpdatePrompt';
import { AccessibilityPanel } from './components/Accessibility/AccessibilityPanel';
import { SkipLinks } from './components/Accessibility/SkipLinks';
import { Toaster } from 'react-hot-toast';
import { pwaService } from './services/pwaService';
import './i18n/config'; // Initialize i18n
import './index.css';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  useEffect(() => {
    // Initialize PWA service
    pwaService;
    
    // Register service worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', {
        scope: '/',
        updateViaCache: 'none'
      }).then((registration) => {
        console.log('SW registered: ', registration);
      }).catch((registrationError) => {
        console.log('SW registration failed: ', registrationError);
      });
    }
    
    // Handle share target
    window.addEventListener('share-target-received', (event: any) => {
      console.log('Share target received:', event.detail);
      // Handle the shared data - could navigate to import page
    });

    return () => {
      window.removeEventListener('share-target-received', () => {});
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      }>
        <LanguageProvider>
          <AuthProvider>
            <Router>
          <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            {/* Accessibility Components */}
            <SkipLinks />
            <AccessibilityPanel />
            
            {/* PWA Components */}
            <InstallPrompt />
            <OfflineIndicator />
            <UpdatePrompt />
            
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/templates" element={<TemplatesPage />} />
              <Route path="/card/:slug" element={<PublicCardPage />} />
              
              {/* Protected Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <Layout>
                    <DashboardPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/cards" element={
                <ProtectedRoute>
                  <Layout>
                    <CardsPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/cards/new" element={
                <ProtectedRoute>
                  <Layout>
                    <CreateCardPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/cards/:id/edit" element={
                <ProtectedRoute>
                  <Layout>
                    <EditCardPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Layout>
                    <ProfilePage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/gdpr" element={
                <ProtectedRoute>
                  <Layout>
                    <GDPRPage />
                  </Layout>
                </ProtectedRoute>
              } />
              
              {/* Admin Routes */}
              <Route path="/admin" element={
                <AdminRoute>
                  <Layout>
                    <AdminDashboardPage />
                  </Layout>
                </AdminRoute>
              } />
              
              <Route path="/admin/users" element={
                <AdminRoute>
                  <Layout>
                    <AdminUsersPage />
                  </Layout>
                </AdminRoute>
              } />
              
              <Route path="/admin/analytics" element={
                <AdminRoute>
                  <Layout>
                    <AdminAnalyticsPage />
                  </Layout>
                </AdminRoute>
              } />
              
              {/* 404 Route */}
              <Route path="*" element={
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                    <p className="text-gray-600 mb-8">Page not found</p>
                    <a href="/" className="btn-primary">Go Home</a>
                  </div>
                </div>
              } />
            </Routes>
            
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                },
              }}
            />
          </div>
        </Router>
      </AuthProvider>
        </LanguageProvider>
      </Suspense>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;