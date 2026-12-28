import type { FC, ReactNode } from 'react';

import * as SelectPrimitive from '@radix-ui/react-select';

import { Conditional } from '@components/utils';

import { CaretDown } from '@assets/icons';
import { cn } from '@utils';

export type Option<T extends string = string> = {
  value: T;
  label: string;
  /** A CSS colour for the dot in front. */
  color?: string;
  /** Why it can't be chosen. */
  taken?: string;
};

type ChoiceProps = {
  id?: string;
  label?: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
  /** Shown in place of the chosen option: an icon, on a phone. */
  icon?: ReactNode;
  className?: string;
};

const Dot: FC<{ color?: string; isFaint?: boolean }> = ({ color, isFaint = false }) => (
  <Conditional.If condition={!!color}>
    <span aria-hidden className={cn('size-4 shrink-0 rounded-full', isFaint && 'opacity-25')} style={{ background: color }} />
  </Conditional.If>
);

/** One of a few: a sort, a category, a colour. */
export const Choice: FC<ChoiceProps> = ({ id, label, options, value, onChange, icon, className }) => {
  const chosen = options.find((option) => option.value === value);
  const shown = (
    <>
      <span className="flex min-w-0 items-center gap-3">
        <Dot color={chosen?.color} />
        <span className="truncate">{chosen?.label}</span>
      </span>
      <CaretDown aria-hidden className="shrink-0" />
    </>
  );

  return (
    <SelectPrimitive.Root value={value} onValueChange={onChange}>
      <SelectPrimitive.Trigger
        id={id}
        aria-label={label}
        className={cn(
          'focus-ring cursor-pointer text-start',
          icon
            ? 'text-ink flex size-11 items-center justify-center rounded-box'
            : 'type-4 text-ink border-border-strong hover:border-ink-soft rounded-box flex h-11.25 w-full items-center justify-between gap-4 border bg-white px-5 transition-colors',
          className,
        )}
      >
        {icon ?? shown}
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          align="end"
          sideOffset={12}
          collisionPadding={16}
          className="shadow-menu rounded-box z-60 max-h-75 min-w-(--radix-select-trigger-width) overflow-hidden bg-white"
        >
          <SelectPrimitive.Viewport className="py-0">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={!!option.taken}
                className="type-4 text-ink data-[highlighted]:bg-beige data-[state=checked]:type-4-bold data-[disabled]:text-ink-soft border-border mx-5 flex h-11.5 cursor-pointer items-center justify-between gap-6 border-b outline-none last:border-b-0 data-[disabled]:cursor-default data-[highlighted]:mx-0 data-[highlighted]:px-5"
              >
                <span className="flex items-center gap-3">
                  <Dot color={option.color} isFaint={!!option.taken} />
                  <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                </span>
                <span className="type-5">{option.taken}</span>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
};
