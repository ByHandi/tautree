import Link from "next/link";

import { Wordmark } from "@/components/wordmark";

/**
 * A page with a single thing to do: the logo, a title, one line of text, and what to do next.
 * Used for signing in, onboarding, and the not-found and error pages.
 */
export function CenteredPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-12">
      <div className="flex w-full max-w-sm flex-col items-center gap-8">
        <Link
          href="/"
          className="rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Wordmark />
        </Link>
        <div className="flex flex-col gap-2 text-center">
          <h1 className="text-title font-semibold tracking-tight text-balance">{title}</h1>
          <p className="text-balance text-muted-foreground">{description}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
