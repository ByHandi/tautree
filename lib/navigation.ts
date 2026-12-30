/** The dashboard's pages, in the order the sidebar and the mobile tab bar show them. */
export const NAV_ITEMS = [
  { title: "Dashboard", href: "/dashboard", icon: "layout-dashboard" },
  { title: "Links", href: "/dashboard/links", icon: "link" },
  { title: "Analytics", href: "/dashboard/analytics", icon: "chart-no-axes-column" },
  { title: "Appearance", href: "/dashboard/appearance", icon: "palette" },
  { title: "Settings", href: "/dashboard/settings", icon: "settings" },
] as const;

/** Only shown to admins. The pages themselves check the role, this is just the menu entry. */
export const ADMIN_NAV_ITEM = { title: "Moderation", href: "/admin", icon: "shield" } as const;

/**
 * Whether a menu entry is the current page. A page below it counts too (`/admin/users/1` →
 * Moderation), except for the dashboard home, which every other page sits below.
 */
export function isCurrentPage(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  return href !== "/dashboard" && pathname.startsWith(`${href}/`);
}
