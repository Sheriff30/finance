import { describe, expect, it } from 'vite-plus/test';

import type { Money, Transaction } from '@app-types';
import { SAMPLE_MONEY, SAMPLE_TODAY } from '@constants';

import { applyChange, balanceOf, billsOf, parseAmount, percentOf, spentOn } from './finance';

const payment = (change: Partial<Transaction>): Transaction => ({
  id: 'x',
  name: 'Power',
  avatar: null,
  category: 'bills',
  day: '2024-08-02',
  amount: -10,
  isRecurring: true,
  ...change,
});

describe('balanceOf', () => {
  it('leaves out what is in pots, and gives it back when the pot goes', () => {
    const [pot] = SAMPLE_MONEY.pots;
    if (!pot) throw new Error('no sample pot');
    const before = balanceOf(SAMPLE_MONEY);
    const fuller = applyChange(SAMPLE_MONEY, { type: 'movePotMoney', id: pot.id, amount: 100.1 });
    expect(balanceOf(fuller)).toBe(Math.round((before - 100.1) * 100) / 100);
    expect(balanceOf(applyChange(fuller, { type: 'deletePot', id: pot.id }))).toBe(before + pot.total);
  });

  it('becomes what it is set to, whatever came before', () => {
    expect(balanceOf(applyChange(SAMPLE_MONEY, { type: 'setBalance', amount: 12.34 }))).toBe(12.34);
  });
});

describe('spentOn', () => {
  it('counts this month only, less what came back', () => {
    const transactions = [payment({ amount: -30 }), payment({ amount: 5 }), payment({ amount: -99, day: '2024-07-30' })];
    expect(spentOn(transactions, 'bills', SAMPLE_TODAY)).toBe(25);
  });
});

describe('billsOf', () => {
  it('is paid once this month has its payment, and due soon within five days', () => {
    const transactions = [
      payment({ name: 'Paid' }),
      payment({ name: 'Paid', day: '2024-07-02' }),
      payment({ name: 'Soon', day: '2024-07-24' }),
      payment({ name: 'Later', day: '2024-07-25' }),
      payment({ name: 'Once', isRecurring: false }),
    ];
    expect(billsOf(transactions, '2024-08-19').map(({ name, status }) => [name, status])).toEqual([
      ['Paid', 'paid'],
      ['Soon', 'soon'],
      ['Later', 'later'],
    ]);
  });
});

describe('applyChange', () => {
  it('keeps a pot’s money when its name or goal changes', () => {
    const [pot] = SAMPLE_MONEY.pots;
    if (!pot) throw new Error('no sample pot');
    const next: Money = applyChange(SAMPLE_MONEY, { type: 'savePot', pot: { id: pot.id, name: 'New', target: 9, theme: pot.theme } });
    expect(next.pots[0]).toEqual({ ...pot, name: 'New', target: 9 });
  });
});

describe('parseAmount', () => {
  it.each([
    ['1,250.5', 1250.5],
    ['$20', 20],
    ['١٢٫٥', 12.5],
    ['-5', null],
    ['1.234', null],
    ['', null],
  ])('reads %s as %s', (text, amount) => expect(parseAmount(text)).toBe(amount));
});

describe('percentOf', () => {
  it('never says a goal is reached before it is', () => {
    expect(percentOf(999.99, 1000)).toBe('99.9%');
    expect(percentOf(1000, 1000)).toBe('100.0%');
  });
});
