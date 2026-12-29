import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Scope } from '@/lib/stats';

type ScopeToggleProps = {
  value: Scope;
  onChange: (scope: Scope) => void;
};

export function ScopeToggle({ value, onChange }: ScopeToggleProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={0}
      value={value}
      aria-label="Games to include"
      // Radix sends '' when the active item is pressed again.
      onValueChange={(next) => next && onChange(next as Scope)}
    >
      <ToggleGroupItem value="regular" className="px-3!">
        Regular season
      </ToggleGroupItem>
      <ToggleGroupItem value="playoff" className="px-3!">
        Playoffs
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
