import { useEffect, type ReactNode } from 'react';

type PageHeaderProps = {
  title: string;
  description?: string;
  /** Browser tab title, when it differs from the heading. */
  documentTitle?: string;
  children?: ReactNode;
};

export function PageHeader({
  title,
  description,
  documentTitle = `${title} · DLVT`,
  children,
}: PageHeaderProps) {
  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}
