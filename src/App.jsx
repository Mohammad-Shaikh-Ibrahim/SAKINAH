import { LocaleProvider } from '@/shared/i18n/LocaleProvider';
import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { AppProviders } from './app/providers/AppProviders';
import { router } from './app/router/router';
import { ErrorBoundary } from './shared/ui/ErrorBoundary';

function App() {
  return (
    <LocaleProvider>
      <ErrorBoundary>
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>
      </ErrorBoundary>
    </LocaleProvider>
  );
}

export default App;
