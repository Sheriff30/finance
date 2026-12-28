import type { CATEGORIES, SORTS, THEMES } from '@constants';

export type Category = (typeof CATEGORIES)[number];
export type Theme = (typeof THEMES)[number];
export type Sort = (typeof SORTS)[number];

export type Transaction = {
  id: string;
  name: string;
  /** A picture in `public/avatars`; none shows the name's first letters. */
  avatar: string | null;
  category: Category;
  /** `yyyy-MM-dd` */
  day: string;
  /** Below zero for money spent. */
  amount: number;
  isRecurring: boolean;
};

export type Budget = { id: string; category: Category; maximum: number; theme: Theme };

export type Pot = { id: string; name: string; target: number; total: number; theme: Theme };

/** Everything a person keeps here. `opening` is what they had before the first transaction. Transactions come newest first. */
export type Money = { opening: number; transactions: Transaction[]; budgets: Budget[]; pots: Pot[] };

/** Everything that can be done to it. */
export type MoneyChange =
  | { type: 'saveTransaction'; transaction: Transaction }
  | { type: 'deleteTransaction'; id: string }
  | { type: 'saveBudget'; budget: Budget }
  | { type: 'deleteBudget'; id: string }
  /** A pot's money only moves through `movePotMoney`. */
  | { type: 'savePot'; pot: Omit<Pot, 'total'> }
  /** Above zero into the pot, below zero back out of it. */
  | { type: 'movePotMoney'; id: string; amount: number }
  | { type: 'deletePot'; id: string }
  /** What there is right now, pots aside. */
  | { type: 'setBalance'; amount: number };

/** Where the numbers live: the account's database, or a visitor's own browser. */
export type MoneyStore = {
  get: () => Promise<Money>;
  change: (change: MoneyChange) => Promise<void>;
};

export type Bill = {
  id: string;
  name: string;
  avatar: string | null;
  dayOfMonth: number;
  amount: number;
  status: 'paid' | 'soon' | 'later';
};
