import { OwnerLink } from '@/components/owner-link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { champions } from '@/data/league';
import { seasons } from '@/data/seasons';
import { toiletBowls } from '@/data/toilet-bowls';
import { formatLuck } from '@/lib/format';
import { getCareers } from '@/lib/stats';

const careers = getCareers(seasons, champions, toiletBowls, 'regular').sort(
  (a, b) => b.luck - a.luck
);
const largest = Math.max(...careers.map(({ luck }) => Math.abs(luck)));

/** A bar per owner from a center line: right for lucky, left for unlucky. */
export function CareerLuckCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Career luck</CardTitle>
        <CardDescription>
          Regular season wins above or below what their weekly scores deserved
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {careers.map(({ ownerId, luck }) => {
            const width = `${(Math.abs(luck) / largest) * 50}%`;
            return (
              <li
                key={ownerId}
                className="grid grid-cols-[8.5rem_minmax(0,1fr)_3rem] items-center gap-3"
              >
                <span className="truncate font-medium">
                  <OwnerLink ownerId={ownerId} />
                </span>
                <span className="relative h-4" aria-hidden>
                  <span className="absolute -inset-y-1.5 left-1/2 w-px bg-border" />
                  <span
                    className={
                      luck >= 0
                        ? 'absolute inset-y-0 left-1/2 rounded-r-sm bg-chart-1'
                        : 'absolute inset-y-0 right-1/2 rounded-l-sm bg-chart-2'
                    }
                    style={{ width }}
                  />
                </span>
                <span className="text-right font-semibold tabular-nums">
                  {formatLuck(luck)}
                </span>
              </li>
            );
          })}
        </ol>
      </CardContent>
    </Card>
  );
}
