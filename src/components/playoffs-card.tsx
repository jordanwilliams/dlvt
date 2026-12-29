import { PlayoffBracket } from '@/components/playoff-bracket';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getBracket } from '@/lib/bracket';
import type { Season } from '@/lib/types';

export function PlayoffsCard({ season }: { season: Season }) {
  const bracket = getBracket(season);
  if (!bracket) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Playoffs</CardTitle>
      </CardHeader>
      <CardContent>
        <PlayoffBracket bracket={bracket} season={season} />
      </CardContent>
    </Card>
  );
}
