import { useAppTranslation } from '@hooks/shared';

import { LANGUAGES } from '@constants';

const ENDINGS = { one: 'st', two: 'nd', few: 'rd', other: 'th', zero: 'th', many: 'th' } as const;
const ordinal = new Intl.PluralRules('en', { type: 'ordinal' });

/** The app's texts, with its dates: "19 Aug 2024" and "2nd". */
export const useFinanceText = () => {
  const text = useAppTranslation('finance');
  const locale = text.currentLanguage === LANGUAGES.AR ? 'ar-EG-u-nu-latn' : 'en-GB';
  const format = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

  return {
    ...text,
    formatDay: (day: string) => format.format(new Date(`${day}T00:00:00Z`)),
    formatOrdinal: (day: number) => (text.currentLanguage === LANGUAGES.AR ? String(day) : `${day}${ENDINGS[ordinal.select(day)]}`),
  };
};
