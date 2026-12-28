import type { Budget, Pot, Transaction } from './Finance';

/** The part of the shared Supabase project that belongs to this app: the `finance` schema. Everything is written through its functions. */
type ReadOnly<TRow> = { Row: TRow; Insert: never; Update: never; Relationships: [] };

type Tables = {
  accounts: ReadOnly<{ user_id: string; opening: number }>;
  transactions: ReadOnly<{
    id: string;
    name: string;
    avatar: string | null;
    category: string;
    day: string;
    amount: number;
    is_recurring: boolean;
    position: number;
  }>;
  budgets: ReadOnly<{ id: string; category: string; maximum: number; theme: string; position: number }>;
  pots: ReadOnly<{ id: string; name: string; target: number; total: number; theme: string; position: number }>;
};

type Does<TArgs> = { Args: TArgs; Returns: undefined };

type Functions = {
  save_transaction: Does<{
    transaction_id: string;
    name: string;
    avatar: string | null;
    category: string;
    day: string;
    amount: number;
    is_recurring: boolean;
  }>;
  delete_transaction: Does<{ transaction_id: string }>;
  save_budget: Does<{ budget_id: string; category: string; maximum: number; theme: string }>;
  delete_budget: Does<{ budget_id: string }>;
  save_pot: Does<{ pot_id: string; name: string; target: number; theme: string }>;
  move_pot_money: Does<{ pot_id: string; amount: number }>;
  delete_pot: Does<{ pot_id: string }>;
  set_balance: Does<{ amount: number }>;
  fill: Does<{ opening: number; transactions: Transaction[]; budgets: Budget[]; pots: Pot[] }>;
};

export type Database = {
  finance: {
    Tables: Tables;
    Views: Record<never, never>;
    Functions: Functions;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
