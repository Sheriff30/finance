import type { Category, Money, MoneyChange, MoneyStore, Theme } from '@app-types';

// Loaded once someone signs in: a visitor trying the app never downloads Supabase.
const database = async () => (await import('@api/config/SupabaseClient')).supabase;

const send = async (change: MoneyChange) => {
  const db = await database();
  switch (change.type) {
    case 'saveTransaction': {
      const { id, isRecurring, ...rest } = change.transaction;
      return db.rpc('save_transaction', { transaction_id: id, is_recurring: isRecurring, ...rest });
    }
    case 'deleteTransaction':
      return db.rpc('delete_transaction', { transaction_id: change.id });
    case 'saveBudget': {
      const { id, ...rest } = change.budget;
      return db.rpc('save_budget', { budget_id: id, ...rest });
    }
    case 'deleteBudget':
      return db.rpc('delete_budget', { budget_id: change.id });
    case 'savePot': {
      const { id, name, target, theme } = change.pot;
      return db.rpc('save_pot', { pot_id: id, name, target, theme });
    }
    case 'movePotMoney':
      return db.rpc('move_pot_money', { pot_id: change.id, amount: change.amount });
    case 'deletePot':
      return db.rpc('delete_pot', { pot_id: change.id });
    case 'setBalance':
      return db.rpc('set_balance', { amount: change.amount });
  }
};

/** More than a person makes in years, and what the database allows. */
const MOST_TRANSACTIONS = 5000;
const PAGE = 1000;

const getTransactions = async () => {
  const db = await database();
  const rows = [];
  // The API answers with a thousand at a time.
  for (let from = 0; from < MOST_TRANSACTIONS; from += PAGE) {
    const { data, error } = await db
      .from('transactions')
      .select('id, name, avatar, category, day, amount, is_recurring')
      .order('day', { ascending: false })
      .order('position', { ascending: false })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  return rows.map(({ is_recurring: isRecurring, category, ...row }) => ({ ...row, category: category as Category, isRecurring }));
};

/** The signed-in person's numbers. The database shows nobody anyone else's. */
export const accountMoney: MoneyStore = {
  async get() {
    const db = await database();
    const [transactions, accounts, budgets, pots] = await Promise.all([
      getTransactions(),
      db.from('accounts').select('opening').maybeSingle(),
      db.from('budgets').select('id, category, maximum, theme').order('position'),
      db.from('pots').select('id, name, target, total, theme').order('position'),
    ]);
    const error = accounts.error ?? budgets.error ?? pots.error;
    if (error) throw error;
    return {
      opening: accounts.data?.opening ?? 0,
      transactions,
      budgets: (budgets.data ?? []).map((budget) => ({ ...budget, category: budget.category as Category, theme: budget.theme as Theme })),
      pots: (pots.data ?? []).map((pot) => ({ ...pot, theme: pot.theme as Theme })),
    };
  },

  async change(change) {
    const { error } = await send(change);
    if (error) throw error;
  },
};

/** Fills an account that has nothing in it yet. */
export const fillAccount = async ({ opening, transactions, budgets, pots }: Money) => {
  const fresh = <T extends { id: string }>(items: T[]) => items.map((item) => ({ ...item, id: crypto.randomUUID() }));
  const { error } = await (
    await database()
  ).rpc('fill', { opening, transactions: fresh(transactions), budgets: fresh(budgets), pots: fresh(pots) });
  if (error) throw error;
};
