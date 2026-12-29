import { Link } from '@tanstack/react-router';
import { MatchupsCard } from '@/components/matchups-card';
import { PageHeader } from '@/components/page-header';
import { PlayoffsCard } from '@/components/playoffs-card';
import { StandingsTable } from '@/components/standings-table';
import { TitlesList } from '@/components/titles-list';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { latestSeason } from '@/data/league';
import { getBracket } from '@/lib/bracket';

export function HomePage() {
  const isFinal = latestSeason.teams.some((team) => team.finalRank !== null);
  const nextGame = latestSeason.matchups.find((m) => m.winner === null);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Titles</CardTitle>
          <CardDescription>Since 2013</CardDescription>
          <CardAction>
            <Button asChild variant="outline" size="sm">
              <Link to="/champions">All champions</Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <TitlesList />
        </CardContent>
      </Card>

      <PageHeader title={`${latestSeason.year} season`} documentTitle="DLVT">
        <Button asChild variant="outline" size="sm">
          <Link
            to="/seasons/$year"
            params={{ year: String(latestSeason.year) }}
          >
            Full season
          </Link>
        </Button>
      </PageHeader>

      {getBracket(latestSeason) ? (
        <PlayoffsCard season={latestSeason} />
      ) : (
        <MatchupsCard season={latestSeason} initialWeek={nextGame?.week} />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Standings</CardTitle>
          <CardDescription>
            {isFinal ? 'Final placement' : 'Regular season seeding'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StandingsTable season={latestSeason} />
        </CardContent>
      </Card>
    </>
  );
}
