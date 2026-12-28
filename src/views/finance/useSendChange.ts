import type { MoneyChange } from '@app-types';

import { useChangeMoneyMutation } from '@hooks/mutations';
import { useAppTranslation, useToast } from '@hooks/shared';

/** Sends a change, and says so if it couldn't be kept. */
export const useSendChange = () => {
  const { t } = useAppTranslation('finance');
  const { toast } = useToast();
  const { mutate, isPending } = useChangeMoneyMutation();

  const send = (change: MoneyChange, onDone?: () => void) =>
    mutate(change, { onSuccess: onDone, onError: () => toast({ title: t('failed.change'), tone: 'danger' }) });
  return { send, isPending };
};
