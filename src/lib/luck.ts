import type { Season } from '@/lib/types';

export type SeasonLuck = {
  ownerId: string;
  year: number;
  /** Ties count as half a win. */
  wins: number;
  /** Wins if everyone played everyone each week, scaled to one game a week. */
  expectedWins: number;
  luck: number;
  /** Weeks with the league's top score, shared if tied. */
  weeklyHighs: number;
};

/** Regular season only. Weeks that aren't final yet are left out. */
export function getSeasonLuck(season: Season): SeasonLuck[] {
  const results = new Map<string, SeasonLuck>(
    season.teams.map(({ ownerId }) => [
      ownerId,
      {
        ownerId,
        year: season.year,
        wins: 0,
        expectedWins: 0,
        luck: 0,
        weeklyHighs: 0,
      },
    ])
  );

  for (let week = 1; week <= season.regularSeasonWeeks; week += 1) {
    const matchups = season.matchups.filter(
      (matchup) => matchup.type === 'regular' && matchup.week === week
    );
    if (matchups.some((matchup) => matchup.winner === null)) continue;

    const scores = matchups.flatMap(({ home, away, winner }) =>
      [home, away].map((side) => ({ ...side, winner }))
    );
    const high = Math.max(...scores.map(({ points }) => points));

    for (const { ownerId, points, winner } of scores) {
      const result = results.get(ownerId);
      if (!result) continue;
      const beaten = scores.filter((other) => points > other.points).length;
      const tied = scores.filter((other) => points === other.points).length - 1;
      result.expectedWins += (beaten + tied / 2) / (scores.length - 1);
      if (winner === ownerId) result.wins += 1;
      if (winner === 'tie') result.wins += 0.5;
      if (points === high) result.weeklyHighs += 1;
    }
  }

  return [...results.values()].map((result) => ({
    ...result,
    luck: result.wins - result.expectedWins,
  }));
}
