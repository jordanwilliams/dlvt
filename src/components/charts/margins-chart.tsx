import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltipCard } from '@/components/charts/chart-tooltip-card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { getFirstName } from '@/data/owners';
import type { Game } from '@/lib/stats';

type MarginsChartProps = {
  /** Games between the two, oldest first. */
  games: Game[];
  a: string;
  b: string;
};

type Row = { key: string; margin: number; game: Game };

/** Winning margin of each game: up when `a` won, down when `b` did. */
export function MarginsChart({ games, a, b }: MarginsChartProps) {
  const rows: Row[] = games.map((game) => {
    const [own, other] =
      game.home.ownerId === a ? [game.home, game.away] : [game.away, game.home];
    return {
      key: `${game.year}-${game.week}`,
      margin: own.points - other.points,
      game,
    };
  });

  return (
    <div className="space-y-2">
      <div className="flex justify-center gap-4 text-xs text-muted-foreground">
        <LegendItem color="var(--chart-1)" text={`${getFirstName(a)} won by`} />
        <LegendItem color="var(--chart-2)" text={`${getFirstName(b)} won by`} />
      </div>
      <ChartContainer
        config={{}}
        role="group"
        aria-label={`Margin of every game between ${getFirstName(a)} and ${getFirstName(b)}`}
        className="aspect-auto h-48 w-full"
      >
        <BarChart data={rows} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="key"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={8}
            tickFormatter={(key: string) => `’${key.slice(2, 4)}`}
          />
          <YAxis
            width={32}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value: number) => String(Math.abs(value))}
          />
          <ChartTooltip
            isAnimationActive={false}
            content={({ active, payload }) => {
              const row = payload?.[0]?.payload as Row | undefined;
              if (!active || !row) return null;
              const { game, margin } = row;
              const { winner } = game;
              return (
                <ChartTooltipCard title={`${game.year}, week ${game.week}`}>
                  <div className="text-muted-foreground tabular-nums">
                    {winner === null || winner === 'tie'
                      ? 'Tie'
                      : margin === 0
                        ? `${getFirstName(winner)} on a tiebreaker`
                        : `${getFirstName(winner)} by ${Math.abs(margin).toFixed(2)}`}
                  </div>
                </ChartTooltipCard>
              );
            }}
          />
          <Bar
            dataKey="margin"
            maxBarSize={24}
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          >
            {rows.map(({ key, margin }) => (
              <Cell
                key={key}
                fill={margin >= 0 ? 'var(--chart-1)' : 'var(--chart-2)'}
              />
            ))}
          </Bar>
          <ReferenceLine y={0} stroke="var(--muted-foreground)" />
        </BarChart>
      </ChartContainer>
    </div>
  );
}

function LegendItem({ color, text }: { color: string; text: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className="size-2.5 rounded-xs"
        style={{ backgroundColor: color }}
        aria-hidden
      />
      {text}
    </span>
  );
}
