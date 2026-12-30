import Link from "next/link";

import type { Metadata } from "next";

import { CenteredPage } from "@/components/centered-page";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Check your email — Tautree",
};

/** Doesn't name the address: the page doesn't know it, and it shouldn't be in the URL. */
export default function CheckEmailPage() {
  return (
    <CenteredPage
      title="Check your email"
      description="We sent you a sign-in link. Open it to continue, and check your spam folder if it’s not there."
    >
      <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>
        Back to sign in
      </Link>
    </CenteredPage>
  );
}
