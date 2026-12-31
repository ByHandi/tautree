import Link from "next/link";

import { Features } from "./_landing/features";
import { ClosingCta, Steps } from "./_landing/get-started";
import { Hero } from "./_landing/hero";

import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Wordmark } from "@/components/wordmark";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-4 md:px-8">
        <Wordmark />
        <div className="flex items-center gap-2">
          <ThemeToggle className="max-md:size-11" />
          <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>
            Sign in
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <Hero />
        <Features />
        <Steps />
        <ClosingCta />
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-6 md:px-8">
          <Wordmark />
          <span className="text-small text-muted-foreground">One page for all your links</span>
        </div>
      </footer>
    </div>
  );
}
