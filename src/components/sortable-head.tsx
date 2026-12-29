import { ArrowDown, ArrowUp } from 'lucide-react';
import { TableHead } from '@/components/ui/table';

type SortableHeadProps = {
  label: string;
  /** Full name of the column, for tooltips and screen readers. */
  title: string;
  /** Current direction, or undefined when another column is sorted. */
  direction?: 'ascending' | 'descending';
  onSort: () => void;
  className?: string;
};

export function SortableHead({
  label,
  title,
  direction,
  onSort,
  className,
}: SortableHeadProps) {
  const Icon = direction === 'ascending' ? ArrowUp : ArrowDown;

  return (
    <TableHead className={className} aria-sort={direction}>
      <button
        type="button"
        title={title}
        aria-label={`Sort by ${title.toLowerCase()}`}
        className="relative h-10 cursor-pointer"
        onClick={onSort}
      >
        {/* Out of the flow, so sorting never shifts the columns. */}
        {direction && (
          <Icon
            className="absolute top-1/2 right-full size-3 -translate-y-1/2"
            aria-hidden
          />
        )}
        {label}
      </button>
    </TableHead>
  );
}
