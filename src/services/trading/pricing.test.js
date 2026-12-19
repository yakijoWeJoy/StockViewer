import { describe, it, expect } from 'vitest';
import { getBidAsk, calcCommission, quoteBuy, quoteSell, maxAffordableQuantity } from './pricing';

const costs = { SPREAD: 0.005, COMMISSION_RATE: 0.001, MIN_COMMISSION_ILS: 5 };

describe('pricing', () => {
  it('puts the ask above and the bid below the mid price', () => {
    const { bid, ask } = getBidAsk(100, 0.005);
    expect(ask).toBe(100.25);
    expect(bid).toBe(99.75);
  });

  it('charges at least the minimum commission', () => {
    expect(calcCommission(100, costs)).toBe(5);
    expect(calcCommission(20000, costs)).toBe(20);
    expect(calcCommission(0, costs)).toBe(0);
  });

  it('makes a buy cost more than an immediate sell returns', () => {
    const buy = quoteBuy(100, 10, 3.6, costs);
    const sell = quoteSell(100, 10, 3.6, costs);
    expect(buy.totalIls).toBeCloseTo(3609 + 5, 2);
    expect(sell.totalIls).toBeCloseTo(3591 - 5, 2);
    expect(buy.totalIls - sell.totalIls).toBeCloseTo(28, 2);
  });

  it('never lets the max quantity cost more than the cash', () => {
    const qty = maxAffordableQuantity(100, 100000, 3.6, costs);
    expect(quoteBuy(100, qty, 3.6, costs).totalIls).toBeLessThanOrEqual(100000);
    expect(quoteBuy(100, qty + 1, 3.6, costs).totalIls).toBeGreaterThan(100000);
  });
});
