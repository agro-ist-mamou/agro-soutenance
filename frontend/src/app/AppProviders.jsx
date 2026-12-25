import { BrowserRouter } from 'react-router';
import { AuthProvider } from '@/contexts/AuthContext.jsx';

export function AppProviders({ children }) {
  return (
    <BrowserRouter>
      <AuthProvider>{children}</AuthProvider>
    </BrowserRouter>
  );
}
