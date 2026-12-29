import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartTooltipCard } from '@/components/charts/chart-tooltip-card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import type { ScoreBucket } from '@/lib/trends';

type ScoreSpreadChartProps = { buckets: ScoreBucket[]; size: number };

export function ScoreSpreadChart({ buckets, size }: ScoreSpreadChartProps) {
  return (
    <ChartContainer
      config={{}}
      role="group"
      aria-label="How many times each score range has come up"
      className="aspect-auto h-56 w-full"
    >
      <BarChart
        data={buckets}
        barCategoryGap={1}
        margin={{ top: 4, right: 4, bottom: 0, left: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="from"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={12}
        />
        <YAxis
          width={32}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
        />
        <ChartTooltip
          isAnimationActive={false}
          content={({ active, payload }) => {
            const bucket = payload?.[0]?.payload as ScoreBucket | undefined;
            if (!active || !bucket) return null;
            return (
              <ChartTooltipCard
                title={`${bucket.from} to ${(bucket.from + size - 0.01).toFixed(2)} points`}
              >
                <div className="text-muted-foreground tabular-nums">
                  {bucket.count} {bucket.count === 1 ? 'score' : 'scores'}
                </div>
              </ChartTooltipCard>
            );
          }}
        />
        <Bar
          dataKey="count"
          fill="var(--chart-1)"
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  );
}
