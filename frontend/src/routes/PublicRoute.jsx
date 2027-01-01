import { Navigate } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';

export function PublicRoute({ children, redirectTo = '/' }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8F7] px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div
            aria-hidden="true"
            className="h-8 w-8 rounded-full border-2 border-agro-700 border-t-transparent animate-spin"
          />
          <p className="text-sm font-medium text-slate-600">
            Vérification de votre session...
          </p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
}
