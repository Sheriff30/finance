import type { FC } from 'react';

import * as MenuPrimitive from '@radix-ui/react-dropdown-menu';

import { EllipsisIcon } from '@assets/icons';
import { cn } from '@utils';

type MoreMenuProps = { label: string; edit: string; remove: string; onEdit: () => void; onRemove: () => void };

const ITEM = 'type-4 data-[highlighted]:bg-beige flex h-11.5 cursor-pointer items-center px-5 outline-none';

/** The three dots: edit it, or delete it. */
export const MoreMenu: FC<MoreMenuProps> = ({ label, edit, remove, onEdit, onRemove }) => (
  <MenuPrimitive.Root modal={false}>
    <MenuPrimitive.Trigger
      aria-label={label}
      className="text-quiet hover:text-ink focus-ring rounded-box -me-3.5 flex size-11 shrink-0 cursor-pointer items-center justify-center transition-colors"
    >
      <EllipsisIcon />
    </MenuPrimitive.Trigger>
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        align="end"
        sideOffset={2}
        collisionPadding={16}
        className="shadow-menu rounded-box z-50 overflow-hidden bg-white"
      >
        <MenuPrimitive.Item onSelect={onEdit} className={cn(ITEM, 'text-ink')}>
          {edit}
        </MenuPrimitive.Item>
        <MenuPrimitive.Separator className="bg-border mx-5 h-px" />
        <MenuPrimitive.Item onSelect={onRemove} className={cn(ITEM, 'text-danger')}>
          {remove}
        </MenuPrimitive.Item>
      </MenuPrimitive.Content>
    </MenuPrimitive.Portal>
  </MenuPrimitive.Root>
);
