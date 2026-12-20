export type NavIcon = "home" | "plans" | "map" | "lesson" | "coach" | "progress" | "admin";

export interface NavItem {
  href: string;
  label: string;
  /** Label on the phone bottom tab bar. */
  short: string;
  icon: NavIcon;
  group: "Academy" | "Learn" | "Progress" | "Admin";
  badge?: string;
  adminOnly?: boolean;
  /** Paths that light this item up. */
  match: (path: string) => boolean;
}

export const NAV: NavItem[] = [
  { href: "/", label: "Home", short: "Home", icon: "home", group: "Academy", match: (p) => p === "/" },
  { href: "/plans", label: "Plans & Enrollment", short: "Plans", icon: "plans", group: "Academy", match: (p) => p.startsWith("/plans") || p.startsWith("/billing") },
  { href: "/learn", label: "Quest Map", short: "Quests", icon: "map", group: "Learn", match: (p) => p.startsWith("/learn") && !p.startsWith("/learn/lesson") },
  { href: "/lessons", label: "Lessons", short: "Lessons", icon: "lesson", group: "Learn", match: (p) => p.startsWith("/lessons") || p.startsWith("/learn/lesson") },
  { href: "/analyzer", label: "AI Game Coach", short: "Coach", icon: "coach", group: "Learn", badge: "AI", match: (p) => p.startsWith("/analyzer") },
  { href: "/progress", label: "Parent & Coach", short: "Progress", icon: "progress", group: "Progress", match: (p) => p.startsWith("/progress") },
  { href: "/admin/reviews", label: "Reviews", short: "Admin", icon: "admin", group: "Admin", adminOnly: true, match: (p) => p.startsWith("/admin") },
];

const OTHER: { match: (p: string) => boolean; group: string; title: string }[] = [
  { match: (p) => p.startsWith("/sign-in"), group: "Account", title: "Sign in" },
  { match: (p) => p.startsWith("/sign-up"), group: "Account", title: "Create account" },
  { match: (p) => p.startsWith("/billing"), group: "Academy", title: "Payment" },
];

/** Crumb and title for the top bar. */
export function pageHeading(path: string): { group: string; title: string } {
  const other = OTHER.find((o) => o.match(path));
  if (other) return { group: other.group, title: other.title };
  const item = NAV.find((n) => n.match(path));
  return item ? { group: item.group, title: item.label } : { group: "Academy", title: "Exton Chess Academy" };
}
