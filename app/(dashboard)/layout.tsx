import { redirect } from "next/navigation";

import type { Viewport } from "next";

import { AppShell } from "@/components/app-shell";
import { getShellUser } from "@/lib/current-user";

// Draw behind the notch and home indicator; the shell adds the safe-area padding.
export const viewport: Viewport = { viewportFit: "cover" };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getShellUser();
  // DB-truthful username gate (the edge middleware can't read the DB).
  if (!user.username) redirect("/onboarding");

  return <AppShell user={user}>{children}</AppShell>;
}
