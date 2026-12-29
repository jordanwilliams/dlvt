import {
  getGames,
  isRegularSeasonOver,
  type Scope,
  type Score,
} from '@/lib/stats';
import type { Season } from '@/lib/types';

/** One value per owner at each point; owners not in the league yet are absent. */
export type TimelinePoint = { x: number; values: Record<string, number> };

const oldestFirst = (seasons: Season[]) =>
  [...seasons].sort((a, b) => a.year - b.year);

export type ClimbMetric = 'wins' | 'net';

/**
 * Running total by year of wins, or wins minus losses, for the owners in the
 * latest season.
 */
export function getClimb(
  seasons: Season[],
  scope: Scope,
  metric: ClimbMetric
): TimelinePoint[] {
  const ordered = oldestFirst(seasons);
  const current = new Set(ordered.at(-1)?.teams.map((team) => team.ownerId));
  const totals: Record<string, number> = {};

  return ordered.map((season) => {
    for (const { ownerId } of season.teams) {
      if (current.has(ownerId)) totals[ownerId] ??= 0;
    }
    for (const { home, away, winner } of getGames([season], [scope])) {
      if (winner === 'tie') continue;
      for (const { ownerId } of [home, away]) {
        if (!(ownerId in totals)) continue;
        if (ownerId === winner) totals[ownerId] += 1;
        else if (metric === 'net') totals[ownerId] -= 1;
      }
    }
    return { x: season.year, values: { ...totals } };
  });
}

export type Trend = {
  ownerId: string;
  /** Wins in the last `span` seasons. */
  recent: number;
  /** Wins in the `span` seasons before that. */
  previous: number;
  change: number;
  /** Wins per season across both spans, oldest first. */
  wins: number[];
};

export type Trends = {
  recentYears: number[];
  previousYears: number[];
  trends: Trend[];
};

/**
 * Regular season wins over the last few seasons against the few before, most
 * improved first. Skips a season in progress and owners who missed one.
 */
export function getTrends(seasons: Season[], span = 3): Trends {
  const window = oldestFirst(seasons)
    .filter(isRegularSeasonOver)
    .slice(-span * 2);
  const years = window.map(({ year }) => year);
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

  const trends = (window.at(-1)?.teams ?? []).flatMap(({ ownerId }) => {
    const wins = window.flatMap(
      ({ teams }) => teams.find((t) => t.ownerId === ownerId)?.wins ?? []
    );
    if (wins.length < span * 2) return [];
    const previous = sum(wins.slice(0, span));
    const recent = sum(wins.slice(span));
    return [{ ownerId, recent, previous, change: recent - previous, wins }];
  });

  return {
    previousYears: years.slice(0, span),
    recentYears: years.slice(span),
    trends: trends.sort((a, b) => b.change - a.change || b.recent - a.recent),
  };
}

/**
 * Each team's place after every finished regular season week, by record then
 * points. The last week uses the real seeds, which can break ties differently.
 */
export function getWeeklyRanks(season: Season): TimelinePoint[] {
  const totals = new Map(
    season.teams.map(({ ownerId }) => [ownerId, { wins: 0, points: 0 }])
  );
  const weeks: TimelinePoint[] = [];

  for (let week = 1; week <= season.regularSeasonWeeks; week += 1) {
    const matchups = season.matchups.filter(
      (matchup) => matchup.type === 'regular' && matchup.week === week
    );
    if (matchups.length === 0 || matchups.some((m) => m.winner === null)) break;

    for (const { home, away, winner } of matchups) {
      for (const { ownerId, points } of [home, away]) {
        const total = totals.get(ownerId);
        if (!total) continue;
        total.points += points;
        if (winner === ownerId) total.wins += 1;
        if (winner === 'tie') total.wins += 0.5;
      }
    }

    const ranked = [...totals].sort(
      ([, a], [, b]) => b.wins - a.wins || b.points - a.points
    );
    weeks.push({
      x: week,
      values: Object.fromEntries(ranked.map(([id], index) => [id, index + 1])),
    });
  }

  if (weeks.length === season.regularSeasonWeeks) {
    weeks[weeks.length - 1].values = Object.fromEntries(
      season.teams.map(({ ownerId, seed }) => [ownerId, seed])
    );
  }
  return weeks;
}

export type ScoreBucket = { from: number; count: number };

/** Scores grouped into even ranges, including empty ones in between. */
export function getScoreBuckets(scores: Score[], size = 10): ScoreBucket[] {
  if (scores.length === 0) return [];
  const indexes = scores.map(({ points }) => Math.floor(points / size));
  const first = Math.min(...indexes);
  const counts = Array.from(
    { length: Math.max(...indexes) - first + 1 },
    () => 0
  );
  for (const index of indexes) counts[index - first] += 1;
  return counts.map((count, i) => ({ from: (first + i) * size, count }));
}
