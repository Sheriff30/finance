import type { Money, MoneyStore } from '@app-types';
import { DEMO_STORAGE_KEY, SAMPLE_MONEY } from '@constants';
import { applyChange, getPersistentData, persistData } from '@utils';

const read = () => getPersistentData<Money, Money>(DEMO_STORAGE_KEY, SAMPLE_MONEY);

/** A visitor's numbers: the sample ones and whatever they do with them, kept in their own browser. */
export const demoMoney: MoneyStore = {
  get: async () => read(),

  async change(change) {
    try {
      persistData(DEMO_STORAGE_KEY, applyChange(read(), change));
    } catch {
      // Storage blocked or full: the change lasts until the page is reloaded.
    }
  },
};

/** Puts the samples back as they were. */
export const resetDemoMoney = () => localStorage.removeItem(DEMO_STORAGE_KEY);
