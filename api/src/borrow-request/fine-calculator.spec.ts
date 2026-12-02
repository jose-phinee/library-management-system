import { describe, expect, it } from 'vitest';
import { calculateFine } from './fine-calculator.js';

const RATE = 10;
const due = new Date('2026-12-14T12:00:00Z');
const hours = (n: number) => new Date(due.getTime() + n * 60 * 60 * 1000);

describe('calculateFine', () => {
  it('returns 0 for an early return', () => {
    expect(calculateFine(due, hours(-48), RATE)).toBe(0);
  });

  it('returns 0 when returned exactly on the due date', () => {
    expect(calculateFine(due, due, RATE)).toBe(0);
  });

  it('charges one day for a return that is only minutes late', () => {
    expect(calculateFine(due, hours(0.1), RATE)).toBe(10);
  });

  it('charges per full day for a late return', () => {
    expect(calculateFine(due, hours(72), RATE)).toBe(30);
  });

  it('charges a started day as a full day', () => {
    expect(calculateFine(due, hours(73), RATE)).toBe(40);
  });

  it('rejects a negative rate', () => {
    expect(() => calculateFine(due, due, -1)).toThrow(RangeError);
  });
});