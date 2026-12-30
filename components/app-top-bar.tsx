import Link from "next/link";

import { AccountSheet } from "@/components/account-menu";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import type { ShellUser } from "@/lib/current-user";
import { cn } from "@/lib/utils";

/** The logo, the public page, and the account at the top of the screen, on mobile only. */
export function AppTopBar({ user }: { user: ShellUser }) {
  return (
    <header className="sticky top-0 z-20 border-b bg-background pt-[env(safe-area-inset-top)] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] md:hidden">
      <div className="flex h-14 items-center gap-2">
        <Link
          href="/dashboard"
          className="mr-auto flex items-center gap-2.5 rounded-md font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Logo className="size-5" />
          </span>
          Tautree
        </Link>
        {user.username && (
          <Link
            href={`/${user.username}`}
            target="_blank"
            rel="noreferrer"
            aria-label="View public page"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
          >
            <Icon name="external-link" />
          </Link>
        )}
        <AccountSheet user={user} />
      </div>
    </header>
  );
}
