import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { getFirstName } from '@/data/owners';

type OwnerPickerProps = {
  ownerIds: string[];
  value: string;
  onChange: (ownerId: string) => void;
};

/** Picks which owner a chart highlights. */
export function OwnerPicker({ ownerIds, value, onChange }: OwnerPickerProps) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="sm"
      value={value}
      aria-label="Owner to highlight"
      className="w-full flex-wrap justify-center"
      // Radix sends '' when the active item is pressed again.
      onValueChange={(next) => next && onChange(next)}
    >
      {ownerIds.map((id) => (
        <ToggleGroupItem key={id} value={id}>
          {getFirstName(id)}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
