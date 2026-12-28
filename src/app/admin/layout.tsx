import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/brand";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { AdminNav } from "./admin-nav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · Petal & Pelamin" } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const [unread, pending] = await Promise.all([
    db.message.count({ where: { isRead: false } }),
    db.booking.count({ where: { status: "PAID" } }),
  ]);

  return (
    <div className="operations min-h-dvh lg:grid lg:grid-cols-[278px_minmax(0,1fr)]">
      <aside className="no-print ops-rail lg:sticky lg:top-0 lg:h-dvh lg:border-r lg:border-b-0">
        <div className="flex h-full flex-col gap-4 p-4 lg:gap-7 lg:p-6">
          <div className="flex items-center justify-between">
            <Logo href="/admin" />
            <Link href="/" className="text-xs text-white lg:hidden">
              View site ↗
            </Link>
          </div>
          <p className="atelier-label hidden lg:block">Studio operations</p>
          <AdminNav badges={{ "/admin/messages": unread, "/admin/bookings": pending }} />
          <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/20 pt-3 text-sm text-white lg:block lg:pt-5">
            <p className="font-semibold">{session.name}</p>
            <p className="text-xs text-white/70">Administrator</p>
            <div className="flex gap-3 text-xs lg:mt-3">
              <Link href="/" className="hidden text-[#f2dab0] hover:underline lg:block">
                View site
              </Link>
              <form action={logout}>
                <button className="cursor-pointer text-white hover:underline">Sign out</button>
              </form>
            </div>
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}
