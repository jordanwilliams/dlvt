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
import { getStandings } from '@/lib/stats';
import { getWeeklyRanks } from '@/lib/trends';
import type { Season } from '@/lib/types';

/** Regular season places week by week, following the top team at first. */
export function StandingsRaceCard({ season }: { season: Season }) {
  const standings = getStandings(season);
  const [selected, setSelected] = useState(standings[0].ownerId);
  const points = getWeeklyRanks(season);
  if (points.length < 2) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Standings race</CardTitle>
        <CardDescription>
          Place after each regular season week. Tap a name to follow them.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Suspense fallback={<div className="h-80" />}>
          <LazyOwnerLinesChart
            points={points}
            selected={selected}
            onSelect={setSelected}
            label="Place in the standings after each week"
            formatX={(week) => `Week ${week}`}
            ranks
          />
        </Suspense>
        <OwnerPicker
          ownerIds={standings.map(({ ownerId }) => ownerId)}
          value={selected}
          onChange={setSelected}
        />
      </CardContent>
    </Card>
  );
}
