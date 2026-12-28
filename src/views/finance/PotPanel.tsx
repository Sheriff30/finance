import { type FC, type FormEvent, useId, useState } from 'react';

import type { Pot } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { LONGEST_NAME, THEMES } from '@constants';
import { parseAmount } from '@utils';

import { actionButton } from './actionButton';
import { Panel } from './Panel';
import { TextField } from './TextField';
import { ThemeField } from './ThemeField';
import { focusFirstWrong, useAmountError } from './useAmountError';
import { useSendChange } from './useSendChange';

type PotFormProps = { pots: Pot[]; pot?: Pot; onDone: () => void };

const PotForm: FC<PotFormProps> = ({ pots, pot, onDone }) => {
  const { t } = useAppTranslation('finance');
  const id = useId();
  const errorOf = useAmountError();
  const { send, isPending } = useSendChange();
  const takenThemes = pots.filter((other) => other.id !== pot?.id).map(({ theme }) => theme);

  const [name, setName] = useState(pot?.name ?? '');
  const [target, setTarget] = useState(pot ? String(pot.target) : '');
  const [theme, setTheme] = useState(pot?.theme ?? THEMES.find((candidate) => !takenThemes.includes(candidate)) ?? THEMES[0]);
  const [isTried, setIsTried] = useState(false);
  const nameError = name.trim() ? undefined : t('form.required');
  const targetError = errorOf(target);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsTried(true);
    if (nameError || targetError) {
      focusFirstWrong(event.currentTarget);
      return;
    }
    send(
      { type: 'savePot', pot: { id: pot?.id ?? crypto.randomUUID(), name: name.trim(), target: parseAmount(target) ?? 0, theme } },
      onDone,
    );
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        id={`${id}-name`}
        label={t('form.potName')}
        placeholder={t('form.potNameHint')}
        value={name}
        maxLength={LONGEST_NAME}
        note={t('form.left', { count: LONGEST_NAME - name.length })}
        error={isTried ? nameError : undefined}
        onChange={(event) => setName(event.target.value)}
      />
      <TextField
        id={`${id}-target`}
        isMoney
        label={t('form.target')}
        placeholder={t('form.amountHint')}
        value={target}
        error={isTried ? targetError : undefined}
        onChange={(event) => setTarget(event.target.value)}
      />
      <ThemeField id={`${id}-theme`} value={theme} taken={takenThemes} onChange={setTheme} />
      <button type="submit" disabled={isPending} className={actionButton({ className: 'mt-1' })}>
        {t(pot ? 'form.save' : 'form.submitPot')}
      </button>
    </form>
  );
};

type PotPanelProps = { pots: Pot[]; pot?: Pot; open: boolean; onOpenChange: (open: boolean) => void };

/** A new pot, or one being edited. */
export const PotPanel: FC<PotPanelProps> = ({ pots, pot, open, onOpenChange }) => {
  const { t } = useAppTranslation('finance');

  return (
    <Panel
      isForm
      open={open}
      onOpenChange={onOpenChange}
      title={t(pot ? 'form.editPot' : 'form.addPot')}
      text={t(pot ? 'form.editPotText' : 'form.addPotText')}
    >
      <PotForm pots={pots} pot={pot} onDone={() => onOpenChange(false)} />
    </Panel>
  );
};
