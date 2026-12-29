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

/** +2.9 or −3.3 */
export function formatLuck(value: number): string {
  const rounded = Math.abs(value).toFixed(1);
  if (rounded === '0.0') return rounded;
  return `${value > 0 ? '+' : '−'}${rounded}`;
}
