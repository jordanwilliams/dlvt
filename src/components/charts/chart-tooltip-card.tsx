import type { ReactNode } from 'react';

type ChartTooltipCardProps = { title: ReactNode; children: ReactNode };

export function ChartTooltipCard({ title, children }: ChartTooltipCardProps) {
  return (
    <div className="rounded-lg border bg-popover px-2.5 py-1.5 text-xs text-popover-foreground shadow-lg">
      <div className="font-medium">{title}</div>
      {children}
    </div>
  );
}
