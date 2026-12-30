import Link from "next/link";

import { MAIN_SAMPLE, SAMPLE_PAGES } from "./samples";

import { ProfileView } from "@/components/profile-view";
import { buttonVariants } from "@/components/ui/button";
import type { PublicProfile } from "@/lib/public-profile";
import { APP_DOMAIN } from "@/lib/site";
import { cn } from "@/lib/utils";

/** A real public page with sample content, scaled down from a phone's width. */
function SamplePage({ profile }: { profile: PublicProfile }) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] border shadow-lg">
      <div className="flex flex-1 flex-col" style={{ zoom: 0.72 }}>
        <ProfileView profile={profile} isPreview />
      </div>
    </div>
  );
}

/** From the address in the middle, out and down to the side pages, like the branches in the logo. */
function SideBranch({ side }: { side: "left" | "right" }) {
  const line = "absolute border-input";

  return side === "left" ? (
    <>
      <span
        className={cn(
          line,
          "top-0 right-[calc(50%-1px)] h-1/2 w-[calc(100%/6+1px)] rounded-br-3xl border-r-2 border-b-2",
        )}
      />
      <span
        className={cn(
          line,
          "top-[calc(50%-2px)] bottom-0 left-1/6 w-[calc(100%/6+1px)] rounded-tl-3xl border-t-2 border-l-2",
        )}
      />
    </>
  ) : (
    <>
      <span
        className={cn(
          line,
          "top-0 left-[calc(50%-1px)] h-1/2 w-[calc(100%/6+1px)] rounded-bl-3xl border-b-2 border-l-2",
        )}
      />
      <span
        className={cn(
          line,
          "top-[calc(50%-2px)] right-1/6 bottom-0 w-[calc(100%/6+1px)] rounded-tr-3xl border-t-2 border-r-2",
        )}
      />
    </>
  );
}

/** One address that branches into pages in different themes. On phones, into a single page. */
function OneAddress() {
  return (
    <div aria-hidden inert className="mx-auto w-full max-w-4xl">
      <p className="mx-auto w-fit max-w-full rounded-full border border-input bg-card px-5 py-2.5 text-center font-medium wrap-anywhere">
        <span className="text-muted-foreground">{APP_DOMAIN}/</span>you
      </p>

      <div className="relative h-14 md:h-20">
        <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l-2 border-input" />
        <div className="max-md:hidden">
          <SideBranch side="left" />
          <SideBranch side="right" />
        </div>
      </div>

      <div className="grid justify-items-center md:grid-cols-3">
        {SAMPLE_PAGES.map((profile, index) => (
          <div
            key={profile.id}
            className={cn(
              "relative w-full max-w-72 md:px-3",
              index !== MAIN_SAMPLE && "max-md:hidden",
            )}
          >
            <span className="absolute -top-1.25 left-1/2 z-10 size-2.5 -translate-x-1/2 rounded-full bg-brand" />
            <SamplePage profile={profile} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-5 pt-12 pb-12 md:gap-14 md:px-8 md:pt-20 md:pb-20">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center">
        {/* Sized to break the same way in the fallback font, so nothing moves once Onest loads. */}
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-display">
          All your links, on one page
        </h1>
        <p className="max-w-xl text-lg text-pretty text-muted-foreground">
          Put your socials, shop, and videos behind one address. Make the page look like you, and
          see what people click.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }))}>
            Create your page
          </Link>
          <Link href="/login" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
            Sign in
          </Link>
        </div>
      </div>

      <OneAddress />
    </section>
  );
}
