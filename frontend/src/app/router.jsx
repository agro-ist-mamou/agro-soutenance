import { Navigate, Route, Routes } from 'react-router';
import { ScrollToTop } from '@/components/navigation/ScrollToTop.jsx';
import {
  AccountPage,
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/features/auth';
import { HomePage } from '@/features/home';
import { NavigationPreviewPage } from '@/features/navigation-preview/NavigationPreviewPage.jsx';
import {
  ProfileCreatePage,
  ProfileDetailPage,
  ProfileSelectionPage,
} from '@/features/profiles';
import { ProtectedRoute } from '@/routes/ProtectedRoute.jsx';
import { PublicRoute } from '@/routes/PublicRoute.jsx';

export function AppRouter() {
  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/apercu-navigation" element={<NavigationPreviewPage />} />
      <Route
        path="/compte"
        element={
          <ProtectedRoute>
            <AccountPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profils/selection"
        element={
          <ProtectedRoute>
            <ProfileSelectionPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profils/ajouter"
        element={
          <ProtectedRoute>
            <ProfileCreatePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profils/:id"
        element={
          <ProtectedRoute>
            <ProfileDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/login"
        element={
          <PublicRoute redirectTo="/profils/ajouter">
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute redirectTo="/profils/ajouter">
            <RegisterPage />
          </PublicRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicRoute>
            <ForgotPasswordPage />
          </PublicRoute>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicRoute>
            <ResetPasswordPage />
          </PublicRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
