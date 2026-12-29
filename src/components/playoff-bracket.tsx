import type { ReactNode } from 'react';
import { MatchupRow } from '@/components/matchup-row';
import { OwnerLink } from '@/components/owner-link';
import type { Bracket } from '@/lib/bracket';
import type { Matchup, Season } from '@/lib/types';

type PlayoffBracketProps = {
  bracket: Bracket;
  season: Season;
};

/** A connected bracket on wide screens, a list of rounds on phones. */
export function PlayoffBracket({ bracket, season }: PlayoffBracketProps) {
  const seeds = Object.fromEntries(
    season.teams.map((team) => [team.ownerId, team.seed])
  );
  const { semifinals, final } = bracket;

  const game = (matchup: Matchup | null) =>
    matchup ? (
      <MatchupRow matchup={matchup} seeds={seeds} />
    ) : (
      <EmptySlot>To be decided</EmptySlot>
    );

  const bye = (ownerId: string) => (
    <EmptySlot>
      <span className="mr-2 text-xs tabular-nums">{seeds[ownerId]}</span>
      <OwnerLink ownerId={ownerId} /> · Bye
    </EmptySlot>
  );

  return (
    <>
      <div className="hidden md:block">
        <div className="mb-3 grid grid-cols-3 gap-10 text-xs font-medium text-muted-foreground">
          <div>Quarterfinals</div>
          <div>Semifinals</div>
          <div>Championship</div>
        </div>
        <div className="grid grid-cols-[calc((200%-2.5rem)/3)_2.5rem_1fr]">
          <div className="grid grid-rows-2">
            {semifinals.map(({ byeOwnerId, quarterfinal, matchup }) => (
              <div
                key={byeOwnerId}
                className="grid grid-cols-[1fr_2.5rem_1fr] py-2"
              >
                <div className="grid grid-rows-2">
                  <Slot>{bye(byeOwnerId)}</Slot>
                  <Slot>{game(quarterfinal)}</Slot>
                </div>
                <Connector />
                <Slot>{game(matchup)}</Slot>
              </div>
            ))}
          </div>
          <Connector />
          <Slot>{game(final)}</Slot>
        </div>
      </div>

      <div className="space-y-5 md:hidden">
        <Round title="Championship">{game(final)}</Round>
        <Round title="Semifinals">
          {semifinals.map(({ byeOwnerId, matchup }) => (
            <div key={byeOwnerId}>{game(matchup)}</div>
          ))}
        </Round>
        <Round title="Quarterfinals">
          {semifinals.map(({ byeOwnerId, quarterfinal }) => (
            <div key={byeOwnerId}>{game(quarterfinal)}</div>
          ))}
        </Round>
      </div>
    </>
  );
}

function Slot({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 items-center py-1.5">{children}</div>;
}

function EmptySlot({ children }: { children: ReactNode }) {
  return (
    <div className="w-full rounded-lg border border-dashed p-3 text-sm text-muted-foreground">
      {children}
    </div>
  );
}

/** Joins two slots, centered at 25% and 75% of the height, to the next one. */
function Connector() {
  return (
    <div className="flex items-center" aria-hidden>
      <div className="h-1/2 flex-1 rounded-r-md border-y border-r" />
      <div className="flex-1 border-t" />
    </div>
  );
}

function Round({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-medium text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}
