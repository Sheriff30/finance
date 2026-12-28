import type { FC, ReactNode } from 'react';

import { Spinner } from '@components/ui';

import type { Money } from '@app-types';

import { useMoneyQuery } from '@hooks/queries';
import { useAppTranslation } from '@hooks/shared';

import { actionButton } from './actionButton';

/** Waits for the numbers, then hands them to the page. */
export const MoneyGate: FC<{ children: (money: Money) => ReactNode }> = ({ children }) => {
  const { t } = useAppTranslation('finance');
  const { data, isError, refetch } = useMoneyQuery();

  if (data) return children(data);
  if (isError) {
    return (
      <div className="rounded-card flex flex-col items-start gap-5 bg-white p-8">
        <p className="type-3 text-ink">{t('failed.title')}</p>
        <button type="button" onClick={() => void refetch()} className={actionButton()}>
          {t('failed.retry')}
        </button>
      </div>
    );
  }
  return <Spinner size="lg" className="mx-auto my-32" />;
};
