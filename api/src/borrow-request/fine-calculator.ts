const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Fine for a late return: ratePerDay for every started day after the due date.
 * Returns 0 for an on-time or early return.
 */
export function calculateFine(dueDate: Date, returnDate: Date, ratePerDay: number): number {
  if (Number.isNaN(dueDate.getTime()) || Number.isNaN(returnDate.getTime())) {
    throw new TypeError('dueDate and returnDate must be valid dates');
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be a non-negative number');
  }

  const lateMs = returnDate.getTime() - dueDate.getTime();
  if (lateMs <= 0) return 0;

  return Math.ceil(lateMs / MS_PER_DAY) * ratePerDay;
}