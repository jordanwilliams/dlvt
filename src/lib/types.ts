export type Owner = {
  id: string;
  name: string;
};

export type GameType = 'regular' | 'playoff' | 'consolation';

export type MatchupSide = {
  ownerId: string;
  points: number;
};

export type Matchup = {
  week: number;
  type: GameType;
  home: MatchupSide;
  away: MatchupSide;
  /** Owner id, 'tie', or null while the game is undecided. */
  winner: string | null;
};

export type SeasonTeam = {
  ownerId: string;
  name: string;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
  seed: number;
  /** Final placement after the playoffs; null until the season ends. */
  finalRank: number | null;
};

export type Season = {
  year: number;
  regularSeasonWeeks: number;
  playoffTeams: number;
  teams: SeasonTeam[];
  matchups: Matchup[];
};
