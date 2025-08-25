import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';

import { Dashboard } from './pages/Dashboard';
import { Products } from './pages/Products';
import { Users } from './pages/Users';
import { Analytics } from './pages/Analytics';
import { Reports } from './pages/Reports';
import RoleManagement from './components/RoleManagement';
import { SectionManagement } from './components/SectionManagement';
import { DynamicSectionView } from './components/DynamicSectionView';

import { PERMISSIONS } from './lib/permissions';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        // Don't retry on 401/403 errors
        if (error instanceof Error && (error.message.includes('401') || error.message.includes('403'))) {
          return false;
        }
        return failureCount < 3;
      },
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Routes>
            {/* Public routes will be handled by ProtectedRoute redirecting to login */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            {/* Protected routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requiredPermissions={[PERMISSIONS.VIEW_DASHBOARD]}>
                  <DashboardLayout>
                    <Dashboard />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/products"
              element={
                <ProtectedRoute requiredPermissions={[PERMISSIONS.VIEW_PRODUCTS]}>
                  <DashboardLayout>
                    <Products />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/users"
              element={
                <ProtectedRoute requiredPermissions={[PERMISSIONS.VIEW_USERS]}>
                  <DashboardLayout>
                    <Users />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/roles"
              element={
                <ProtectedRoute requiredRoles={['superadmin']}>
                  <DashboardLayout>
                    <RoleManagement />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/sections"
              element={
                <ProtectedRoute requiredRoles={['superadmin']}>
                  <DashboardLayout>
                    <SectionManagement />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Dynamic section routes with specific components */}
            <Route
              path="/analytics"
              element={
                <ProtectedRoute requiredPermissions={[PERMISSIONS.VIEW_DASHBOARD]}>
                  <DashboardLayout>
                    <Analytics />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route
              path="/reports"
              element={
                <ProtectedRoute requiredPermissions={[PERMISSIONS.VIEW_DASHBOARD]}>
                  <DashboardLayout>
                    <Reports />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Dynamic section routes - this will handle any unmatched routes as potential custom sections */}
            <Route
              path="*"
              element={
                <ProtectedRoute requiredPermissions={[PERMISSIONS.VIEW_DASHBOARD]}>
                  <DashboardLayout>
                    <DynamicSectionView />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
      
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}

export default App;