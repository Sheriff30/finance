import type { FC } from 'react';

import { Conditional } from '@components/utils';

import type { Theme } from '@app-types';

import { cn, themeColor } from '@utils';

type FaceProps = { name: string; avatar: string | null; isSmall?: boolean };

/** Dark enough for white letters. */
const STRONG: Theme[] = ['green', 'navy', 'red', 'brown', 'magenta'];

/** The same name always gets the same colour. */
const colorOf = (name: string) => {
  const total = [...name].reduce((sum, letter) => sum + (letter.codePointAt(0) ?? 0), 0);
  return themeColor(STRONG[total % STRONG.length] ?? 'green');
};

/** Who a transaction was with: their picture, or their first letters. */
export const Face: FC<FaceProps> = ({ name, avatar, isSmall = false }) => {
  const size = isSmall ? 'size-8' : 'size-10';
  const letters = name
    .split(/\s+/)
    .slice(0, 2)
    .map(([first]) => first)
    .join('');

  return (
    <Conditional>
      <Conditional.If condition={!!avatar}>
        <img src={`/avatars/${avatar}.jpg`} alt="" width={40} height={40} loading="lazy" className={cn(size, 'shrink-0 rounded-full')} />
      </Conditional.If>
      <Conditional.Else>
        <span
          aria-hidden
          className={cn(size, 'type-5-bold flex shrink-0 items-center justify-center rounded-full text-white uppercase')}
          style={{ background: colorOf(name) }}
        >
          {letters}
        </span>
      </Conditional.Else>
    </Conditional>
  );
};
