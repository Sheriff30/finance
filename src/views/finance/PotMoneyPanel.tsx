import { type FC, type FormEvent, useId, useState } from 'react';

import type { Pot } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { cn, dollars, parseAmount, percentOf, themeColor } from '@utils';

import { actionButton } from './actionButton';
import { Panel } from './Panel';
import { TextField } from './TextField';
import { focusFirstWrong, useAmountError } from './useAmountError';
import { useSendChange } from './useSendChange';

type PotMoneyProps = { pot: Pot; balance: number; isTaking: boolean };

const PotMoneyForm: FC<PotMoneyProps & { onDone: () => void }> = ({ pot, balance, isTaking, onDone }) => {
  const { t, currentLanguage: language } = useAppTranslation('finance');
  const id = useId();
  const errorOf = useAmountError();
  const { send, isPending } = useSendChange();
  const [text, setText] = useState('');
  const [isTried, setIsTried] = useState(false);

  const most = isTaking ? pot.total : Math.max(balance, 0);
  const typed = parseAmount(text) ?? 0;
  const isOver = typed > most;
  const overText = t(isTaking ? 'form.overPot' : 'form.overBalance', { amount: dollars(most, language) });
  const error = errorOf(text) ?? (isOver ? overText : undefined);

  const change = isOver ? 0 : typed;
  const next = pot.total + (isTaking ? -change : change);
  const share = (amount: number) => `${Math.min(amount / pot.target, 1) * 100}%`;
  const kept = Math.min(pot.total, next);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsTried(true);
    if (error) {
      focusFirstWrong(event.currentTarget);
      return;
    }
    send({ type: 'movePotMoney', id: pot.id, amount: isTaking ? -typed : typed }, onDone);
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="pt-2.75">
        <p className="flex items-center justify-between gap-4" aria-live="polite">
          <span className="type-4 text-ink-soft">{t('form.newAmount')}</span>
          <span className="type-1 text-ink">{dollars(next, language)}</span>
        </p>
        <div aria-hidden className="bg-beige mt-4 flex h-2 gap-0.5 overflow-hidden rounded-sm">
          <span className="bg-ink fill-bar" style={{ width: share(kept) }} />
          <span
            className="fill-bar rounded-e-sm"
            style={{ width: share(Math.abs(next - pot.total)), background: isTaking ? themeColor('red') : themeColor('green') }}
          />
        </div>
        <p className="mt-3.25 flex justify-between gap-4">
          <span className={cn('type-5-bold', isTaking ? 'text-danger' : 'text-gain')}>{percentOf(next, pot.target)}</span>
          <span className="type-5 text-ink-soft">{t('pot.target', { amount: dollars(pot.target, language, { isWhole: true }) })}</span>
        </p>
      </div>
      <TextField
        id={`${id}-amount`}
        isMoney
        label={t(isTaking ? 'form.amountToTake' : 'form.amountToAdd')}
        placeholder={t('form.amountHint')}
        value={text}
        error={isTried || isOver ? error : undefined}
        onChange={(event) => setText(event.target.value)}
      />
      <button type="submit" disabled={isPending} className={actionButton()}>
        {t(isTaking ? 'form.confirmTake' : 'form.confirmPut')}
      </button>
    </form>
  );
};

type PotMoneyPanelProps = PotMoneyProps & { open: boolean; onOpenChange: (open: boolean) => void };

/** Money into a pot, or back out of it. */
export const PotMoneyPanel: FC<PotMoneyPanelProps> = ({ open, onOpenChange, ...props }) => {
  const { t, currentLanguage: language } = useAppTranslation('finance');
  const { pot, balance, isTaking } = props;

  return (
    <Panel
      isForm
      open={open}
      onOpenChange={onOpenChange}
      title={t(isTaking ? 'form.take' : 'form.put', { name: pot.name })}
      text={t(isTaking ? 'form.takeText' : 'form.putText', { amount: dollars(balance, language) })}
    >
      <PotMoneyForm {...props} onDone={() => onOpenChange(false)} />
    </Panel>
  );
};
