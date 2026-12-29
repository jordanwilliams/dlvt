import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import { ChartTooltipCard } from '@/components/charts/chart-tooltip-card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';

export type Finish = {
  year: number;
  rank: number;
  record: string;
  lostToiletBowl: boolean;
};

type FinishChartProps = { finishes: Finish[]; teams: number };

/** Final placement by year, oldest first, with 1st at the top. */
export function FinishChart({ finishes, teams }: FinishChartProps) {
  return (
    <ChartContainer
      config={{}}
      role="group"
      aria-label="Final placement by season"
      className="aspect-auto h-56 w-full"
    >
      <LineChart
        data={finishes}
        margin={{ top: 16, right: 16, bottom: 0, left: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="year"
          tickLine={false}
          axisLine={false}
          tickMargin={12}
          padding={{ left: 12 }}
        />
        <YAxis
          width={24}
          reversed
          domain={[1, teams]}
          ticks={[1, Math.round(teams / 2), teams]}
          tickLine={false}
          axisLine={false}
        />
        <ChartTooltip
          isAnimationActive={false}
          content={({ active, payload }) => {
            const finish = payload?.[0]?.payload as Finish | undefined;
            if (!active || !finish) return null;
            return (
              <ChartTooltipCard title={finish.year}>
                <div className="text-muted-foreground tabular-nums">
                  No. {finish.rank}, {finish.record}
                </div>
                {finish.lostToiletBowl && <div>Lost the toilet bowl</div>}
              </ChartTooltipCard>
            );
          }}
        />
        <Line
          dataKey="rank"
          type="linear"
          stroke="var(--chart-1)"
          strokeWidth={2}
          isAnimationActive={false}
          activeDot={false}
          dot={({ cx, cy, payload }) => {
            const { year, rank, lostToiletBowl } = payload as Finish;
            const emoji = rank === 1 ? '🏆' : lostToiletBowl ? '🚽' : null;
            return emoji ? (
              <text
                key={year}
                x={cx}
                y={cy}
                dy="0.35em"
                textAnchor="middle"
                fontSize={18}
              >
                {emoji}
              </text>
            ) : (
              <circle
                key={year}
                cx={cx}
                cy={cy}
                r={4}
                fill="var(--chart-1)"
                stroke="var(--card)"
                strokeWidth={2}
              />
            );
          }}
        />
      </LineChart>
    </ChartContainer>
  );
}
