import type { FC } from 'react';

import type { Theme } from '@app-types';

import { themeColor } from '@utils';

type TaggedProps = { theme: Theme | null; label: string; value: string };

/** A name and an amount, with their colour down the side. */
export const Tagged: FC<TaggedProps> = ({ theme, label, value }) => (
  <div className="flex min-w-0 gap-4">
    <span aria-hidden className="bg-beige w-1 shrink-0 rounded-full" style={theme ? { background: themeColor(theme) } : undefined} />
    <div className="min-w-0">
      <p className="type-5 text-ink-soft truncate">{label}</p>
      <p className="type-4-bold text-ink mt-1">{value}</p>
    </div>
  </div>
);
