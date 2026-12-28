import type { ComponentProps, FC } from 'react';

import { Conditional } from '@components/utils';

import { cn } from '@utils';

import { FIELD, FIELD_WRONG } from './field';

type TextFieldProps = ComponentProps<'input'> & { id: string; label: string; error?: string; note?: string; isMoney?: boolean };

/** A labelled box. An amount has its dollar sign in front; what is wrong with it is said underneath. */
export const TextField: FC<TextFieldProps> = ({ id, label, error, note, isMoney = false, className, ...props }) => (
  <div>
    <label htmlFor={id} className="type-5-bold text-ink-soft mb-1 block">
      {label}
    </label>
    <div dir={isMoney ? 'ltr' : undefined} className="relative">
      <Conditional.If condition={isMoney}>
        <span aria-hidden className="type-4 text-border-strong absolute start-5 top-3">
          $
        </span>
      </Conditional.If>
      <input
        id={id}
        inputMode={isMoney ? 'decimal' : undefined}
        autoComplete="off"
        aria-invalid={!!error}
        aria-describedby={`${id}-note`}
        className={cn(FIELD, isMoney ? 'ps-10.5' : 'own-direction', error && FIELD_WRONG, className)}
        {...props}
      />
    </div>
    <p
      id={`${id}-note`}
      role={error ? 'alert' : undefined}
      className={cn('type-5 mt-1 text-end empty:hidden', error ? 'text-danger' : 'text-ink-soft')}
    >
      {error ?? note}
    </p>
  </div>
);
