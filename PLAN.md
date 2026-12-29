# DLVT

League history for the DLVT: browse a season, or compare owners across all of them.

## Stack

Vite, React, TypeScript, Tailwind, shadcn/ui, Recharts, TanStack Router, Vercel. No backend.

## Data

- ESPN league 1594305, 2018 on, synced into committed JSON
- 2013–2017: champions only (lost in ESPN's backend switch)
- Toilet bowl losers are kept by hand and override ESPN

## Pages

- [x] **Home**: titles per owner, then the current season's playoffs or matchups, and who is trending
- [x] **Seasons**: standings, week-by-week race, playoff bracket, weekly matchups
- [x] **Champions**: titles per owner, championship game records, winners by year
- [x] **Owners**: career stats, finish by season, every season, record against everyone
- [x] **All-time**: wins over time, sortable owner stats, regular season or playoffs
- [x] **Head-to-head**: any two owners' games, margin of each, plus the full grid
- [x] **Records**: spread of every score, top scores, blowouts, close games, streaks, best and worst seasons

## Luck

Actual wins minus expected wins, regular season only. Each week, expected wins
is the share of the league a team outscored: beating 7 of 9 teams is worth 0.78.

## Next

- [x] Deploy to Vercel and move `dlvt.vercel.app` over
- [ ] Sync the final 2026 results and add its toilet bowl loser

## Ideas

- Automatic weekly sync
- Consolation games on Seasons, including the toilet bowl
- Draft history
- Offline support (service worker)
