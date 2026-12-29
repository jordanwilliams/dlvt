import type { Matchup, Season } from '@/lib/types';

export type BracketSemifinal = {
  /** Skips the first round. Usually seeds 1 and 2, but 3 in 2021. */
  byeOwnerId: string;
  quarterfinal: Matchup | null;
  matchup: Matchup | null;
};

export type Bracket = {
  semifinals: BracketSemifinal[];
  final: Matchup | null;
};

function includesOwner(matchup: Matchup, ownerId: string) {
  return matchup.home.ownerId === ownerId || matchup.away.ownerId === ownerId;
}

/** Six-team bracket with two byes. Null until the playoffs start. */
export function getBracket(season: Season): Bracket | null {
  const round = (number: number) =>
    season.matchups.filter(
      (matchup) =>
        matchup.type === 'playoff' &&
        matchup.week === season.regularSeasonWeeks + number
    );
  const quarterfinals = round(1);
  const semifinals = round(2);
  if (quarterfinals.length === 0) return null;

  const byes = season.teams
    .filter(
      (team) =>
        team.seed <= season.playoffTeams &&
        !quarterfinals.some((m) => includesOwner(m, team.ownerId))
    )
    .sort((a, b) => a.seed - b.seed);

  // Seed 1 meets the 4/5 winner; the other bye gets the remaining game.
  const fourthSeed = season.teams.find((team) => team.seed === 4);
  const playsFourthSeed = (matchup: Matchup) =>
    fourthSeed !== undefined && includesOwner(matchup, fourthSeed.ownerId);

  return {
    semifinals: byes.map(({ ownerId, seed }) => ({
      byeOwnerId: ownerId,
      quarterfinal:
        quarterfinals.find((m) => playsFourthSeed(m) === (seed === 1)) ?? null,
      matchup: semifinals.find((m) => includesOwner(m, ownerId)) ?? null,
    })),
    final: round(3)[0] ?? null,
  };
}
