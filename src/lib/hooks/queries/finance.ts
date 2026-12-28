'use client';

import { useQuery } from '@tanstack/react-query';

import { useAuth, useNow } from '@hooks/shared';

import { demoMoney } from '@api/handlers/demoMoney';
import { accountMoney } from '@api/handlers/finance';
import { SAMPLE_TODAY } from '@constants';

/** The account's numbers once signed in, the demo's before that; each under its own key, so they never mix. */
export const useMoneyStore = () => {
  const { currentUser } = useAuth();
  return { store: currentUser ? accountMoney : demoMoney, queryKey: ['money', currentUser?.userId ?? 'demo'] };
};

export const useMoneyQuery = () => {
  const { store, queryKey } = useMoneyStore();
  return useQuery({ queryKey, queryFn: store.get });
};

/** Today as `yyyy-MM-dd`: the real one for an account, a day in August 2024 for the demo. */
export const useToday = () => {
  const { isAuthed } = useAuth();
  const now = useNow();
  if (!isAuthed) return SAMPLE_TODAY;
  const two = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
};
