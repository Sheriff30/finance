import type { FC } from 'react';

import { KitLink } from '@contexts';

import { CaretRight } from '@assets/icons';

type MoreProps = { href: string; label: string; title?: string };

/** A quiet link on to the whole story. */
export const More: FC<MoreProps> = ({ href, label, title }) => (
  <KitLink
    href={href}
    aria-label={title}
    className="type-4 text-ink-soft hover:text-ink focus-ring flex shrink-0 items-center gap-3 rounded-sm transition-colors"
  >
    {label}
    <CaretRight className="rtl:-scale-x-100" />
  </KitLink>
);
