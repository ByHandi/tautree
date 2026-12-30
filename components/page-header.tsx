type PageHeaderProps = {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Buttons at the right, full width below the title on mobile. */
  actions?: React.ReactNode;
};

/** The top of every dashboard page. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-title font-semibold tracking-tight wrap-anywhere">{title}</h1>
        {description && <p className="text-body text-muted-foreground">{description}</p>}
      </div>
      {actions && (
        <div className="flex shrink-0 gap-2 max-md:flex-wrap max-md:*:flex-auto">{actions}</div>
      )}
    </div>
  );
}
