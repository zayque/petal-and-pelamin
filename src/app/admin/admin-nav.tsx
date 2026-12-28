"use client";

import { LayoutDashboard, BookOpen, Flower2, CalendarDays, Mail, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: BookOpen },
  { href: "/admin/services", label: "Services", icon: Flower2 },
  { href: "/admin/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/customers", label: "Customers", icon: Users },
];

export function AdminNav({ badges }: { badges: Record<string, number> }) {
  const path = usePathname();
  const selected = ITEMS.findIndex((item) =>
    item.href === "/admin" ? path === "/admin" : path.startsWith(item.href),
  );
  return (
    <nav className="-mx-1 flex gap-1 overflow-x-auto lg:mx-0 lg:flex-col" aria-label="Admin">
      {selected >= 0 && (
        <span
          aria-hidden
          className="admin-marker"
          style={{ transform: `translateY(calc(${selected} * (100% + 4px)))` }}
        />
      )}
      {ITEMS.map((item, index) => {
        const active = selected === index;
        const badge = badges[item.href];
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
              active ? "bg-[#f2dab0] text-blush-900" : "text-white/85 hover:bg-white/10"
            }`}
          >
            <item.icon size={18} strokeWidth={1.55} aria-hidden />
            {item.label}
            {badge > 0 && (
              <span
                className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold ${active ? "bg-white/60" : "bg-blush-100 text-blush-700"}`}
              >
                {badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
