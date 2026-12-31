import Link from "next/link";

import { CenteredPage } from "@/components/centered-page";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageNotFound({ description }: { description: string }) {
  return (
    <CenteredPage title="Page not found" description={description}>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/dashboard" className={cn(buttonVariants())}>
          Create your page
        </Link>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          Back home
        </Link>
      </div>
    </CenteredPage>
  );
}
