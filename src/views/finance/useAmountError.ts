import { useAppTranslation } from '@hooks/shared';

import { MOST_MONEY } from '@constants';
import { parseAmount } from '@utils';

/** What is wrong with a typed amount, if anything. */
export const useAmountError = () => {
  const { t } = useAppTranslation('finance');

  return (text: string, isZeroFine = false): string | undefined => {
    if (!text.trim()) return t('form.required');
    const amount = parseAmount(text);
    if (amount === null) return t('form.badAmount');
    if (amount === 0 && !isZeroFine) return t('form.zero');
    if (amount > MOST_MONEY) return t('form.tooMuch');
  };
};

/** The first field that needs putting right gets the cursor, once it has been marked. */
export const focusFirstWrong = (form: HTMLFormElement) =>
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
