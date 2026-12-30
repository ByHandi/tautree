import { cn } from "@/lib/utils";

/** A titled card: the building block of every dashboard page. */
function SectionCard({
  title,
  description,
  action,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <section
      data-slot="section-card"
      className={cn("flex min-w-0 flex-col gap-4 rounded-lg border bg-card p-4 md:p-5", className)}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-base font-semibold">{title}</h2>
          {description && <p className="text-small text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export { SectionCard };
