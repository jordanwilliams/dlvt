import type { WinLoss } from '@/lib/stats';

export function formatRecord({ wins, losses, ties }: WinLoss): string {
  return ties > 0 ? `${wins}-${losses}-${ties}` : `${wins}-${losses}`;
}

/** .643, the way football standings write it. */
export function formatPct(value: number): string {
  return value.toFixed(3).replace(/^0/, '');
}

export function formatPoints(value: number, digits = 1): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
