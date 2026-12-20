"use client";

import { usePathname } from "next/navigation";
import { NAV, pageHeading } from "./nav";
import { NavList } from "./nav-list";

export function ActiveNav({ isAdmin }: { isAdmin: boolean }) {
  const path = usePathname();
  const active = NAV.find((n) => n.match(path))?.href ?? null;
  return <NavList active={active} isAdmin={isAdmin} />;
}

export function PageHeading() {
  const { group, title } = pageHeading(usePathname());
  return (
    <>
      <div className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-muted">{group}</div>
      <div className="truncate font-display text-lg font-bold">{title}</div>
    </>
  );
}
