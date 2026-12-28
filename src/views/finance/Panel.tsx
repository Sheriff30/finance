import { type FC, type ReactNode, useRef } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';

import { useAppTranslation } from '@hooks/shared';

import { CloseCircle } from '@assets/icons';

type PanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  text: string;
  /** Leaving a form takes a decision: a stray press beside it must not lose what was typed. */
  isForm?: boolean;
  children: ReactNode;
};

/** What was pressed to get here; for something in a menu, the button the menu hangs from. */
const findOpener = () => {
  const active = document.activeElement;
  const menu = active?.closest('[role=menu]');
  return menu ? document.getElementById(menu.getAttribute('aria-labelledby') ?? '') : active;
};

/** The design's dialog: a title, a line about it, and what there is to do. */
export const Panel: FC<PanelProps> = ({ open, onOpenChange, title, text, isForm = false, children }) => {
  const { t } = useAppTranslation('finance');
  const opener = useRef<Element | null>(null);

  const handleOpened = () => {
    opener.current = findOpener();
  };
  const handlePressBeside = (event: Event) => {
    if (isForm) event.preventDefault();
  };
  /** Back to where the person was, or to the page if that is gone. */
  const handleClosed = (event: Event) => {
    event.preventDefault();
    const target = opener.current?.isConnected ? opener.current : document.getElementById('main');
    if (target instanceof HTMLElement) target.focus();
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="bg-overlay data-[state=open]:animate-in data-[state=open]:fade-in-0 fixed inset-0 z-50 grid place-items-center overflow-y-auto px-5 py-8">
          <DialogPrimitive.Content
            onOpenAutoFocus={handleOpened}
            onCloseAutoFocus={handleClosed}
            onInteractOutside={handlePressBeside}
            className="rounded-card tablet:p-8 flex w-full max-w-140 flex-col gap-5 bg-white px-5 py-6 outline-none"
          >
            <div className="flex items-start justify-between gap-4">
              <DialogPrimitive.Title className="tablet:type-1 type-2 text-ink min-w-0 break-words">{title}</DialogPrimitive.Title>
              <DialogPrimitive.Close
                aria-label={t('form.close')}
                className="text-ink-soft hover:text-ink focus-ring tablet:mt-1.25 -me-1 cursor-pointer rounded-full p-0.75 transition-colors"
              >
                <CloseCircle />
              </DialogPrimitive.Close>
            </div>
            <DialogPrimitive.Description className="type-4 text-ink-soft">{text}</DialogPrimitive.Description>
            {children}
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
