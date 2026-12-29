import { Link } from '@tanstack/react-router';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <>
      <PageHeader title="Page not found" />
      <Button asChild>
        <Link to="/">Go home</Link>
      </Button>
    </>
  );
}
