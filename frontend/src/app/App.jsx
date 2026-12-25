import { ErrorBoundary } from '@/components/feedback/ErrorBoundary.jsx';
import { AppProviders } from './AppProviders.jsx';
import { AppRouter } from './router.jsx';

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </ErrorBoundary>
  );
}

export default App;
