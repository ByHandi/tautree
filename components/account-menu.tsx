"use client";

import Link from "next/link";

import { useTheme } from "next-themes";
import { useState } from "react";

import { signOutAction } from "@/app/(dashboard)/actions";
import { Button } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
} from "@/components/ui/responsive-dialog";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { UserAvatar } from "@/components/user-avatar";
import type { ShellUser } from "@/lib/current-user";
import { ADMIN_NAV_ITEM } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

type ThemeOption = (typeof THEME_OPTIONS)[number]["value"];

/** Only rendered once a menu is open, so the stored theme is known and can't mismatch the server. */
function ThemeSetting() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-col gap-2">
      <p id="dashboard-theme" className="text-sm font-medium">
        Dashboard theme
      </p>
      <SegmentedControl
        aria-labelledby="dashboard-theme"
        options={THEME_OPTIONS}
        value={theme as ThemeOption | undefined}
        onChange={setTheme}
      />
    </div>
  );
}

function SignOutButton({ className }: { className?: string }) {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className={cn(
          "flex w-full items-center gap-2.5 rounded-sm text-sm text-destructive outline-none hover:bg-destructive-soft focus-visible:outline-2 focus-visible:outline-ring",
          className,
        )}
      >
        <Icon name="log-out" className="size-4.5" />
        Sign out
      </button>
    </form>
  );
}

function Identity({ user, className }: { user: ShellUser; className?: string }) {
  return (
    <span className={cn("flex min-w-0 flex-1 flex-col text-left", className)}>
      <span className="truncate text-sm font-medium">{user.name || user.username}</span>
      <span className="truncate text-small text-muted-foreground">
        {user.username ? `@${user.username}` : user.email}
      </span>
    </span>
  );
}

/** The account button at the bottom of the sidebar. */
export function AccountMenu({ user }: { user: ShellUser }) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label={`Account: ${user.name || user.username || user.email}`}
        className="flex w-full items-center gap-2.5 rounded-lg border bg-card px-2.5 py-2 outline-none group-data-[collapsible=icon]:w-9 group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:p-0 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <UserAvatar user={user} />
        <Identity user={user} className="group-data-[collapsible=icon]:hidden" />
        <Icon
          name="chevrons-up-down"
          className="size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden"
        />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="start"
        sideOffset={8}
        aria-label="Account"
        className="w-62 gap-2 rounded-lg p-2"
      >
        <div className="p-1">
          <ThemeSetting />
        </div>
        <div className="h-px bg-border" />
        <SignOutButton className="h-9 px-2.5" />
      </PopoverContent>
    </Popover>
  );
}

const sheetItemClass =
  "flex h-12 items-center gap-3 rounded-sm px-1 text-body outline-none focus-visible:outline-2 focus-visible:outline-ring";

/** The avatar in the mobile top bar. Its sheet also holds what the sidebar shows on desktop. */
export function AccountSheet({ user }: { user: ShellUser }) {
  const [open, setOpen] = useState(false);

  return (
    <ResponsiveDialog open={open} onOpenChange={setOpen}>
      <ResponsiveDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Account">
          <UserAvatar user={user} />
        </Button>
      </ResponsiveDialogTrigger>
      <ResponsiveDialogContent className="gap-3">
        <ResponsiveDialogTitle className="sr-only">Account</ResponsiveDialogTitle>
        <ResponsiveDialogDescription className="sr-only">
          Your public page, the dashboard theme, and signing out.
        </ResponsiveDialogDescription>

        <div className="flex items-center gap-3 border-b pr-10 pb-3">
          <UserAvatar user={user} />
          <Identity user={user} />
        </div>

        <div className="flex flex-col">
          {user.username && (
            <Link
              href={`/${user.username}`}
              target="_blank"
              rel="noreferrer"
              className={sheetItemClass}
              onClick={() => setOpen(false)}
            >
              <Icon name="external-link" className="size-4.5" />
              View public page
            </Link>
          )}
          {user.isAdmin && (
            <Link
              href={ADMIN_NAV_ITEM.href}
              className={sheetItemClass}
              onClick={() => setOpen(false)}
            >
              <Icon name={ADMIN_NAV_ITEM.icon} className="size-4.5" />
              {ADMIN_NAV_ITEM.title}
            </Link>
          )}
        </div>

        <ThemeSetting />
        <div className="h-px bg-border" />
        <SignOutButton className="h-12 gap-3 px-1" />
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
