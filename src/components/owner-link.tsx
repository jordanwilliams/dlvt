import { Link } from '@tanstack/react-router';
import { getOwnerName } from '@/data/owners';

export function OwnerLink({ ownerId }: { ownerId: string }) {
  return (
    <Link
      to="/owners/$ownerId"
      params={{ ownerId }}
      className="underline-offset-4 hover:underline"
    >
      {getOwnerName(ownerId)}
    </Link>
  );
}
