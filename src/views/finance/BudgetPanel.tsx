import { type FC, type FormEvent, useId, useState } from 'react';

import type { Budget } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { CATEGORIES, THEMES } from '@constants';
import { parseAmount } from '@utils';

import { actionButton } from './actionButton';
import { Choice } from './Choice';
import { Panel } from './Panel';
import { TextField } from './TextField';
import { ThemeField } from './ThemeField';
import { focusFirstWrong, useAmountError } from './useAmountError';
import { useSendChange } from './useSendChange';

type BudgetFormProps = { budgets: Budget[]; budget?: Budget; onDone: () => void };

const BudgetForm: FC<BudgetFormProps> = ({ budgets, budget, onDone }) => {
  const { t } = useAppTranslation('finance');
  const id = useId();
  const errorOf = useAmountError();
  const { send, isPending } = useSendChange();
  const others = budgets.filter((other) => other.id !== budget?.id);
  const takenCategories = others.map(({ category }) => category);
  const takenThemes = others.map(({ theme }) => theme);

  const [category, setCategory] = useState(
    budget?.category ?? CATEGORIES.find((candidate) => !takenCategories.includes(candidate)) ?? CATEGORIES[0],
  );
  const [maximum, setMaximum] = useState(budget ? String(budget.maximum) : '');
  const [theme, setTheme] = useState(budget?.theme ?? THEMES.find((candidate) => !takenThemes.includes(candidate)) ?? THEMES[0]);
  const [isTried, setIsTried] = useState(false);
  const error = errorOf(maximum);

  const handleCategory = (next: string) => setCategory(CATEGORIES.find((candidate) => candidate === next) ?? category);
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsTried(true);
    if (error) {
      focusFirstWrong(event.currentTarget);
      return;
    }
    send(
      { type: 'saveBudget', budget: { id: budget?.id ?? crypto.randomUUID(), category, maximum: parseAmount(maximum) ?? 0, theme } },
      onDone,
    );
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor={`${id}-category`} className="type-5-bold text-ink-soft mb-1 block">
          {t('form.budgetCategory')}
        </label>
        <Choice
          id={`${id}-category`}
          value={category}
          onChange={handleCategory}
          options={CATEGORIES.map((value) => ({
            value,
            label: t(`category.${value}`),
            taken: takenCategories.includes(value) ? t('theme.used') : undefined,
          }))}
        />
      </div>
      <TextField
        id={`${id}-maximum`}
        isMoney
        label={t('form.maximum')}
        placeholder={t('form.amountHint')}
        value={maximum}
        error={isTried ? error : undefined}
        onChange={(event) => setMaximum(event.target.value)}
      />
      <ThemeField id={`${id}-theme`} value={theme} taken={takenThemes} onChange={setTheme} />
      <button type="submit" disabled={isPending} className={actionButton({ className: 'mt-1' })}>
        {t(budget ? 'form.save' : 'form.submitBudget')}
      </button>
    </form>
  );
};

type BudgetPanelProps = { budgets: Budget[]; budget?: Budget; open: boolean; onOpenChange: (open: boolean) => void };

/** A new budget, or one being edited. */
export const BudgetPanel: FC<BudgetPanelProps> = ({ budgets, budget, open, onOpenChange }) => {
  const { t } = useAppTranslation('finance');

  return (
    <Panel
      isForm
      open={open}
      onOpenChange={onOpenChange}
      title={t(budget ? 'form.editBudget' : 'form.addBudget')}
      text={t(budget ? 'form.editBudgetText' : 'form.addBudgetText')}
    >
      <BudgetForm budgets={budgets} budget={budget} onDone={() => onOpenChange(false)} />
    </Panel>
  );
};
