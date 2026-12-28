import type { Bill, Category, Money, MoneyChange, Pot, Sort, Theme, Transaction } from '@app-types';
import { LANGUAGES, SOON } from '@constants';

import { formatMoney } from './formatMoney';
import { toLatinDigits } from './toLatinDigits';

/** Sums are kept to the cent: 0.1 + 0.2 is 0.3 here. */
const toCents = (amount: number) => Math.round(amount * 100);
const sum = (amounts: number[]) => amounts.reduce((total, amount) => total + toCents(amount), 0) / 100;

export const potsTotal = (pots: Pot[]) => sum(pots.map(({ total }) => total));

/** What there is to spend: money in a pot is set aside. */
export const balanceOf = ({ opening, transactions, pots }: Money) =>
  sum([opening, ...transactions.map(({ amount }) => amount), -potsTotal(pots)]);

export const incomeOf = (transactions: Transaction[]) => sum(transactions.filter(({ amount }) => amount > 0).map(({ amount }) => amount));
export const expensesOf = (transactions: Transaction[]) =>
  sum(transactions.filter(({ amount }) => amount < 0).map(({ amount }) => -amount));

const monthOf = (day: string) => day.slice(0, 7);

/** Spent on a category in today's month. What came back in is taken off. */
export const spentOn = (transactions: Transaction[], category: Category, today: string) =>
  Math.max(
    0,
    sum(
      transactions
        .filter((transaction) => transaction.category === category && monthOf(transaction.day) === monthOf(today))
        .map(({ amount }) => -amount),
    ),
  );

/** One bill to a name, from its latest payment. Paid if that was this month. */
export const billsOf = (transactions: Transaction[], today: string): Bill[] => {
  const latest = new Map<string, Transaction>();
  for (const transaction of transactions) {
    if (!transaction.isRecurring || transaction.amount >= 0) continue;
    const other = latest.get(transaction.name);
    if (!other || transaction.day > other.day) latest.set(transaction.name, transaction);
  }
  const dayToday = Number(today.slice(8));
  return [...latest.values()].map(({ id, name, avatar, day, amount }) => {
    const dayOfMonth = Number(day.slice(8));
    const isPaid = monthOf(day) >= monthOf(today);
    return { id, name, avatar, dayOfMonth, amount: -amount, status: isPaid ? 'paid' : dayOfMonth <= dayToday + SOON ? 'soon' : 'later' };
  });
};

type Sortable = { name: string; amount: number };

/** In the order asked for; `byTime` puts the latest first. */
export const sorted = <T extends Sortable>(items: T[], sort: Sort, byTime: (a: T, b: T) => number): T[] => {
  switch (sort) {
    case 'latest':
      return items.toSorted(byTime);
    case 'oldest':
      return items.toSorted(byTime).toReversed();
    case 'a-to-z':
      return items.toSorted((a, b) => a.name.localeCompare(b.name));
    case 'z-to-a':
      return items.toSorted((a, b) => b.name.localeCompare(a.name));
    case 'highest':
      return items.toSorted((a, b) => b.amount - a.amount);
    case 'lowest':
      return items.toSorted((a, b) => a.amount - b.amount);
  }
};

export const byDay = (a: Transaction, b: Transaction) => b.day.localeCompare(a.day);

const put = <T extends { id: string }>(items: T[], item: T, isFirst = false) => {
  if (items.some(({ id }) => id === item.id)) return items.map((other) => (other.id === item.id ? item : other));
  return isFirst ? [item, ...items] : [...items, item];
};
const drop = <T extends { id: string }>(items: T[], id: string) => items.filter((item) => item.id !== id);

/** What a change does. The demo keeps the answer; an account shows it while the database does the same. */
export const applyChange = (money: Money, change: MoneyChange): Money => {
  switch (change.type) {
    case 'saveTransaction':
      return { ...money, transactions: put(money.transactions, change.transaction, true) };
    case 'deleteTransaction':
      return { ...money, transactions: drop(money.transactions, change.id) };
    case 'saveBudget':
      return { ...money, budgets: put(money.budgets, change.budget) };
    case 'deleteBudget':
      return { ...money, budgets: drop(money.budgets, change.id) };
    case 'savePot': {
      const total = money.pots.find(({ id }) => id === change.pot.id)?.total ?? 0;
      return { ...money, pots: put(money.pots, { ...change.pot, total }) };
    }
    case 'movePotMoney':
      return {
        ...money,
        pots: money.pots.map((pot) => (pot.id === change.id ? { ...pot, total: sum([pot.total, change.amount]) } : pot)),
      };
    case 'deletePot':
      return { ...money, pots: drop(money.pots, change.id) };
    case 'setBalance':
      return { ...money, opening: sum([money.opening, change.amount, -balanceOf(money)]) };
  }
};

/** `$1,234.50`, the same way round inside an Arabic sentence. */
export const dollars = (amount: number, language: string, options: { isWhole?: boolean; isSigned?: boolean } = {}) => {
  const { isWhole = false, isSigned = false } = options;
  const digits = isWhole ? { minimumFractionDigits: 0, maximumFractionDigits: Number.isInteger(amount) ? 0 : 2 } : {};
  const text = `${isSigned && amount > 0 ? '+' : ''}${formatMoney(amount, LANGUAGES.EN, { currency: 'USD', ...digits })}`;
  return language === LANGUAGES.AR ? `\u2066${text}\u2069` : text;
};

/** A typed amount, or null when it isn't one. Arabic digits and separators count. */
export const parseAmount = (text: string): number | null => {
  const digits = toLatinDigits(text)
    .replace(/[,\u066c\s$]/g, '')
    .replace('\u066b', '.');
  return /^\d+(\.\d{0,2})?$/.test(digits) ? Number(digits) : null;
};

/** How far along, cut short rather than rounded up: 66.6%, and never 100% too early. */
export const percentOf = (part: number, whole: number) => {
  const percent = whole > 0 ? (part / whole) * 100 : 0;
  const step = percent < 10 ? 100 : 10;
  const cut = Math.floor(percent * step + 1e-9) / step;
  return `${cut.toFixed(Math.max(1, (String(cut).split('.')[1] ?? '').length))}%`;
};

/** Changes by itself with the design's tokens. */
export const themeColor = (theme: Theme) => `var(--color-theme-${theme})`;
