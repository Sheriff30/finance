import type { FC } from 'react';

import type { Budget, Transaction } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { cn, dollars, spentOn, themeColor } from '@utils';

type DonutProps = { budgets: Budget[]; transactions: Transaction[]; today: string; className?: string };

/** The budgets as a ring, each as wide as its share of the limit, with what is spent in the middle. */
export const Donut: FC<DonutProps> = ({ budgets, transactions, today, className }) => {
  const { t, currentLanguage: language } = useAppTranslation('finance');
  const limit = budgets.reduce((sum, { maximum }) => sum + maximum, 0);
  const spent = budgets.reduce((sum, { category }) => sum + spentOn(transactions, category, today), 0);

  const slices = budgets.map(({ theme, maximum }, index) => {
    const before = budgets.slice(0, index).reduce((sum, budget) => sum + budget.maximum, 0);
    return `${themeColor(theme)} ${(before / limit) * 100}% ${((before + maximum) / limit) * 100}%`;
  });

  return (
    <div className={cn('relative flex size-60 shrink-0 items-center justify-center', className)}>
      <div
        aria-hidden
        className="donut bg-beige absolute inset-0"
        style={slices.length ? { background: `conic-gradient(${slices.join(', ')})` } : undefined}
      />
      <p className="relative text-center">
        <span className="type-1 text-ink block">{dollars(Math.trunc(spent), language, { isWhole: true })}</span>
        <span className="type-5 text-ink-soft mt-2 block">
          {t('overview.limit', { amount: dollars(limit, language, { isWhole: true }) })}
        </span>
      </p>
    </div>
  );
};
