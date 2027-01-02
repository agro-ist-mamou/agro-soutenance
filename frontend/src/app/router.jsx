import { Navigate, Route, Routes, useLocation } from 'react-router';
import { ScrollToTop } from '@/components/navigation/ScrollToTop.jsx';
import {
  AccountPage,
  ForgotPasswordPage,
  GoogleCompletePage,
  LoginPage,
  RegisterPage,
  ResetPasswordPage,
} from '@/features/auth';
import {
  EnginCreatePage,
  EnginDetailPage,
  EnginEditPage,
  EnginsCatalogPage,
  MyEnginsPage,
} from '@/features/engins';
import { HomePage } from '@/features/home';
import { NavigationPreviewPage } from '@/features/navigation-preview/NavigationPreviewPage.jsx';
import {
  ProfileCreatePage,
  ProfileDetailPage,
  ProfileSelectionPage,
} from '@/features/profiles';
import { ProtectedRoute } from '@/routes/ProtectedRoute.jsx';
import { PublicRoute } from '@/routes/PublicRoute.jsx';

function PreserveQueryRedirect({ to }) {
  const { search } = useLocation();
  return <Navigate to={`${to}${search}`} replace />;
}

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
          path="/profil"
          element={<PreserveQueryRedirect to="/compte" />}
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
          path="/engins"
          element={
            <ProtectedRoute>
              <EnginsCatalogPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/engins/mes"
          element={
            <ProtectedRoute>
              <MyEnginsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/engins/nouveau"
          element={
            <ProtectedRoute>
              <EnginCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/engins/:id/modifier"
          element={
            <ProtectedRoute>
              <EnginEditPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/engins/:id"
          element={
            <ProtectedRoute>
              <EnginDetailPage />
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
          path="/connexion"
          element={<PreserveQueryRedirect to="/login" />}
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
          path="/inscription/google"
          element={
            <PublicRoute redirectTo="/profils/ajouter">
              <GoogleCompletePage />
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
