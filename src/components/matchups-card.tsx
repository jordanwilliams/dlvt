import { useState } from 'react';
import { MatchupRow } from '@/components/matchup-row';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Season } from '@/lib/types';

type MatchupsCardProps = {
  season: Season;
  initialWeek?: number;
};

export function MatchupsCard({ season, initialWeek = 1 }: MatchupsCardProps) {
  const [week, setWeek] = useState(String(initialWeek));
  const matchups = season.matchups.filter(
    (m) => m.type === 'regular' && String(m.week) === week
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Regular season matchups</CardTitle>
        <CardAction>
          <Select value={week} onValueChange={setWeek}>
            <SelectTrigger size="sm" aria-label="Week">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: season.regularSeasonWeeks }, (_, i) => (
                <SelectItem key={i} value={String(i + 1)}>
                  Week {i + 1}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {matchups.map((matchup) => (
          <MatchupRow key={matchup.home.ownerId} matchup={matchup} />
        ))}
      </CardContent>
    </Card>
  );
}
