'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Money, MoneyChange } from '@app-types';

import { fillAccount } from '@api/handlers/finance';
import { SAMPLE_MONEY } from '@constants';
import { applyChange } from '@utils';

import { useMoneyStore } from '../queries/finance';

/** One change to the numbers. It shows at once, and is taken back if it can't be saved. */
export function useChangeMoneyMutation() {
  const queryClient = useQueryClient();
  const { store, queryKey } = useMoneyStore();

  return useMutation({
    // One after another, in the order they were made.
    scope: { id: 'money' },
    mutationFn: store.change,
    onMutate: (change: MoneyChange) => {
      void queryClient.cancelQueries({ queryKey });
      const before = queryClient.getQueryData<Money>(queryKey);
      queryClient.setQueryData<Money>(queryKey, (money) => money && applyChange(money, change));
      return { before };
    },
    onError: (_error, _change, context) => {
      if (context) queryClient.setQueryData(queryKey, context.before);
      return queryClient.invalidateQueries({ queryKey });
    },
  });
}

/** Puts the sample numbers into an empty account. */
export function useFillAccountMutation() {
  const queryClient = useQueryClient();
  const { queryKey } = useMoneyStore();

  return useMutation({ mutationFn: () => fillAccount(SAMPLE_MONEY), onSettled: () => queryClient.invalidateQueries({ queryKey }) });
}
