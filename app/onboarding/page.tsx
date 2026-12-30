import { redirect } from "next/navigation";

import type { Metadata } from "next";

import { OnboardingForm } from "./onboarding-form";

import { auth } from "@/auth";
import { CenteredPage } from "@/components/centered-page";
import { db } from "@/lib/db";
import { USERNAME_MAX, validateUsername } from "@/lib/username";

export const metadata: Metadata = {
  title: "Choose username — Tautree",
};

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { username: true, email: true, name: true },
  });
  if (!user) redirect("/login");
  if (user.username) redirect("/dashboard");

  const base = (user.name ?? user.email?.split("@")[0] ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, USERNAME_MAX);

  return (
    <CenteredPage
      title="Choose your username"
      description="It becomes your page’s address, and you can’t change it later."
    >
      {/* A suggestion that breaks the rules would greet people with an error. */}
      <OnboardingForm suggestion={validateUsername(base).ok ? base : ""} />
    </CenteredPage>
  );
}
