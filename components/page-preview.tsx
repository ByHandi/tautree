"use client";

import { ProfileView } from "@/components/profile-view";
import { ShareDialog } from "@/components/share-button";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Icon from "@/components/ui/icon";
import type { PublicProfile } from "@/lib/public-profile";
import { cn } from "@/lib/utils";

/** What the preview needs: the page as visitors get it (null while suspended) and its address. */
export type PreviewData = { profile: PublicProfile | null; url: string };

/**
 * The public page, to look at only. `inert` keeps its contents out of the tab order and away from
 * clicks; the scrolling box around it stays reachable, so it can be scrolled with the keyboard.
 */
function PreviewScreen({
  profile,
  zoom,
  className,
}: {
  profile: PublicProfile | null;
  zoom?: number;
  className?: string;
}) {
  if (!profile) {
    return (
      <div className={cn("flex items-center justify-center bg-muted p-6 text-center", className)}>
        <p className="text-body text-muted-foreground">
          Visitors can’t see your page right now because your account is suspended.
        </p>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-label="Preview of your public page"
      tabIndex={0}
      className={cn(
        "flex [scrollbar-width:none] flex-col overflow-y-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:outline-ring",
        className,
      )}
    >
      <div inert className="flex flex-1 shrink-0 flex-col" style={{ zoom }}>
        <ProfileView profile={profile} isPreview />
      </div>
    </div>
  );
}

/**
 * A dashboard page with a phone-sized preview at the right, below the page header. The preview
 * stays in view while the page scrolls, and only shows when there's room for both.
 */
export function PreviewLayout({
  header,
  preview: { profile, url },
  children,
}: {
  header: React.ReactNode;
  preview: PreviewData;
  children: React.ReactNode;
}) {
  return (
    <div className="@container">
      <div className="flex flex-col gap-6">
        {header}

        <div className="flex items-start gap-10">
          <div className="min-w-0 flex-1">{children}</div>

          <section
            aria-labelledby="live-preview"
            className="sticky top-8 hidden w-76 shrink-0 flex-col gap-3 @[54rem]:flex"
          >
            {/* Laid out at a real phone's width (about 380px), then scaled down to fit. */}
            <PreviewScreen
              profile={profile}
              zoom={0.8}
              className="h-[min(39.5rem,calc(100dvh-7.5rem))] rounded-[1.75rem] border"
            />
            <div className="flex items-center">
              <h2 id="live-preview" className="mr-auto text-small text-muted-foreground">
                Live preview
              </h2>
              {profile && (
                <>
                  <ShareDialog url={url} username={profile.username ?? ""}>
                    <Button variant="ghost" size="icon" aria-label="Share your page">
                      <Icon name="share-2" />
                    </Button>
                  </ShareDialog>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Open your page"
                    className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
                  >
                    <Icon name="external-link" />
                  </a>
                </>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/** Opens the preview full screen, inside a `PreviewLayout` that's too narrow for the side one. */
export function PreviewButton({ profile }: { profile: PublicProfile | null }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="@[54rem]:hidden">
          <Icon name="eye" />
          Preview
        </Button>
      </DialogTrigger>
      <DialogContent className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 p-0 sm:max-w-none">
        <div className="border-b pt-[max(1rem,env(safe-area-inset-top))] pr-14 pb-3 pl-4">
          <DialogTitle className="pr-0 text-base">Preview</DialogTitle>
          <DialogDescription>Includes changes you haven’t saved yet.</DialogDescription>
        </div>
        <PreviewScreen profile={profile} className="min-h-0 flex-1" />
      </DialogContent>
    </Dialog>
  );
}
