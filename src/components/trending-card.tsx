import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { OwnerLink } from '@/components/owner-link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { seasons } from '@/data/seasons';
import { getTrends } from '@/lib/trends';
import { cn } from '@/lib/utils';

const { trends, recentYears, previousYears } = getTrends(seasons);
const allWins = trends.flatMap(({ wins }) => wins);
// One scale for every line, so they can be compared.
const lowest = Math.min(...allWins);
const highest = Math.max(...allWins);

const range = (years: number[]) => `${years[0]}–${years.at(-1)}`;

export function TrendingCard() {
  if (trends.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Trending</CardTitle>
        <CardDescription>
          Regular season wins, {range(recentYears)} against{' '}
          {range(previousYears)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="divide-y">
          {trends.map(({ ownerId, recent, previous, change, wins }) => {
            const Icon = change > 0 ? ArrowUp : change < 0 ? ArrowDown : Minus;
            return (
              <li key={ownerId} className="flex items-center gap-4 py-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">
                    <OwnerLink ownerId={ownerId} />
                  </div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {recent} wins, was {previous}
                  </div>
                </div>
                <Sparkline wins={wins} />
                <span
                  className={cn(
                    'flex w-12 items-center justify-end gap-1 text-lg font-semibold tabular-nums',
                    change > 0 && 'text-emerald-700 dark:text-emerald-400',
                    change < 0 && 'text-rose-700 dark:text-rose-400',
                    change === 0 && 'text-muted-foreground'
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  <span className="sr-only">
                    {change > 0 ? 'Up' : change < 0 ? 'Down' : 'No change'}
                  </span>
                  {Math.abs(change)}
                </span>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}

const width = 112;
const height = 32;
const inset = 4;

/** Wins per season, with the recent seasons in color. */
function Sparkline({ wins }: { wins: number[] }) {
  const points = wins.map((value, index) => [
    inset + (index / (wins.length - 1)) * (width - inset * 2),
    height -
      inset -
      ((value - lowest) / (highest - lowest || 1)) * (height - inset * 2),
  ]);
  const [endX, endY] = points.at(-1)!;
  const line = (part: number[][]) => part.map((p) => p.join(',')).join(' ');
  const split = wins.length / 2;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-8 w-28 shrink-0"
      role="img"
      aria-label={`Wins by season: ${wins.join(', ')}`}
      fill="none"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline
        points={line(points.slice(0, split + 1))}
        className="stroke-muted-foreground/40"
      />
      <polyline points={line(points.slice(split))} stroke="var(--chart-1)" />
      <circle cx={endX} cy={endY} r={3} fill="var(--chart-1)" />
    </svg>
  );
}
