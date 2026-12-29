import { Suspense, type ReactNode } from 'react';
import { LazyScoreSpreadChart } from '@/components/lazy-charts';
import { OwnerLink } from '@/components/owner-link';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getOwnerName } from '@/data/owners';
import { seasons } from '@/data/seasons';
import { formatLuck, formatPoints, formatRecord } from '@/lib/format';
import { getSeasonLuck, type SeasonLuck } from '@/lib/luck';
import {
  getGames,
  getMargins,
  getScores,
  getStreaks,
  isRegularSeasonOver,
  top,
  winPct,
  type Margin,
  type Score,
  type Streak,
} from '@/lib/stats';
import { getScoreBuckets } from '@/lib/trends';

type Entry = { title: ReactNode; detail: string; value: string };

const when = ({ year, week }: { year: number; week: number }) =>
  `${year}, week ${week}`;

function scoreEntry(score: Score): Entry {
  return {
    title: <OwnerLink ownerId={score.ownerId} />,
    detail: `vs ${getOwnerName(score.opponentId)} · ${when(score)}`,
    value: score.points.toFixed(2),
  };
}

function marginEntry(margin: Margin): Entry {
  return {
    title: (
      <>
        <OwnerLink ownerId={margin.winnerId} /> over{' '}
        <OwnerLink ownerId={margin.loserId} />
      </>
    ),
    detail: margin.margin === 0 ? `${when(margin)} · tiebreaker` : when(margin),
    value: margin.margin.toFixed(2),
  };
}

function streakEntry(streak: Streak): Entry {
  return {
    title: <OwnerLink ownerId={streak.ownerId} />,
    detail:
      streak.start.year === streak.end.year
        ? `${streak.start.year}, weeks ${streak.start.week}–${streak.end.week}`
        : `${when(streak.start)} to ${when(streak.end)}`,
    value: String(streak.length),
  };
}

function luckEntry(season: SeasonLuck): Entry {
  return {
    title: <OwnerLink ownerId={season.ownerId} />,
    detail: `${season.year} · ${season.wins} wins, ${season.expectedWins.toFixed(1)} expected`,
    value: formatLuck(season.luck),
  };
}

const games = getGames(seasons, ['regular', 'playoff']);
const regularGames = getGames(seasons, ['regular']);
const scores = getScores(games);
const margins = getMargins(games);
const averageScore =
  scores.reduce((sum, { points }) => sum + points, 0) / scores.length;
const bucketSize = 10;
const scoreBuckets = getScoreBuckets(scores, bucketSize);
const seasonRecords = seasons
  .filter(isRegularSeasonOver)
  .flatMap((season) =>
    season.teams.map((team) => ({ ...team, year: season.year }))
  );

const seasonLuck = seasons.filter(isRegularSeasonOver).flatMap(getSeasonLuck);

const sections: { title: string; description?: string; entries: Entry[] }[] = [
  {
    title: 'Highest scores',
    entries: top(scores, (s) => s.points).map(scoreEntry),
  },
  {
    title: 'Lowest scores',
    entries: top(scores, (s) => s.points, 'lowest').map(scoreEntry),
  },
  {
    title: 'Biggest blowouts',
    entries: top(margins, (m) => m.margin).map(marginEntry),
  },
  {
    title: 'Closest games',
    entries: top(margins, (m) => m.margin, 'lowest').map(marginEntry),
  },
  {
    title: 'Longest win streaks',
    description: 'Regular season, carrying over between years',
    entries: top(getStreaks(regularGames, 'win'), (s) => s.length).map(
      streakEntry
    ),
  },
  {
    title: 'Longest losing streaks',
    description: 'Regular season, carrying over between years',
    entries: top(getStreaks(regularGames, 'loss'), (s) => s.length).map(
      streakEntry
    ),
  },
  {
    title: 'Best seasons',
    description: 'Regular season record',
    entries: top(seasonRecords, winPct).map((team) => ({
      title: <OwnerLink ownerId={team.ownerId} />,
      detail: `${team.name} · ${team.year}`,
      value: formatRecord(team),
    })),
  },
  {
    title: 'Worst seasons',
    description: 'Regular season record',
    entries: top(seasonRecords, winPct, 'lowest').map((team) => ({
      title: <OwnerLink ownerId={team.ownerId} />,
      detail: `${team.name} · ${team.year}`,
      value: formatRecord(team),
    })),
  },
  {
    title: 'Luckiest seasons',
    description: 'Wins above what their weekly scores deserved',
    entries: top(seasonLuck, (s) => s.luck).map(luckEntry),
  },
  {
    title: 'Unluckiest seasons',
    description: 'Wins below what their weekly scores deserved',
    entries: top(seasonLuck, (s) => s.luck, 'lowest').map(luckEntry),
  },
];

export function RecordsPage() {
  return (
    <>
      <PageHeader
        title="Records"
        description="Regular season and playoffs since 2018, no consolation games"
      />
      <Card>
        <CardHeader>
          <CardTitle>Every score</CardTitle>
          <CardDescription>
            How often teams land in each {bucketSize}-point range. The average
            is {formatPoints(averageScore)}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-56" />}>
            <LazyScoreSpreadChart buckets={scoreBuckets} size={bucketSize} />
          </Suspense>
        </CardContent>
      </Card>
      <div className="grid gap-6 md:grid-cols-2">
        {sections.map(({ title, description, entries }) => (
          <Card key={title}>
            <CardHeader>
              <CardTitle>{title}</CardTitle>
              {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
            <CardContent>
              <ol className="divide-y">
                {entries.map((entry, index) => (
                  <li
                    key={index}
                    className="flex items-center justify-between gap-4 py-2"
                  >
                    <div className="min-w-0">
                      <div className="font-medium">{entry.title}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {entry.detail}
                      </div>
                    </div>
                    <span className="text-lg font-semibold tabular-nums">
                      {entry.value}
                    </span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
