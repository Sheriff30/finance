import type { FC } from 'react';

import { Conditional } from '@components/utils';

import type { Money } from '@app-types';

import { useFillAccountMutation } from '@hooks/mutations';
import { useToday } from '@hooks/queries';
import { useAppTranslation, useAuth, useToast } from '@hooks/shared';

import { PotLine } from '@assets/icons';
import { balanceOf, billsOf, byDay, cn, dollars, expensesOf, incomeOf, potsTotal } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import { actionButton, BalancePanel, Donut, Face, MoneyGate, More, PageTitle, Tagged, useFinanceText, usePanel } from '@views/finance';

const { MONEY } = FULL_ROUTES_PATH;
const CARD = 'rounded-card bg-white px-5 py-6 tablet:p-8';
const total = (bills: { amount: number }[]) => bills.reduce((sum, { amount }) => sum + amount, 0);

const Overview: FC<{ money: Money }> = ({ money }) => {
  const { t, currentLanguage: language, formatDay } = useFinanceText();
  const { isAuthed } = useAuth();
  const { toast } = useToast();
  const today = useToday();
  const balancePanel = usePanel<true>();
  const fill = useFillAccountMutation();

  const { transactions, budgets, pots, opening } = money;
  const balance = balanceOf(money);
  const bills = billsOf(transactions, today);
  const unpaid = bills.filter(({ status }) => status !== 'paid');
  const isNew = isAuthed && !opening && !transactions.length && !budgets.length && !pots.length;

  const handleBalance = () => balancePanel.open(true);
  const handleFill = () => fill.mutate(undefined, { onError: () => toast({ title: t('failed.change'), tone: 'danger' }) });

  const sums = [
    { key: 'income', amount: incomeOf(transactions) },
    { key: 'expenses', amount: expensesOf(transactions) },
  ] as const;
  const billLines = [
    { key: 'paid', amount: total(bills) - total(unpaid), color: 'border-theme-green' },
    { key: 'upcoming', amount: total(unpaid), color: 'border-theme-yellow' },
    { key: 'soon', amount: total(unpaid.filter(({ status }) => status === 'soon')), color: 'border-theme-cyan' },
  ] as const;

  return (
    <>
      <Conditional.If condition={isNew}>
        <section className="rounded-card mb-8 bg-white p-8">
          <h2 className="type-2 text-ink">{t('start.title')}</h2>
          <p className="type-4 text-ink-soft mt-2">{t('start.text')}</p>
          <div className="mt-5 flex flex-wrap gap-4">
            <button type="button" onClick={handleBalance} className={actionButton()}>
              {t('start.own')}
            </button>
            <button type="button" disabled={fill.isPending} onClick={handleFill} className={actionButton({ look: 'beige' })}>
              {t('start.sample')}
            </button>
          </div>
        </section>
      </Conditional.If>

      <dl className="tablet:grid-cols-3 tablet:gap-6 grid gap-3">
        <div className="bg-ink rounded-card relative px-6 py-6 text-white">
          <dt className="type-4">{t('overview.balance')}</dt>
          <dd className="type-1 mt-3">{dollars(balance, language)}</dd>
          <dd className="absolute end-4 top-3">
            <button
              type="button"
              aria-label={t('overview.setBalanceLabel')}
              onClick={handleBalance}
              className="type-5 text-quiet focus-ring flex min-h-10 cursor-pointer items-center rounded-sm px-2 transition-colors hover:text-white"
            >
              {t('overview.setBalance')}
            </button>
          </dd>
        </div>
        {sums.map(({ key, amount }) => (
          <div key={key} className="rounded-card bg-white px-6 py-6">
            <dt className="type-4 text-ink-soft">{t(`overview.${key}`)}</dt>
            <dd className="type-1 text-ink mt-3">{dollars(amount, language)}</dd>
          </div>
        ))}
      </dl>

      <div className="desktop:grid-cols-overview tablet:gap-6 mt-8 grid items-start gap-4">
        <div className="tablet:gap-6 flex min-w-0 flex-col gap-4">
          <section aria-labelledby="pots" className={CARD}>
            <div className="flex items-center justify-between gap-4">
              <h2 id="pots" className="type-2 text-ink">
                {t('page.pots')}
              </h2>
              <More href={MONEY.POTS} label={t('overview.details')} title={t('overview.detailsOf', { name: t('page.pots') })} />
            </div>
            <div className="tablet:max-desktop:flex wide:flex mt-5 items-center gap-5">
              <div className="bg-beige rounded-card tablet:max-desktop:w-61.75 wide:w-61.75 flex h-27.5 shrink-0 items-center gap-4 px-4">
                <span className="text-gain flex size-10 shrink-0 items-center justify-center">
                  <PotLine />
                </span>
                <p>
                  <span className="type-4 text-ink-soft block">{t('overview.totalSaved')}</span>
                  <span className="type-1 text-ink mt-2.75 block">{dollars(potsTotal(pots), language, { isWhole: true })}</span>
                </p>
              </div>
              <Conditional>
                <Conditional.If condition={pots.length === 0}>
                  <p className="type-4 text-ink-soft max-tablet:mt-5">{t('overview.noPots')}</p>
                </Conditional.If>
                <Conditional.Else>
                  <ul className="max-tablet:mt-5 desktop:max-wide:mt-5 grid min-w-0 grow grid-flow-col grid-cols-2 grid-rows-2 gap-4">
                    {pots.slice(0, 4).map(({ id, name, total: saved, theme }) => (
                      <li key={id} className="min-w-0">
                        <Tagged theme={theme} label={name} value={dollars(saved, language, { isWhole: true })} />
                      </li>
                    ))}
                  </ul>
                </Conditional.Else>
              </Conditional>
            </div>
          </section>

          <section aria-labelledby="transactions" className={CARD}>
            <div className="flex items-center justify-between gap-4">
              <h2 id="transactions" className="type-2 text-ink">
                {t('page.transactions')}
              </h2>
              <More href={MONEY.TRANSACTIONS} label={t('overview.viewAll')} />
            </div>
            <Conditional.If condition={transactions.length === 0}>
              <p className="type-4 text-ink-soft mt-5">{t('overview.noTransactions')}</p>
            </Conditional.If>
            <ul className="divide-border mt-3 divide-y empty:hidden">
              {transactions
                .toSorted(byDay)
                .slice(0, 5)
                .map(({ id, name, avatar, day, amount }) => (
                  <li key={id} className="flex items-center justify-between gap-4 py-5 last:pb-0">
                    <div className="flex min-w-0 items-center gap-4">
                      <Face name={name} avatar={avatar} />
                      <span className="type-4-bold text-ink truncate">
                        <bdi>{name}</bdi>
                      </span>
                    </div>
                    <p className="shrink-0 text-end">
                      <span className={cn('type-4-bold block', amount > 0 ? 'text-gain' : 'text-ink')}>
                        {dollars(amount, language, { isSigned: true })}
                      </span>
                      <span className="type-5 text-ink-soft mt-2 block">{formatDay(day)}</span>
                    </p>
                  </li>
                ))}
            </ul>
          </section>
        </div>

        <div className="tablet:gap-6 flex min-w-0 flex-col gap-4">
          <section aria-labelledby="budgets" className={CARD}>
            <div className="flex items-center justify-between gap-4">
              <h2 id="budgets" className="type-2 text-ink">
                {t('page.budgets')}
              </h2>
              <More href={MONEY.BUDGETS} label={t('overview.details')} title={t('overview.detailsOf', { name: t('page.budgets') })} />
            </div>
            <div className="max-tablet:flex-col desktop:max-wide:flex-col desktop:min-h-75.5 mt-5 flex items-center gap-4">
              <Donut budgets={budgets} transactions={transactions} today={today} className="max-tablet:my-5 tablet:max-desktop:mx-auto" />
              <Conditional>
                <Conditional.If condition={budgets.length === 0}>
                  <p className="type-4 text-ink-soft">{t('overview.noBudgets')}</p>
                </Conditional.If>
                <Conditional.Else>
                  <ul className="max-tablet:grid-cols-2 max-tablet:self-stretch desktop:max-wide:grid-cols-2 desktop:max-wide:self-stretch grid gap-4">
                    {budgets.slice(0, 4).map(({ id, category, maximum, theme }) => (
                      <li key={id}>
                        <Tagged theme={theme} label={t(`category.${category}`)} value={dollars(maximum, language)} />
                      </li>
                    ))}
                  </ul>
                </Conditional.Else>
              </Conditional>
            </div>
          </section>

          <section aria-labelledby="bills" className={CARD}>
            <div className="flex items-center justify-between gap-4">
              <h2 id="bills" className="type-2 text-ink">
                {t('page.bills')}
              </h2>
              <More href={MONEY.BILLS} label={t('overview.details')} title={t('overview.detailsOf', { name: t('page.bills') })} />
            </div>
            <dl className="mt-8 flex flex-col gap-3">
              {billLines.map(({ key, amount, color }) => (
                <div key={key} className={cn('bg-beige rounded-box flex items-center justify-between border-s-4 py-5 ps-3 pe-4', color)}>
                  <dt className="type-4 text-ink-soft">{t(`overview.${key}`)}</dt>
                  <dd className="type-4-bold text-ink">{dollars(amount, language)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>

      <BalancePanel balance={balance} open={balancePanel.isOpen} onOpenChange={balancePanel.setIsOpen} />
    </>
  );
};

/** Everything at a glance. */
export default function OverviewPage() {
  const { t } = useAppTranslation('finance');

  return (
    <>
      <PageTitle title={t('page.overview')} />
      <div className="mt-8">
        <MoneyGate>{(money) => <Overview money={money} />}</MoneyGate>
      </div>
    </>
  );
}
