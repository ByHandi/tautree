import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { APP_DOMAIN } from "@/lib/site";
import { cn } from "@/lib/utils";

const steps = [
  { title: "Choose your username", text: `It becomes your address: ${APP_DOMAIN}/you.` },
  { title: "Add your links", text: "Paste them in. Icons for known sites are added for you." },
  { title: "Share your page", text: "Put the address in your bio, or print the QR code." },
];

export function Steps() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-12 md:px-8 md:py-16">
      <h2 className="text-3xl font-semibold tracking-tight">Get started in 3 steps</h2>
      <ol className="mt-8 grid gap-8 md:grid-cols-3 md:gap-6">
        {steps.map(({ title, text }, index) => (
          <li key={title} className="flex gap-4 border-t border-input pt-5">
            <span aria-hidden className="text-xl font-semibold text-brand tabular-nums">
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="text-pretty wrap-anywhere text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 pt-12 pb-20 md:px-8 md:pt-16 md:pb-28">
      <div className="flex flex-col items-center gap-6 rounded-2xl bg-accent px-6 py-14 text-center text-accent-foreground md:py-20">
        <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          One address for everything you make
        </h2>
        <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }))}>
          Create your page
        </Link>
      </div>
    </section>
  );
}
