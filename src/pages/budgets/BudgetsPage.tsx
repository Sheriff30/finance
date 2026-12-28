import type { FC } from 'react';

import { Conditional } from '@components/utils';

import type { Budget, Money } from '@app-types';

import { useMoneyQuery, useToday } from '@hooks/queries';

import { CATEGORIES } from '@constants';
import { byDay, dollars, spentOn, themeColor } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import {
  actionButton,
  BudgetPanel,
  DeletePanel,
  Donut,
  Face,
  MoneyGate,
  More,
  MoreMenu,
  PageTitle,
  Tagged,
  useFinanceText,
  usePanel,
  useSendChange,
} from '@views/finance';

type BudgetsProps = { money: Money; onEdit: (budget: Budget) => void; onDelete: (budget: Budget) => void };

const Budgets: FC<BudgetsProps> = ({ money: { budgets, transactions }, onEdit, onDelete }) => {
  const { t, currentLanguage: language, formatDay } = useFinanceText();
  const today = useToday();

  if (!budgets.length) return <p className="type-4 text-ink-soft rounded-card bg-white p-8">{t('budget.none')}</p>;

  return (
    <div className="desktop:grid-cols-budgets grid items-start gap-6">
      <section
        aria-labelledby="summary"
        className="rounded-card tablet:p-8 tablet:max-desktop:flex min-w-0 items-center gap-8 bg-white px-5 py-6"
      >
        <Donut budgets={budgets} transactions={transactions} today={today} className="mx-auto my-5" />
        <div className="desktop:mt-8 tablet:max-desktop:mt-0 mt-8 grow">
          <h2 id="summary" className="type-2 text-ink">
            {t('budget.summary')}
          </h2>
          <ul className="divide-border mt-2 divide-y">
            {budgets.map(({ id, category, maximum, theme }) => (
              <li key={id} className="flex items-center justify-between gap-3 py-4 last:pb-0">
                <span className="type-4 text-ink-soft flex min-w-0 items-center gap-4">
                  <span aria-hidden className="h-5.25 w-1 shrink-0 rounded-full" style={{ background: themeColor(theme) }} />
                  <span className="truncate">{t(`category.${category}`)}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="type-3 text-ink">{dollars(spentOn(transactions, category, today), language)}</span>
                  <span className="type-5 text-ink-soft">{t('budget.of', { amount: dollars(maximum, language) })}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ul className="flex min-w-0 flex-col gap-6">
        {budgets.map((budget) => {
          const { id, category, maximum, theme } = budget;
          const name = t(`category.${category}`);
          const spent = spentOn(transactions, category, today);
          const latest = transactions
            .filter((transaction) => transaction.category === category && transaction.amount < 0)
            .toSorted(byDay)
            .slice(0, 3);
          return (
            <li key={id} className="rounded-card tablet:p-8 bg-white px-5 py-6">
              <div className="flex h-6 items-center justify-between gap-4">
                <h2 className="type-2 text-ink flex min-w-0 items-center gap-4">
                  <span aria-hidden className="size-4 shrink-0 rounded-full" style={{ background: themeColor(theme) }} />
                  <span className="truncate">{name}</span>
                </h2>
                <MoreMenu
                  label={t('budget.menu', { name })}
                  edit={t('budget.edit')}
                  remove={t('budget.delete')}
                  onEdit={() => onEdit(budget)}
                  onRemove={() => onDelete(budget)}
                />
              </div>
              <p className="type-4 text-ink-soft mt-5">{t('budget.maximum', { amount: dollars(maximum, language) })}</p>
              <div aria-hidden className="bg-beige mt-4 h-8 rounded-sm p-1">
                <div
                  className="fill-bar h-full rounded-sm"
                  style={{ width: `${Math.min(spent / maximum, 1) * 100}%`, background: themeColor(theme) }}
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <Tagged theme={theme} label={t('budget.spent')} value={dollars(spent, language)} />
                <Tagged theme={null} label={t('budget.remaining')} value={dollars(Math.max(maximum - spent, 0), language)} />
              </div>
              <div className="bg-beige rounded-card tablet:p-5 mt-5 p-4">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="type-3 text-ink">{t('budget.latest')}</h3>
                  <More
                    href={`${FULL_ROUTES_PATH.MONEY.TRANSACTIONS}?category=${category}`}
                    label={t('budget.seeAll')}
                    title={t('budget.seeAllOf', { name })}
                  />
                </div>
                <Conditional.If condition={latest.length === 0}>
                  <p className="type-5 text-ink-soft mt-4">{t('budget.nothing')}</p>
                </Conditional.If>
                <ul className="divide-ink-soft/15 mt-2 divide-y empty:hidden">
                  {latest.map((transaction) => (
                    <li key={transaction.id} className="flex items-center justify-between gap-4 py-3 last:pb-0">
                      <div className="flex min-w-0 items-center gap-4">
                        <span className="max-tablet:hidden">
                          <Face name={transaction.name} avatar={transaction.avatar} isSmall />
                        </span>
                        <span className="type-5-bold text-ink truncate">
                          <bdi>{transaction.name}</bdi>
                        </span>
                      </div>
                      <p className="shrink-0 text-end">
                        <span className="type-5-bold text-ink block">{dollars(transaction.amount, language)}</span>
                        <span className="type-5 text-ink-soft mt-1 block">{formatDay(transaction.day)}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

/** How this month's spending sits inside the limits set for it. */
export default function BudgetsPage() {
  const { t } = useFinanceText();
  const { data } = useMoneyQuery();
  const { send } = useSendChange();
  const form = usePanel<Budget | 'new'>();
  const removal = usePanel<Budget>();
  const budgets = data?.budgets ?? [];

  const handleConfirm = () => {
    if (removal.about) send({ type: 'deleteBudget', id: removal.about.id });
  };

  return (
    <>
      <PageTitle title={t('page.budgets')}>
        <button
          type="button"
          disabled={!data || budgets.length === CATEGORIES.length}
          onClick={() => form.open('new')}
          className={actionButton()}
        >
          + {t('budget.add')}
        </button>
      </PageTitle>
      <div className="mt-8">
        <MoneyGate>{(money) => <Budgets money={money} onEdit={form.open} onDelete={removal.open} />}</MoneyGate>
      </div>
      <BudgetPanel
        budgets={budgets}
        budget={form.about === 'new' ? undefined : (form.about ?? undefined)}
        open={form.isOpen}
        onOpenChange={form.setIsOpen}
      />
      <DeletePanel
        what="budget"
        name={removal.about ? t(`category.${removal.about.category}`) : ''}
        open={removal.isOpen}
        onOpenChange={removal.setIsOpen}
        onConfirm={handleConfirm}
      />
    </>
  );
}
