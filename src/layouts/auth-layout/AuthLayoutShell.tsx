'use client';

import { type ReactElement, type ReactNode, useEffect } from 'react';

import { Spinner } from '@components/ui';
import { LanguageSwitcher, Toaster } from '@components/shared';
import { Conditional } from '@components/utils';

import { KitLink, useKitNavigate } from '@contexts';
import { useAppTranslation, useAuth } from '@hooks/shared';

import { FinanceLogo } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';

type AuthLayoutShellProps = {
  children: ReactNode;
  /** Where a signed-in visitor goes on to: a path inside this app, without a language prefix. */
  redirectTo: string;
};

/** The sign-in pages' frame. Signed in (or just signed in): it continues to `redirectTo`, keeping the frame while the app loads. */
export function AuthLayoutShell({ children, redirectTo }: AuthLayoutShellProps): ReactElement {
  const navigate = useKitNavigate();
  const { isAuthed } = useAuth();
  const { t } = useAppTranslation('finance');

  useEffect(() => {
    if (isAuthed) navigate(redirectTo, { replace: true });
  }, [isAuthed, navigate, redirectTo]);

  return (
    <>
      <Toaster />

      <main className="auth-look bg-canvas text-fg desktop:flex-row desktop:p-5 relative flex min-h-dvh flex-col">
        <div className="bg-ink desktop:rounded-card desktop:w-140 rounded-b-box relative flex shrink-0 flex-col overflow-hidden text-white">
          <img src="/sign-in.svg" alt="" className="max-desktop:hidden absolute inset-0 size-full object-cover object-top" />
          <KitLink
            href={FULL_ROUTES_PATH.HOME.INDEX}
            aria-label={t('title')}
            className="focus-ring desktop:mx-10 desktop:mt-10 desktop:mb-0 relative mx-auto my-6 w-fit rounded-xs"
          >
            <FinanceLogo />
          </KitLink>
          <div className="max-desktop:hidden relative mt-auto p-10">
            <p className="type-1 max-w-100">{t('signIn.title')}</p>
            <p className="type-4 mt-6">{t('signIn.text')}</p>
          </div>
        </div>

        <div className="relative flex grow flex-col items-center justify-center px-4 py-16">
          <div className="absolute end-4 top-4">
            <LanguageSwitcher />
          </div>
          <div className="rounded-card tablet:p-8 flex w-full max-w-140 flex-col items-center bg-white px-5 py-6 *:max-w-none!">
            <Conditional>
              <Conditional.If condition={isAuthed}>
                <Spinner size="lg" />
              </Conditional.If>

              <Conditional.Else>{children}</Conditional.Else>
            </Conditional>
          </div>
        </div>

        <p lang="en" dir="ltr" className="text-fg-muted text-center text-sm">
          Made with love by Sherif Fouad
        </p>
      </main>
    </>
  );
}
