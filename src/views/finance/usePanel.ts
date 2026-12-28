import { useState } from 'react';

/** A dialog and what it is about, which stays in place while the dialog closes. */
export const usePanel = <T>() => {
  const [about, setAbout] = useState<T | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const open = (next: T) => {
    setAbout(next);
    setIsOpen(true);
  };
  return { about, isOpen, open, setIsOpen };
};
