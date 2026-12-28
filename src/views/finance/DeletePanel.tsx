import type { FC } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { actionButton } from './actionButton';
import { Panel } from './Panel';

type DeletePanelProps = {
  what: 'budget' | 'pot' | 'transaction';
  name: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
};

export const DeletePanel: FC<DeletePanelProps> = ({ what, name, open, onOpenChange, onConfirm }) => {
  const { t } = useAppTranslation('finance');
  const handleConfirm = () => {
    onOpenChange(false);
    onConfirm();
  };

  return (
    <Panel open={open} onOpenChange={onOpenChange} title={t('delete.title', { name })} text={t(`delete.${what}`)}>
      <button type="button" onClick={handleConfirm} className={actionButton({ look: 'danger' })}>
        {t('delete.confirm')}
      </button>
      <button
        type="button"
        autoFocus
        onClick={() => onOpenChange(false)}
        className="type-4 text-ink-soft hover:text-ink focus-ring mx-auto cursor-pointer rounded-sm transition-colors"
      >
        {t('delete.cancel')}
      </button>
    </Panel>
  );
};
