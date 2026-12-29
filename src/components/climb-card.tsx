import { Suspense, useState } from 'react';
import { LazyOwnerLinesChart } from '@/components/lazy-charts';
import { OwnerPicker } from '@/components/owner-picker';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { seasons } from '@/data/seasons';
import type { Scope } from '@/lib/stats';
import { getClimb, type ClimbMetric } from '@/lib/trends';

function formatNet(value: number): string {
  if (value === 0) return '0';
  return `${value > 0 ? '+' : '−'}${Math.abs(value)}`;
}

export function ClimbCard({ scope }: { scope: Scope }) {
  const [metric, setMetric] = useState<ClimbMetric>('net');
  const [picked, setPicked] = useState<string>();

  const points = getClimb(seasons, scope, metric);
  const latest = Object.entries(points.at(-1)!.values).sort(
    ([, a], [, b]) => b - a
  );
  const selected = picked ?? latest[0][0];

  return (
    <Card>
      <CardHeader>
        <CardTitle>The climb</CardTitle>
        <CardDescription>
          {metric === 'net' ? 'Wins minus losses' : 'Total wins'} after each
          season. Tap a name to follow them.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          value={metric}
          aria-label="What to plot"
          onValueChange={(next) => next && setMetric(next as ClimbMetric)}
        >
          <ToggleGroupItem value="net" className="px-3!">
            Wins minus losses
          </ToggleGroupItem>
          <ToggleGroupItem value="wins" className="px-3!">
            Total wins
          </ToggleGroupItem>
        </ToggleGroup>
        <Suspense fallback={<div className="h-80" />}>
          <LazyOwnerLinesChart
            points={points}
            selected={selected}
            onSelect={setPicked}
            label="Career wins by owner after each season"
            formatX={(year) => `Through ${year}`}
            formatValue={metric === 'net' ? formatNet : undefined}
          />
        </Suspense>
        <OwnerPicker
          ownerIds={latest.map(([id]) => id)}
          value={selected}
          onChange={setPicked}
        />
      </CardContent>
    </Card>
  );
}
