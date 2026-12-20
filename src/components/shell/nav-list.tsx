import Link from "next/link";
import { Icon } from "./icons";
import { NAV } from "./nav";

/**
 * Sidebar links on desktop, bottom tab bar on phones (below md).
 * Pure: the active item comes from ActiveNav so a static fallback can render while the path resolves.
 */
export function NavList({ active, isAdmin }: { active: string | null; isAdmin: boolean }) {
  const items = NAV.filter((n) => !n.adminOnly || isAdmin);
  return (
    <ul className="flex flex-1 flex-row md:flex-col md:gap-0.5 md:overflow-y-auto">
      {items.map((item, i) => {
        const showGroup = i === 0 || items[i - 1].group !== item.group;
        const current = active === item.href;
        return (
          <li key={item.href} className="flex flex-1 flex-col md:flex-none">
            {showGroup && (
              <span className="hidden px-3 pt-3.5 pb-1.5 text-[0.66rem] font-bold uppercase tracking-[0.16em] text-[#8a8a8a] md:block">
                {item.group}
              </span>
            )}
            <Link
              href={item.href}
              aria-label={item.label}
              aria-current={current ? "page" : undefined}
              className={`group relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-[10px] px-0.5 py-1.5 text-[0.66rem] font-semibold transition-colors md:flex-row md:justify-start md:gap-3 md:px-3 md:py-2.5 md:text-[15px] ${
                current ? "text-white md:bg-[#1e1e1e]" : "text-[#a9a9a9] hover:text-white md:hover:bg-[#171717]"
              }`}
            >
              {current && (
                <span
                  aria-hidden
                  className="absolute -top-1.5 left-1/4 right-1/4 h-[3px] rounded-b-[3px] bg-gold md:top-2 md:bottom-2 md:-left-3.5 md:right-auto md:h-auto md:w-[3px] md:rounded-r-[3px] md:rounded-bl-none"
                />
              )}
              <Icon name={item.icon} className={`size-5 ${current ? "text-gold" : ""}`} />
              <span className="hidden md:inline">{item.label}</span>
              <span className="md:hidden">{item.short}</span>
              {item.badge && (
                <em className="ml-auto hidden rounded-md bg-gold px-1.5 py-px text-[0.62rem] font-extrabold not-italic text-on-gold md:inline">
                  {item.badge}
                </em>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
