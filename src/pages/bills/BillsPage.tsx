import { type FC, useState } from 'react';

import { Conditional } from '@components/utils';

import type { Money } from '@app-types';

import { useToday } from '@hooks/queries';

import { BillLine, DueIcon, PaidIcon, SearchIcon, SortIcon } from '@assets/icons';
import { SORTS } from '@constants';
import { billsOf, cn, dollars, sorted } from '@utils';
import { Choice, Face, FIELD, MoneyGate, PageTitle, useFinanceText } from '@views/finance';

const total = (bills: { amount: number }[]) => bills.reduce((sum, { amount }) => sum + amount, 0);

const Bills: FC<{ money: Money }> = ({ money }) => {
  const { t, currentLanguage: language, formatOrdinal } = useFinanceText();
  const today = useToday();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<(typeof SORTS)[number]>('latest');

  const bills = billsOf(money.transactions, today);
  const paid = bills.filter(({ status }) => status === 'paid');
  const upcoming = bills.filter(({ status }) => status !== 'paid');
  const soon = bills.filter(({ status }) => status === 'soon');
  const found = sorted(
    bills.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase())),
    sort,
    // "Latest" is the earliest in the month, as the design has it.
    (a, b) => a.dayOfMonth - b.dayOfMonth,
  );

  const summary = [
    { key: 'paid', list: paid },
    { key: 'upcoming', list: upcoming },
    { key: 'soon', list: soon },
  ] as const;
  const sorts = SORTS.map((value) => ({ value, label: t(`sort.${value}`) }));
  const handleSort = (next: string) => setSort(SORTS.find((option) => option === next) ?? 'latest');

  return (
    <div className="desktop:grid-cols-bills tablet:gap-6 grid items-start gap-3">
      <div className="tablet:max-desktop:grid-cols-2 tablet:gap-6 grid min-w-0 gap-3">
        <section className="bg-ink rounded-card max-tablet:flex max-tablet:items-center max-tablet:gap-5 p-6 text-white">
          <span className="flex size-10 shrink-0 items-center justify-center">
            <BillLine />
          </span>
          <p className="tablet:mt-8">
            <span className="type-4 block">{t('bill.total')}</span>
            <span className="type-1 mt-2.75 block">{dollars(total(bills), language)}</span>
          </p>
        </section>
        <section aria-labelledby="summary" className="rounded-card bg-white p-5">
          <h2 id="summary" className="type-3 text-ink">
            {t('bill.summary')}
          </h2>
          <dl className="divide-ink-soft/15 mt-1 divide-y">
            {summary.map(({ key, list }) => (
              <div key={key} className={cn('flex justify-between gap-4 py-4 last:pb-0', key === 'soon' ? 'text-danger' : 'text-ink')}>
                <dt className={cn('type-5', key !== 'soon' && 'text-ink-soft')}>{t(`overview.${key}`)}</dt>
                <dd className="type-5-bold">
                  {list.length} ({dollars(total(list), language)})
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section className="rounded-card tablet:p-8 min-w-0 bg-white px-5 py-6">
        <div className="flex items-center justify-between gap-2">
          <div className="tablet:max-w-80 relative min-w-0 grow">
            <input
              type="search"
              value={query}
              aria-label={t('bill.search')}
              placeholder={t('bill.search')}
              onChange={(event) => setQuery(event.target.value)}
              className={cn(FIELD, 'own-direction pe-12')}
            />
            <SearchIcon className="pointer-events-none absolute end-5 top-3.75" />
          </div>
          <div className="max-tablet:hidden flex items-center gap-2">
            <span aria-hidden className="type-4 text-ink-soft whitespace-nowrap">
              {t('sort.label')}
            </span>
            <Choice label={t('sort.label')} options={sorts} value={sort} onChange={handleSort} className="min-w-28.5" />
          </div>
          <div className="tablet:hidden -me-3">
            <Choice label={t('sort.label')} icon={<SortIcon />} options={sorts} value={sort} onChange={handleSort} />
          </div>
        </div>

        <div
          aria-hidden
          className="type-5 text-ink-soft border-border tablet:grid-cols-bill desktop:grid-cols-bill-wide desktop:px-4 max-tablet:hidden mt-6 grid gap-8 border-b py-3"
        >
          <span>{t('bill.title')}</span>
          <span>{t('bill.due')}</span>
          <span className="text-end">{t('bill.amount')}</span>
        </div>
        <Conditional.If condition={found.length === 0}>
          <p className="type-4 text-ink-soft py-12 text-center">{t(bills.length ? 'bill.none' : 'bill.empty')}</p>
        </Conditional.If>
        <ul className="divide-border mt-1 divide-y">
          {found.map(({ id, name, avatar, dayOfMonth, amount, status }) => (
            <li
              key={id}
              className="tablet:grid-cols-bill tablet:gap-8 desktop:grid-cols-bill-wide desktop:px-4 grid grid-cols-2 items-center gap-y-2 py-5 last:pb-0"
            >
              <span className="max-tablet:col-span-2 flex min-w-0 items-center gap-4">
                <Face name={name} avatar={avatar} isSmall />
                <span className="type-4-bold text-ink truncate">
                  <bdi>{name}</bdi>
                </span>
              </span>
              <span className={cn('type-5 flex items-center gap-2', status === 'paid' ? 'text-gain' : 'text-ink-soft')}>
                {t('bill.monthly', { day: formatOrdinal(dayOfMonth) })}
                <Conditional.If condition={status === 'paid'}>
                  <PaidIcon className="text-gain" />
                  <span className="sr-only">{t('bill.paid')}</span>
                </Conditional.If>
                <Conditional.If condition={status === 'soon'}>
                  <DueIcon className="text-danger" />
                  <span className="sr-only">{t('bill.soon')}</span>
                </Conditional.If>
              </span>
              <span className={cn('type-4-bold text-end', status === 'soon' ? 'text-danger' : 'text-ink')}>
                {dollars(amount, language)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

/** What comes every month: paid, due soon, or still to come. */
export default function BillsPage() {
  const { t } = useFinanceText();

  return (
    <>
      <PageTitle title={t('page.bills')} />
      <div className="mt-8">
        <MoneyGate>{(money) => <Bills money={money} />}</MoneyGate>
      </div>
    </>
  );
}
