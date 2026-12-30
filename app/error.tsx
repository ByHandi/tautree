"use client";

import Link from "next/link";

import { useEffect } from "react";

import { CenteredPage } from "@/components/centered-page";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface to server logs / monitoring. `digest` correlates with the
    // server-side stack trace in production builds.
    console.error(error);
  }, [error]);

  return (
    <CenteredPage
      title="Something went wrong"
      description="The page couldn’t be loaded. Try again, or head back home."
    >
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          Back home
        </Link>
      </div>
    </CenteredPage>
  );
}
