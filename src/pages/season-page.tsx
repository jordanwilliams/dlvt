import { useNavigate, useParams } from '@tanstack/react-router';
import { MatchupsCard } from '@/components/matchups-card';
import { PageHeader } from '@/components/page-header';
import { PlayoffsCard } from '@/components/playoffs-card';
import { StandingsRaceCard } from '@/components/standings-race-card';
import { StandingsTable } from '@/components/standings-table';
import {
  Card,
  CardContent,
  CardDescription,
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
import { seasons } from '@/data/seasons';
import type { Season } from '@/lib/types';

export function SeasonPage() {
  const { year } = useParams({ from: '/seasons/$year' });
  const navigate = useNavigate();
  const season = seasons.find((s) => String(s.year) === year);

  return (
    <>
      <PageHeader title={season ? `${year} season` : 'Season not found'}>
        <Select
          value={season ? year : ''}
          onValueChange={(next) =>
            navigate({ to: '/seasons/$year', params: { year: next } })
          }
        >
          <SelectTrigger aria-label="Season">
            <SelectValue placeholder="Pick a season" />
          </SelectTrigger>
          <SelectContent>
            {seasons.map((s) => (
              <SelectItem key={s.year} value={String(s.year)}>
                {s.year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageHeader>
      {season && <SeasonDetails key={season.year} season={season} />}
    </>
  );
}

function SeasonDetails({ season }: { season: Season }) {
  const isFinal = season.teams.some((team) => team.finalRank !== null);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>{isFinal ? 'Final standings' : 'Standings'}</CardTitle>
          <CardDescription>
            {isFinal
              ? 'Placement after playoffs, regular season record'
              : 'Regular season seeding'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StandingsTable season={season} />
        </CardContent>
      </Card>
      <StandingsRaceCard season={season} />
      <PlayoffsCard season={season} />
      <MatchupsCard season={season} />
    </>
  );
}
