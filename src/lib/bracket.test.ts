import { describe, expect, it } from 'vitest';
import { seasons } from '@/data/seasons';
import { getBracket } from '@/lib/bracket';

const finished = seasons.filter((season) =>
  season.teams.some((team) => team.finalRank === 1)
);

describe('getBracket', () => {
  it.each(finished.map((season) => [season.year, season] as const))(
    '%i winners advance to the next round',
    (_, season) => {
      const bracket = getBracket(season)!;
      const finalists = [
        bracket.final!.home.ownerId,
        bracket.final!.away.ownerId,
      ];
      for (const { byeOwnerId, quarterfinal, matchup } of bracket.semifinals) {
        const semifinalists = [matchup!.home.ownerId, matchup!.away.ownerId];
        expect(semifinalists.sort()).toEqual(
          [byeOwnerId, quarterfinal!.winner].sort()
        );
        expect(finalists).toContain(matchup!.winner);
      }
      const champion = season.teams.find((team) => team.finalRank === 1);
      expect(bracket.final!.winner).toBe(champion!.ownerId);
    }
  );

  it('is null before the playoffs', () => {
    const season = {
      ...finished[0],
      matchups: finished[0].matchups.filter((m) => m.type === 'regular'),
    };
    expect(getBracket(season)).toBeNull();
  });
});
