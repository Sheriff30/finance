import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';

import { Spinner } from '@components/ui';

import { Toaster } from '@components/shared';

import { useAppTranslation } from '@hooks/shared';

import { NavBar } from './NavBar';

/** The app's frame: the menu beside the page on a wide window, under it on a narrow one. */
export default function AppLayout() {
  const { t } = useAppTranslation('finance');

  return (
    <>
      <Toaster />
      <a
        href="#main"
        className="bg-ink focus-ring sr-only z-50 px-4 py-3 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('skip')}
      </a>
      <div className="desktop:flex min-h-dvh">
        <NavBar />
        <main
          id="main"
          tabIndex={-1}
          className="tablet:px-10 tablet:pt-8 tablet:pb-26.5 desktop:pb-8 mx-auto w-full max-w-375 min-w-0 grow px-4 pt-6 pb-19 outline-none"
        >
          <Suspense
            fallback={
              <div className="flex h-dvh items-center justify-center">
                <Spinner size="lg" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
          <p lang="en" dir="ltr" className="text-fg-muted mt-8 text-center text-sm">
            Made with love by Sherif Fouad
          </p>
        </main>
      </div>
      <ScrollRestoration />
    </>
  );
}
