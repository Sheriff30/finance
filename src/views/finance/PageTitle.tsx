import type { FC, ReactNode } from 'react';

import { AccountMenu } from './AccountMenu';

/** The page's name, what can be added to it, and whose numbers these are. */
export const PageTitle: FC<{ title: string; children?: ReactNode }> = ({ title, children }) => (
  <header className="tablet:min-h-14 flex min-h-10 items-center justify-between gap-3">
    <h1 className="type-1 text-ink min-w-0">{title}</h1>
    <div className="flex shrink-0 items-center gap-3">
      <AccountMenu />
      {children}
    </div>
  </header>
);
