import { type FC, useState } from 'react';
import { NavLink } from 'react-router';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { BillsIcon, BudgetsIcon, FinanceLogo, FinanceMark, MinimizeIcon, OverviewIcon, PotsIcon, TransactionsIcon } from '@assets/icons';
import { SIDEBAR_STORAGE_KEY } from '@constants';
import { cn, getPersistentData, persistData } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';

const { HOME, MONEY } = FULL_ROUTES_PATH;
const ENTRIES = [
  { key: 'overview', href: HOME.INDEX, Icon: OverviewIcon },
  { key: 'transactions', href: MONEY.TRANSACTIONS, Icon: TransactionsIcon },
  { key: 'budgets', href: MONEY.BUDGETS, Icon: BudgetsIcon },
  { key: 'pots', href: MONEY.POTS, Icon: PotsIcon },
  { key: 'bills', href: MONEY.BILLS, Icon: BillsIcon },
] as const;

export const NavBar: FC = () => {
  const { t } = useAppTranslation('finance');
  const [isNarrow, setIsNarrow] = useState(() => getPersistentData<string>(SIDEBAR_STORAGE_KEY) === 'narrow');

  const handleWidth = () => {
    setIsNarrow(!isNarrow);
    try {
      persistData(SIDEBAR_STORAGE_KEY, isNarrow ? 'wide' : 'narrow');
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
  };

  return (
    <div
      className={cn(
        'bg-ink rounded-t-box desktop:rounded-none desktop:rounded-e-side desktop:sticky desktop:inset-auto desktop:top-0 desktop:h-dvh desktop:flex-col desktop:p-0 tablet:px-10 fixed inset-x-0 bottom-0 z-40 flex shrink-0 px-4 pt-2 transition-[width]',
        isNarrow ? 'desktop:w-22' : 'desktop:w-75',
      )}
    >
      <KitLink
        href={HOME.INDEX}
        aria-label={t('title')}
        className="focus-ring max-desktop:hidden mx-8 mt-10 mb-16 block h-5.5 w-fit rounded-xs text-white"
      >
        <Conditional>
          <Conditional.If condition={isNarrow}>
            <FinanceMark />
          </Conditional.If>
          <Conditional.Else>
            <FinanceLogo />
          </Conditional.Else>
        </Conditional>
      </KitLink>

      <nav aria-label={t('menu')} className="grow">
        <ul className="desktop:flex-col desktop:gap-1 tablet:gap-10.5 flex">
          {ENTRIES.map(({ key, href, Icon }) => (
            <li key={key} className="max-desktop:grow max-desktop:basis-0">
              <NavLink
                to={href}
                end={href === HOME.INDEX}
                title={isNarrow ? t(`nav.${key}`) : undefined}
                className={({ isActive }) =>
                  cn(
                    'tablet:type-5-bold desktop:type-3 focus-ring group rounded-t-box desktop:rounded-t-none desktop:rounded-e-card tablet:h-16.5 desktop:h-14 desktop:me-6 desktop:flex-row desktop:justify-start desktop:gap-4 desktop:ps-7 desktop:border-s-4 desktop:border-b-0 flex h-11 flex-col items-center justify-center gap-1 border-b-4 transition-colors',
                    isNarrow && 'desktop:me-2',
                    isActive ? 'border-gain bg-beige text-ink' : 'text-quiet hover:text-beige border-transparent',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cn('flex size-6 shrink-0 items-center justify-center', isActive && 'text-gain')}>
                      <Icon />
                    </span>
                    <span className={cn('max-tablet:sr-only whitespace-nowrap', isNarrow && 'desktop:sr-only')}>{t(`nav.${key}`)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <button
        type="button"
        onClick={handleWidth}
        aria-label={t(isNarrow ? 'expand' : 'minimize')}
        className="type-3 text-quiet hover:text-beige focus-ring max-desktop:hidden mb-14.5 flex h-14 cursor-pointer items-center gap-4 ps-8 whitespace-nowrap transition-colors"
      >
        <span
          className={cn('flex size-6 shrink-0 items-center justify-center rtl:-scale-x-100', isNarrow && '-scale-x-100 rtl:scale-x-100')}
        >
          <MinimizeIcon />
        </span>
        <span className={cn(isNarrow && 'sr-only')}>{t('minimize')}</span>
      </button>
    </div>
  );
};
