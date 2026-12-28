import type { FC } from 'react';

import type { Theme } from '@app-types';

import { useAppTranslation } from '@hooks/shared';

import { THEMES } from '@constants';
import { themeColor } from '@utils';

import { Choice } from './Choice';

type ThemeFieldProps = { id: string; value: Theme; taken: Theme[]; onChange: (theme: Theme) => void };

/** A colour nothing else has yet. */
export const ThemeField: FC<ThemeFieldProps> = ({ id, value, taken, onChange }) => {
  const { t } = useAppTranslation('finance');
  const options = THEMES.map((theme) => ({
    value: theme,
    label: t(`theme.${theme}`),
    color: themeColor(theme),
    taken: taken.includes(theme) ? t('theme.used') : undefined,
  }));

  return (
    <div>
      <label htmlFor={id} className="type-5-bold text-ink-soft mb-1 block">
        {t('form.theme')}
      </label>
      <Choice id={id} options={options} value={value} onChange={(next) => onChange(THEMES.find((theme) => theme === next) ?? value)} />
    </div>
  );
};
