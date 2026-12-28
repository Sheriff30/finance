import type { FC } from 'react';
import { useSearchParams } from 'react-router';

import { Conditional } from '@components/utils';

import type { Money, Transaction } from '@app-types';

import { useToday } from '@hooks/queries';

import { CaretLeft, CaretRight, FilterIcon, SearchIcon, SortIcon } from '@assets/icons';
import { CATEGORIES, PAGE_SIZE, SORTS } from '@constants';
import { byDay, cn, dollars, sorted } from '@utils';
import {
  actionButton,
  Choice,
  DeletePanel,
  Face,
  FIELD,
  MoneyGate,
  PageTitle,
  TransactionPanel,
  useFinanceText,
  usePanel,
  useSendChange,
} from '@views/finance';

const STEP =
  'type-4 focus-ring rounded-box border-border-strong flex h-10 min-w-10 cursor-pointer items-center justify-center gap-4 border px-2 transition-colors hover:bg-border-strong hover:text-white disabled:pointer-events-none disabled:opacity-40';

type TransactionsProps = { money: Money; onOpen: (transaction: Transaction) => void };

const Transactions: FC<TransactionsProps> = ({ money, onOpen }) => {
  const { t, currentLanguage: language, formatDay } = useFinanceText();
  const [params, setParams] = useSearchParams();

  const query = params.get('q') ?? '';
  const sort = SORTS.find((option) => option === params.get('sort')) ?? 'latest';
  const category = CATEGORIES.find((option) => option === params.get('category')) ?? 'all';

  /** Another list starts at its first page. */
  const handleChange = (name: string, value: string) =>
    setParams(
      (last) => {
        const next = new URLSearchParams(last);
        next.delete('page');
        if (value && value !== 'all' && value !== 'latest') next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );

  const wanted = query.trim().toLowerCase();
  const found = sorted(
    money.transactions.filter(
      (transaction) =>
        (category === 'all' || transaction.category === category) &&
        (!wanted || transaction.name.toLowerCase().includes(wanted) || Math.abs(transaction.amount).toFixed(2).includes(wanted)),
    ),
    sort,
    byDay,
  );
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(params.get('page')) || 1), pages);
  const handlePage = (next: number) =>
    setParams((last) => {
      const changed = new URLSearchParams(last);
      changed.set('page', String(next));
      return changed;
    });
  /** At most five numbers, around the open one. */
  const first = Math.max(1, Math.min(page - 2, pages - 4));
  const numbers = Array.from({ length: Math.min(5, pages) }, (_, index) => first + index);

  const sorts = SORTS.map((value) => ({ value, label: t(`sort.${value}`) }));
  const categories = [{ value: 'all', label: t('category.all') }, ...CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }))];

  return (
    <section className="rounded-card tablet:p-8 bg-white px-5 py-6">
      <div className="flex items-center justify-between gap-2">
        <div className="tablet:max-w-80 relative min-w-0 grow">
          <input
            type="search"
            value={query}
            aria-label={t('list.search')}
            placeholder={t('list.search')}
            onChange={(event) => handleChange('q', event.target.value)}
            className={cn(FIELD, 'own-direction pe-12')}
          />
          <SearchIcon className="pointer-events-none absolute end-5 top-3.75" />
        </div>
        <div className="max-tablet:hidden flex shrink-0 items-center gap-6">
          <div className="flex items-center gap-2">
            <span aria-hidden className="type-4 text-ink-soft whitespace-nowrap">
              {t('sort.label')}
            </span>
            <Choice
              label={t('sort.label')}
              options={sorts}
              value={sort}
              onChange={(next) => handleChange('sort', next)}
              className="min-w-28.5"
            />
          </div>
          <div className="flex items-center gap-2">
            <span aria-hidden className="type-4 text-ink-soft">
              {t('list.filter')}
            </span>
            <Choice
              label={t('list.filter')}
              options={categories}
              value={category}
              onChange={(next) => handleChange('category', next)}
              className="min-w-44.25"
            />
          </div>
        </div>
        <div className="tablet:hidden -me-3 flex shrink-0">
          <Choice
            label={t('sort.label')}
            icon={<SortIcon />}
            options={sorts}
            value={sort}
            onChange={(next) => handleChange('sort', next)}
          />
          <Choice
            label={t('list.filter')}
            icon={<FilterIcon />}
            options={categories}
            value={category}
            onChange={(next) => handleChange('category', next)}
          />
        </div>
      </div>

      <div
        aria-hidden
        className="type-5 text-ink-soft border-border tablet:grid-cols-row desktop:grid-cols-row-wide desktop:px-4 max-tablet:hidden mt-6 grid items-center gap-8 border-b py-3"
      >
        <span>{t('list.name')}</span>
        <span>{t('list.category')}</span>
        <span>{t('list.day')}</span>
        <span className="text-end">{t('list.amount')}</span>
      </div>

      <Conditional.If condition={found.length === 0}>
        <p className="type-4 text-ink-soft py-12 text-center">{t('list.none')}</p>
      </Conditional.If>
      <ul className="divide-border tablet:mt-2 mt-2 divide-y">
        {found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((transaction) => {
          const { id, name, avatar, category: kind, day, amount } = transaction;
          return (
            <li
              key={id}
              className="group tablet:grid-cols-row tablet:gap-8 desktop:grid-cols-row-wide desktop:px-4 max-tablet:grid-cols-phone relative grid items-center gap-x-4 gap-y-1 py-4"
            >
              <div className="max-tablet:row-span-2 flex min-w-0 items-center gap-4">
                <Face name={name} avatar={avatar} />
                <button
                  type="button"
                  aria-label={t('list.open', { name })}
                  onClick={() => onOpen(transaction)}
                  className="type-4-bold text-ink focus-ring group-hover:text-gain min-w-0 cursor-pointer truncate rounded-sm text-start transition-colors after:absolute after:inset-0"
                >
                  <bdi>{name}</bdi>
                  <span className="type-5 text-ink-soft tablet:hidden mt-1 block">{t(`category.${kind}`)}</span>
                </button>
              </div>
              <span className="type-5 text-ink-soft max-tablet:hidden">{t(`category.${kind}`)}</span>
              <time dateTime={day} className="type-5 text-ink-soft max-tablet:order-last max-tablet:text-end">
                {formatDay(day)}
              </time>
              <span className={cn('type-4-bold text-end', amount > 0 ? 'text-gain' : 'text-ink')}>
                {dollars(amount, language, { isSigned: true })}
              </span>
            </li>
          );
        })}
      </ul>

      <Conditional.If condition={pages > 1}>
        <nav aria-label={t('list.pages')} className="mt-6 flex items-center justify-between gap-2">
          <button type="button" disabled={page === 1} onClick={() => handlePage(page - 1)} className={cn(STEP, 'tablet:px-4')}>
            <CaretLeft className="rtl:-scale-x-100" />
            <span className="max-tablet:sr-only">{t('list.prev')}</span>
          </button>
          <ul className="flex gap-2">
            {numbers.map((number) => (
              <li
                key={number}
                className={cn(number !== page && Math.abs(number - page) > (page === 1 || page === pages ? 2 : 1) && 'max-tablet:hidden')}
              >
                <button
                  type="button"
                  aria-label={t('list.page', { page: number })}
                  aria-current={number === page ? 'page' : undefined}
                  onClick={() => handlePage(number)}
                  className={cn(STEP, number === page && 'bg-ink border-ink type-4-bold text-white')}
                >
                  {number}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" disabled={page === pages} onClick={() => handlePage(page + 1)} className={cn(STEP, 'tablet:px-4')}>
            <span className="max-tablet:sr-only">{t('list.next')}</span>
            <CaretRight className="rtl:-scale-x-100" />
          </button>
        </nav>
      </Conditional.If>
    </section>
  );
};

/** Money in and out: searched, sorted, filtered, ten to a page. The address keeps what was asked for. */
export default function TransactionsPage() {
  const { t } = useFinanceText();
  const today = useToday();
  const { send } = useSendChange();
  const form = usePanel<Transaction | 'new'>();
  const removal = usePanel<Transaction>();
  const editing = form.about === 'new' ? undefined : (form.about ?? undefined);

  const handleDelete = () => {
    if (!editing) return;
    form.setIsOpen(false);
    removal.open(editing);
  };
  const handleConfirm = () => {
    if (removal.about) send({ type: 'deleteTransaction', id: removal.about.id });
  };

  return (
    <>
      <PageTitle title={t('page.transactions')}>
        <button type="button" onClick={() => form.open('new')} className={actionButton()}>
          +<span className="max-tablet:sr-only ms-1">{t('list.add')}</span>
        </button>
      </PageTitle>
      <div className="mt-8">
        <MoneyGate>{(money) => <Transactions money={money} onOpen={form.open} />}</MoneyGate>
      </div>
      <TransactionPanel transaction={editing} today={today} open={form.isOpen} onOpenChange={form.setIsOpen} onDelete={handleDelete} />
      <DeletePanel
        what="transaction"
        name={removal.about?.name ?? ''}
        open={removal.isOpen}
        onOpenChange={removal.setIsOpen}
        onConfirm={handleConfirm}
      />
    </>
  );
}
