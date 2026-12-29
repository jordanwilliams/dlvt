import { Link, useParams } from '@tanstack/react-router';
import { Suspense } from 'react';
import { LazyFinishChart } from '@/components/lazy-charts';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { champions, getTeamName } from '@/data/league';
import { getOwnerName, owners } from '@/data/owners';
import { seasons } from '@/data/seasons';
import { toiletBowls } from '@/data/toilet-bowls';
import {
  formatLuck,
  formatPct,
  formatPoints,
  formatRecord,
} from '@/lib/format';
import {
  getCareers,
  getGames,
  getHeadToHead,
  getScores,
  top,
  winPct,
} from '@/lib/stats';
import { getFinalsRecords } from '@/lib/title-history';

export function OwnerPage() {
  const { ownerId } = useParams({ from: '/owners/$ownerId' });
  const owner = owners.find(({ id }) => id === ownerId);
  if (!owner) return <PageHeader title="Owner not found" />;
  return <OwnerDetails ownerId={ownerId} />;
}

function OwnerDetails({ ownerId }: { ownerId: string }) {
  const career = getCareers(seasons, champions, toiletBowls, 'regular').find(
    (c) => c.ownerId === ownerId
  )!;
  const playoffs = getCareers(seasons, champions, toiletBowls, 'playoff').find(
    (c) => c.ownerId === ownerId
  )!;
  const titleYears = champions
    .filter((c) => c.ownerId === ownerId)
    .map(({ year }) => year)
    .sort();
  const toiletBowlYears = toiletBowls
    .filter((t) => t.ownerId === ownerId)
    .map(({ year }) => year);

  const scores = getScores(getGames(seasons, ['regular', 'playoff'])).filter(
    (score) => score.ownerId === ownerId
  );
  const [best] = top(scores, (s) => s.points);
  const [worst] = top(scores, (s) => s.points, 'lowest');

  const finals = getFinalsRecords(seasons).find((f) => f.ownerId === ownerId);

  const history = seasons.flatMap((season) => {
    const team = season.teams.find((t) => t.ownerId === ownerId);
    return team ? [{ ...team, year: season.year }] : [];
  });

  const finishes = history
    .flatMap((team) =>
      team.finalRank === null
        ? []
        : [
            {
              year: team.year,
              rank: team.finalRank,
              record: formatRecord(team),
              lostToiletBowl: toiletBowlYears.includes(team.year),
            },
          ]
    )
    .reverse();

  const regularGames = getGames(seasons, ['regular']);
  const opponents = owners
    .map(({ id }) => ({
      id,
      record: getHeadToHead(regularGames, ownerId, id),
    }))
    .filter(({ record }) => record.wins + record.losses + record.ties > 0)
    .sort((a, b) => winPct(b.record) - winPct(a.record));

  const stats = [
    {
      label: 'Titles',
      value: titleYears.length,
      detail: titleYears.join(', '),
    },
    {
      label: 'Regular season',
      value: formatRecord(career),
      detail: `${formatPct(career.winPct)} win pct`,
    },
    {
      label: 'Playoffs',
      value: formatRecord(playoffs),
      detail: `${career.playoffAppearances} of ${history.length} ${history.length === 1 ? 'season' : 'seasons'}`,
    },
    {
      label: 'Championship games',
      value: finals ? `${finals.wins}-${finals.losses}` : '0-0',
      detail: 'Since 2018',
    },
    {
      label: 'Luck',
      value: formatLuck(career.luck),
      detail: 'Wins vs. expected',
    },
    {
      label: 'Points per game',
      value: formatPoints(career.pointsPerGame),
      detail: 'Regular season',
    },
    {
      label: 'Weekly high scores',
      value: career.weeklyHighs,
      detail: 'Regular season',
    },
    {
      label: 'Best score',
      value: best.points.toFixed(2),
      detail: `${best.year}, week ${best.week}`,
    },
    {
      label: 'Worst score',
      value: worst.points.toFixed(2),
      detail: `${worst.year}, week ${worst.week}`,
    },
    {
      label: 'Toilet bowls',
      value: toiletBowlYears.length,
      detail: toiletBowlYears.join(', '),
    },
  ];

  return (
    <>
      <PageHeader
        title={getOwnerName(ownerId)}
        description={getTeamName(ownerId)}
      />

      <Card>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-5">
            {stats.map(({ label, value, detail }) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd>
                  <div className="text-2xl font-semibold tabular-nums">
                    {value}
                  </div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {detail}
                  </div>
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {finishes.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Finish by season</CardTitle>
            <CardDescription>
              Final placement after the playoffs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Suspense fallback={<div className="h-56" />}>
              <LazyFinishChart
                finishes={finishes}
                teams={seasons[0].teams.length}
              />
            </Suspense>
          </CardContent>
        </Card>
      )}

      <div className="grid items-start gap-6 md:grid-cols-[3fr_2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Seasons</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Year</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead className="text-right">Record</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">
                    PF
                  </TableHead>
                  <TableHead className="text-right">Finish</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((team) => (
                  <TableRow key={team.year}>
                    <TableCell className="font-medium tabular-nums">
                      <Link
                        to="/seasons/$year"
                        params={{ year: String(team.year) }}
                        className="underline-offset-4 hover:underline"
                      >
                        {team.year}
                      </Link>
                    </TableCell>
                    <TableCell className="w-full max-w-0 truncate text-xs text-muted-foreground">
                      {team.name}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatRecord(team)}
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums sm:table-cell">
                      {formatPoints(team.pointsFor)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {team.finalRank === 1 && '🏆 '}
                      {toiletBowlYears.includes(team.year) && '🚽 '}
                      {team.finalRank ?? '–'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Against everyone</CardTitle>
            <CardDescription>Regular season, best to worst</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="divide-y">
              {opponents.map(({ id, record }) => (
                <li key={id}>
                  <Link
                    to="/head-to-head"
                    search={{ a: ownerId, b: id }}
                    className="flex justify-between gap-4 py-2 underline-offset-4 hover:underline"
                  >
                    <span className="font-medium">{getOwnerName(id)}</span>
                    <span className="tabular-nums">{formatRecord(record)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
