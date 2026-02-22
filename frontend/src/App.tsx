import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { PublicRoute } from './components/guards/PublicRoute';
import { ProtectedRoute } from './components/guards/ProtectedRoute';
import { RoleBasedRoute } from './components/guards/RoleBasedRoute';
import { Layout } from './components/layout/Layout';
import { ChatWidget } from './components/chat/ChatWidget';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { EmailVerificationPage } from './pages/auth/EmailVerificationPage';
import { OTPVerificationPage } from './pages/auth/OTPVerificationPage';
import { OAuthCallbackPage } from './pages/auth/OAuthCallbackPage';

// Main Pages
import { DashboardPage } from './pages/DashboardPage';
import { TasksPage } from './pages/tasks/TasksPage';
import { MyTasksPage } from './pages/tasks/MyTasksPage';
import { ReportsPage } from './pages/reports/ReportsPage';
import { ActivitiesPage } from './pages/admin/ActivitiesPage';
import { UsersPage } from './pages/admin/UsersPage';
import { SettingsPage } from './pages/settings/SettingsPage';

export const App: React.FC = () => {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        } />
        
        <Route path="/signup" element={
          <PublicRoute>
            <SignupPage />
          </PublicRoute>
        } />
        
        <Route path="/verify-email" element={
          <PublicRoute>
            <EmailVerificationPage />
          </PublicRoute>
        } />
        
        <Route path="/otp-verification" element={
          <PublicRoute>
            <OTPVerificationPage />
          </PublicRoute>
        } />
        
        <Route path="/auth/callback/google" element={<OAuthCallbackPage />} />
        <Route path="/auth/callback/github" element={<OAuthCallbackPage />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Layout>
              <DashboardPage />
            </Layout>
          </ProtectedRoute>
        } />

        {/* Admin/Manager Routes */}
        <Route path="/tasks" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['admin', 'manager']}>
              <Layout>
                <TasksPage />
              </Layout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/my-tasks" element={
          <ProtectedRoute>
            <Layout>
              <MyTasksPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/reports" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['admin', 'manager']}>
              <Layout>
                <ReportsPage />
              </Layout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/activities" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['admin']}>
              <Layout>
                <ActivitiesPage />
              </Layout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/users" element={
          <ProtectedRoute>
            <RoleBasedRoute allowedRoles={['admin']}>
              <Layout>
                <UsersPage />
              </Layout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />

        <Route path="/settings" element={
          <ProtectedRoute>
            <Layout>
              <SettingsPage />
            </Layout>
          </ProtectedRoute>
        } />

        {/* Default redirect */}
        <Route path="/" element={<PublicRoute><LoginPage /></PublicRoute>} />
      </Routes>
      
      {/* Global Chat Widget */}
      <ChatWidget />
    </>
  );
};
