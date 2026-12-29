import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartTooltipCard } from '@/components/charts/chart-tooltip-card';
import { ChartContainer, ChartTooltip } from '@/components/ui/chart';
import { getFirstName } from '@/data/owners';
import type { TimelinePoint } from '@/lib/trends';
import { cn } from '@/lib/utils';

type OwnerLinesChartProps = {
  points: TimelinePoint[];
  /** Drawn in color; everyone else is gray. */
  selected: string;
  onSelect: (ownerId: string) => void;
  label: string;
  formatX: (x: number) => string;
  formatValue?: (value: number) => string;
  /** Places, so 1 goes at the top and every line gets its name. */
  ranks?: boolean;
};

export function OwnerLinesChart({
  points,
  selected,
  onSelect,
  label,
  formatX,
  formatValue = String,
  ranks = false,
}: OwnerLinesChartProps) {
  const last = points.length - 1;
  const ownerIds = Object.keys(points[last].values);
  // The last line drawn sits on top. Recharts only gets that right on a fresh
  // chart, hence the key below.
  const ordered = [...ownerIds.filter((id) => id !== selected), selected];

  return (
    <ChartContainer
      config={{}}
      role="group"
      aria-label={label}
      className="aspect-auto h-80 w-full"
    >
      <LineChart
        key={selected}
        data={points}
        margin={{ top: 12, right: 52, bottom: 0, left: 0 }}
      >
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="x"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={12}
        />
        <YAxis
          width={ranks ? 28 : 36}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          tickFormatter={formatValue}
          {...(ranks && {
            reversed: true,
            domain: [1, ownerIds.length],
            ticks: ownerIds.map((_, index) => index + 1),
            interval: 0,
          })}
        />
        {!ranks && <ReferenceLine y={0} stroke="var(--muted-foreground)" />}
        <ChartTooltip
          isAnimationActive={false}
          content={({ active, payload }) => {
            const point = payload?.[0]?.payload as TimelinePoint | undefined;
            if (!active || !point) return null;
            const rows = Object.entries(point.values).sort(
              ([, a], [, b]) => (a - b) * (ranks ? 1 : -1)
            );
            return (
              <ChartTooltipCard title={formatX(point.x)}>
                {rows.map(([id, value]) => (
                  <div
                    key={id}
                    className={cn(
                      'flex justify-between gap-4 text-muted-foreground',
                      id === selected && 'font-semibold text-foreground'
                    )}
                  >
                    <span>{getFirstName(id)}</span>
                    <span className="tabular-nums">{formatValue(value)}</span>
                  </div>
                ))}
              </ChartTooltipCard>
            );
          }}
        />
        {ordered.map((id) => {
          const isSelected = id === selected;
          const color = isSelected
            ? 'var(--chart-1)'
            : 'color-mix(in oklab, var(--muted-foreground) 35%, var(--card))';
          return (
            <Line
              key={id}
              dataKey={(point: TimelinePoint) => point.values[id]}
              name={getFirstName(id)}
              type={ranks ? 'monotone' : 'linear'}
              stroke={color}
              strokeWidth={isSelected ? 3 : 1.5}
              strokeLinecap="round"
              dot={false}
              activeDot={isSelected ? { r: 4, fill: color } : false}
              isAnimationActive={false}
              className="cursor-pointer"
              onClick={() => onSelect(id)}
              label={({ x, y, index }) =>
                index === last && (ranks || isSelected) ? (
                  <text
                    key={id}
                    x={Number(x) + 8}
                    y={Number(y)}
                    dy="0.35em"
                    className={cn(
                      'cursor-pointer fill-muted-foreground',
                      isSelected && 'fill-foreground font-semibold'
                    )}
                    onClick={() => onSelect(id)}
                  >
                    {getFirstName(id)}
                  </text>
                ) : (
                  <g key={`${id}-${index}`} />
                )
              }
            />
          );
        })}
      </LineChart>
    </ChartContainer>
  );
}
