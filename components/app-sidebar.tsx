"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { AccountMenu } from "@/components/account-menu";
import { Logo } from "@/components/logo";
import Icon from "@/components/ui/icon";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import type { ShellUser } from "@/lib/current-user";
import { ADMIN_NAV_ITEM, NAV_ITEMS, isCurrentPage } from "@/lib/navigation";

type NavItem = (typeof NAV_ITEMS)[number] | typeof ADMIN_NAV_ITEM;

function NavLink({ item }: { item: NavItem }) {
  const isCurrent = isCurrentPage(usePathname(), item.href);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={isCurrent} tooltip={item.title}>
        <Link href={item.href} aria-current={isCurrent ? "page" : undefined}>
          <Icon name={item.icon} />
          <span>{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function AppSidebar({ user }: { user: ShellUser }) {
  const { isMobile } = useSidebar();
  // The top bar and tab bar take over on mobile, so there's no drawer.
  if (isMobile) return null;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center justify-between px-4 pt-5 pb-3 group-data-[collapsible=icon]:flex-col">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 rounded-md font-semibold outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <Logo className="size-5" />
          </span>
          <span className="group-data-[collapsible=icon]:hidden">Tautree</span>
        </Link>
        <SidebarTrigger className="text-muted-foreground" />
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label="Main" className="flex flex-col gap-3 px-4 py-2">
          <SidebarMenu>
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </SidebarMenu>

          {user.isAdmin && (
            <SidebarGroup>
              <SidebarGroupLabel>Admin</SidebarGroupLabel>
              <SidebarMenu>
                <NavLink item={ADMIN_NAV_ITEM} />
              </SidebarMenu>
            </SidebarGroup>
          )}
        </nav>
      </SidebarContent>

      <SidebarFooter className="px-4 pb-4">
        {user.username && (
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="View public page">
                <Link href={`/${user.username}`} target="_blank" rel="noreferrer">
                  <Icon name="external-link" />
                  <span>View public page</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
        <AccountMenu user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

export default AppSidebar;
