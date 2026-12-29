import { OwnerLink } from '@/components/owner-link';
import { champions } from '@/data/league';
import { getTitleCounts } from '@/lib/stats';

export function TitlesList() {
  return (
    <ol className="divide-y">
      {getTitleCounts(champions).map(({ ownerId, years }) => (
        <li
          key={ownerId}
          className="flex items-center justify-between gap-4 py-2"
        >
          <div>
            <div className="font-medium">
              <OwnerLink ownerId={ownerId} />
            </div>
            <div className="text-xs text-muted-foreground tabular-nums">
              {years.join(', ')}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span aria-hidden>{'🏆'.repeat(years.length)}</span>
            <span className="w-4 text-right text-lg font-semibold tabular-nums">
              {years.length}
            </span>
          </div>
        </li>
      ))}
    </ol>
  );
}
