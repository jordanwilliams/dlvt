import { OwnerLink } from '@/components/owner-link';
import type { Matchup, MatchupSide } from '@/lib/types';
import { cn } from '@/lib/utils';

type MatchupRowProps = {
  matchup: Matchup;
  label?: string;
  /** Playoff seeds by owner id, shown next to names. */
  seeds?: Record<string, number>;
};

export function MatchupRow({ matchup, label, seeds }: MatchupRowProps) {
  const { home, away, winner } = matchup;

  function renderSide(side: MatchupSide) {
    return (
      <div
        className={cn(
          'flex justify-between gap-4',
          winner === side.ownerId ? 'font-semibold' : 'text-muted-foreground'
        )}
      >
        <span className="truncate">
          {seeds && (
            <span className="mr-2 text-xs font-normal text-muted-foreground tabular-nums">
              {seeds[side.ownerId]}
            </span>
          )}
          <OwnerLink ownerId={side.ownerId} />
        </span>
        <span className="tabular-nums">
          {winner === null ? '–' : side.points.toFixed(2)}
        </span>
      </div>
    );
  }

  return (
    <div className="w-full space-y-1 rounded-lg border bg-card p-3 text-sm">
      {(label || winner === null) && (
        <div className="text-xs text-muted-foreground">
          {[label, winner === null && 'Not final'].filter(Boolean).join(' · ')}
        </div>
      )}
      {renderSide(away)}
      {renderSide(home)}
    </div>
  );
}
