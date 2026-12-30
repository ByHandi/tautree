"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import Icon from "@/components/ui/icon";
import { NAV_ITEMS, isCurrentPage } from "@/lib/navigation";

/** The five pages at the bottom of the screen, on mobile only. */
export function AppTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      data-slot="app-tab-bar"
      className="fixed inset-x-0 bottom-0 z-20 border-t bg-card pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:hidden"
    >
      <ul className="flex px-1">
        {NAV_ITEMS.map((item) => (
          // Equal widths, unless a label needs more room on a very narrow phone.
          <li key={item.href} className="min-w-fit flex-1">
            <Link
              href={item.href}
              aria-current={isCurrentPage(pathname, item.href) ? "page" : undefined}
              className="flex h-15 min-w-11 flex-col items-center justify-center gap-1 rounded-md text-xs font-medium text-muted-foreground max-[22rem]:text-[0.6875rem] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=page]:text-foreground aria-[current=page]:[&_svg]:text-brand"
            >
              <Icon name={item.icon} className="size-4.5" />
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
