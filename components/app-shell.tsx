import { cookies } from "next/headers";

import AppSidebar from "@/components/app-sidebar";
import { AppTabBar } from "@/components/app-tab-bar";
import { AppTopBar } from "@/components/app-top-bar";
import { SidebarProvider } from "@/components/ui/sidebar";
import type { ShellUser } from "@/lib/current-user";

/** The navigation around every signed-in page: a sidebar on desktop, a top and tab bar on mobile. */
export async function AppShell({ user, children }: { user: ShellUser; children: React.ReactNode }) {
  // Restore the persisted collapse state (set as a cookie on toggle) so a
  // reload doesn't snap the sidebar back to its default-open state.
  const sidebarOpen = (await cookies()).get("sidebar_state")?.value !== "false";

  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <AppSidebar user={user} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopBar user={user} />
        {/* The bottom padding keeps the end of the page clear of the fixed tab bar. */}
        <main className="mx-auto w-full max-w-300 flex-1 py-6 pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(var(--tab-bar-height)+env(safe-area-inset-bottom)+1.5rem)] pl-[max(1rem,env(safe-area-inset-left))] md:px-10 md:pt-8 md:pb-10">
          {children}
        </main>
        <AppTabBar />
      </div>
    </SidebarProvider>
  );
}
