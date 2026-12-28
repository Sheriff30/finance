import { type FC, type FormEvent, useId, useState } from 'react';

import { Conditional } from '@components/utils';

import type { Transaction } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { CATEGORIES, LONGEST_NAME } from '@constants';
import { cn, parseAmount } from '@utils';

import { actionButton } from './actionButton';
import { Choice } from './Choice';
import { FIELD } from './field';
import { Panel } from './Panel';
import { TextField } from './TextField';
import { focusFirstWrong, useAmountError } from './useAmountError';
import { useSendChange } from './useSendChange';

type TransactionProps = { transaction?: Transaction; today: string; onDelete: () => void };

const KINDS = ['spent', 'received'] as const;

const TransactionForm: FC<TransactionProps & { onDone: () => void }> = ({ transaction, today, onDelete, onDone }) => {
  const { t } = useAppTranslation('finance');
  const id = useId();
  const errorOf = useAmountError();
  const { send, isPending } = useSendChange();

  const [kind, setKind] = useState<(typeof KINDS)[number]>(transaction && transaction.amount > 0 ? 'received' : 'spent');
  const [name, setName] = useState(transaction?.name ?? '');
  const [amount, setAmount] = useState(transaction ? String(Math.abs(transaction.amount)) : '');
  const [category, setCategory] = useState(transaction?.category ?? 'general');
  const [day, setDay] = useState(transaction?.day ?? today);
  const [isRecurring, setIsRecurring] = useState(transaction?.isRecurring ?? false);
  const [isTried, setIsTried] = useState(false);
  const nameError = name.trim() ? undefined : t('form.required');
  const amountError = errorOf(amount);
  const dayError = day ? undefined : t('form.required');

  const handleCategory = (next: string) => setCategory(CATEGORIES.find((candidate) => candidate === next) ?? category);
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsTried(true);
    if (nameError || amountError || dayError) {
      focusFirstWrong(event.currentTarget);
      return;
    }
    const isSameName = transaction?.name === name.trim();
    send(
      {
        type: 'saveTransaction',
        transaction: {
          id: transaction?.id ?? crypto.randomUUID(),
          name: name.trim(),
          avatar: isSameName ? transaction.avatar : null,
          category,
          day,
          amount: (parseAmount(amount) ?? 0) * (kind === 'spent' ? -1 : 1),
          isRecurring,
        },
      },
      onDone,
    );
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <fieldset className="bg-beige rounded-box grid grid-cols-2 gap-1 p-1">
        <legend className="sr-only">{t('form.kind')}</legend>
        {KINDS.map((option) => (
          <label
            key={option}
            className="type-4-bold text-ink has-focus-visible:outline-ring flex h-10 cursor-pointer items-center justify-center rounded-sm transition-colors has-checked:bg-white has-focus-visible:outline-2"
          >
            <input type="radio" name={`${id}-kind`} checked={kind === option} onChange={() => setKind(option)} className="sr-only" />
            {t(`form.${option}`)}
          </label>
        ))}
      </fieldset>
      <TextField
        id={`${id}-name`}
        label={t('form.name')}
        placeholder={t('form.nameHint')}
        value={name}
        maxLength={LONGEST_NAME}
        error={isTried ? nameError : undefined}
        onChange={(event) => setName(event.target.value)}
      />
      <TextField
        id={`${id}-amount`}
        isMoney
        label={t('form.amount')}
        placeholder={t('form.amountHint')}
        value={amount}
        error={isTried ? amountError : undefined}
        onChange={(event) => setAmount(event.target.value)}
      />
      <div className="tablet:grid-cols-2 grid gap-4">
        <div>
          <label htmlFor={`${id}-category`} className="type-5-bold text-ink-soft mb-1 block">
            {t('form.category')}
          </label>
          <Choice
            id={`${id}-category`}
            value={category}
            onChange={handleCategory}
            options={CATEGORIES.map((value) => ({ value, label: t(`category.${value}`) }))}
          />
        </div>
        <div>
          <label htmlFor={`${id}-day`} className="type-5-bold text-ink-soft mb-1 block">
            {t('form.day')}
          </label>
          <input
            id={`${id}-day`}
            type="date"
            value={day}
            aria-invalid={isTried && !!dayError}
            onChange={(event) => setDay(event.target.value)}
            className={cn(FIELD, 'aria-invalid:border-danger')}
          />
        </div>
      </div>
      <label className="type-4 text-ink flex min-h-11 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={isRecurring}
          onChange={(event) => setIsRecurring(event.target.checked)}
          className="accent-ink focus-ring size-4"
        />
        {t('form.recurring')}
      </label>
      <button type="submit" disabled={isPending} className={actionButton()}>
        {t(transaction ? 'form.save' : 'form.submitTransaction')}
      </button>
      <Conditional.If condition={!!transaction}>
        <button
          type="button"
          onClick={onDelete}
          className="type-4 text-danger focus-ring mx-auto cursor-pointer rounded-sm hover:underline"
        >
          {t('form.deleteTransaction')}
        </button>
      </Conditional.If>
    </form>
  );
};

type TransactionPanelProps = TransactionProps & { open: boolean; onOpenChange: (open: boolean) => void };

/** Money that came in or went out: a new entry, or one being edited. */
export const TransactionPanel: FC<TransactionPanelProps> = ({ open, onOpenChange, ...props }) => {
  const { t } = useAppTranslation('finance');

  return (
    <Panel
      isForm
      open={open}
      onOpenChange={onOpenChange}
      title={t(props.transaction ? 'form.editTransaction' : 'form.addTransaction')}
      text={t('form.transactionText')}
    >
      <TransactionForm {...props} onDone={() => onOpenChange(false)} />
    </Panel>
  );
};
