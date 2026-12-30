import type { Viewport } from "next";

import { AppShell } from "@/components/app-shell";
import { requireAdmin } from "@/lib/admin";
import { getShellUser } from "@/lib/current-user";

// Draw behind the notch and home indicator; the shell adds the safe-area padding.
export const viewport: Viewport = { viewportFit: "cover" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // DB-truthful gate — the edge middleware only checks that the user is logged in. A layout can
  // be skipped on client-side navigation, so every admin page and action checks again.
  await requireAdmin();

  return <AppShell user={await getShellUser()}>{children}</AppShell>;
}
