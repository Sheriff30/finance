import { type FC, type FormEvent, useId, useState } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { parseAmount } from '@utils';

import { actionButton } from './actionButton';
import { Panel } from './Panel';
import { TextField } from './TextField';
import { focusFirstWrong, useAmountError } from './useAmountError';
import { useSendChange } from './useSendChange';

const BalanceForm: FC<{ balance: number; onDone: () => void }> = ({ balance, onDone }) => {
  const { t } = useAppTranslation('finance');
  const id = useId();
  const errorOf = useAmountError();
  const { send, isPending } = useSendChange();
  const [text, setText] = useState(balance > 0 ? String(balance) : '');
  const [isTried, setIsTried] = useState(false);
  const error = errorOf(text, true);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsTried(true);
    if (error) focusFirstWrong(event.currentTarget);
    else send({ type: 'setBalance', amount: parseAmount(text) ?? 0 }, onDone);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <TextField
        id={`${id}-balance`}
        isMoney
        label={t('overview.balance')}
        placeholder={t('form.amountHint')}
        value={text}
        error={isTried ? error : undefined}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit" disabled={isPending} className={actionButton()}>
        {t('form.submitBalance')}
      </button>
    </form>
  );
};

type BalancePanelProps = { balance: number; open: boolean; onOpenChange: (open: boolean) => void };

/** What there is right now, to begin with or to put right. */
export const BalancePanel: FC<BalancePanelProps> = ({ balance, open, onOpenChange }) => {
  const { t } = useAppTranslation('finance');

  return (
    <Panel isForm open={open} onOpenChange={onOpenChange} title={t('form.setBalance')} text={t('form.setBalanceText')}>
      <BalanceForm balance={balance} onDone={() => onOpenChange(false)} />
    </Panel>
  );
};
