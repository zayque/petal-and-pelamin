"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Heart, Menu, Orbit, UserRound, X } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { CATEGORIES } from "@/lib/catalog";
import { Logo } from "./brand";
import { StudioButton } from "./studio-button";

const pages = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/packages", "Packages"],
  ["/about", "Our story"],
  ["/contact", "Consultation"],
];
export function Masthead({ name, admin, count }: { name?: string; admin: boolean; count: number }) {
  const path = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  useEffect(close, [path]);
  const current = (url: string) =>
    path === url || (url === "/services" && path.startsWith("/services/")) ? "page" : undefined;
  return (
    <header className="masthead no-print">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:bg-blush-900 focus:p-3">
        Skip to content
      </a>
      <div className="mast-bar">
        <nav aria-label="Main">
          <button className="mast-icon" aria-label="Open menu" onClick={() => drawer.current?.showModal()}>
            <Menu size={22} />
          </button>
          {pages.slice(1, 3).map(([url, label]) => (
            <Link key={url} aria-current={current(url)} className="mast-text" href={url}>
              {label}
            </Link>
          ))}
          <StudioButton className="mast-text">
            <Orbit size={16} />
            3D studio
          </StudioButton>
        </nav>
        <Logo />
        <nav aria-label="Planning">
          <Link href="/contact" aria-current={current("/contact")} className="mast-text">
            Consultation <ArrowUpRight size={16} />
          </Link>
          <Link href="/cart" aria-label={`Wishlist, ${count} items`} className="mast-icon relative">
            <Heart size={19} />
            {count > 0 && (
              <span key={count} className="wishlist-count absolute -right-1 top-0 rounded-full bg-[#efd09a] px-1.5 text-[10px] text-blush-900">
                {count}
              </span>
            )}
          </Link>
          <Link
            className="mast-user"
            href={name ? "/account" : "/login"}
            aria-label={name ? "My bookings" : "Sign in"}
          >
            <UserRound size={18} />
            <span>{name ? "My bookings" : "Sign in"}</span>
          </Link>
        </nav>
      </div>
      <dialog
        ref={drawer}
        className="directory"
        aria-label="Site directory"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <div
          onClick={(e) => {
            if ((e.target as Element).closest("a")) close();
          }}
        >
          <div className="flex items-center justify-between">
            <Logo />
            <button className="mast-icon" aria-label="Close menu" onClick={close}>
              <X />
            </button>
          </div>
          <nav aria-label="All pages">
            {pages.map(([url, label]) => (
              <Link href={url} aria-current={current(url)} key={url}>
                {label}
                <ArrowUpRight size={19} />
              </Link>
            ))}
            <StudioButton className="directory-studio" beforeOpen={close}>
              Bulan Purnama <span className="atelier-label">3D studio</span>
            </StudioButton>
          </nav>
          <div className="grid grid-cols-2 gap-4 py-6 text-sm">
            {CATEGORIES.filter((c) => c.key !== "PACKAGE").map((c) => (
              <Link key={c.key} href={`/services?c=${c.slug}`}>
                {c.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-5 border-t border-white/25 pt-6 text-sm text-[#f0d09c]">
            <Link href={name ? "/account" : "/login"}>{name ? "My bookings" : "Sign in"}</Link>
            <Link href="/cart">Wishlist ({count})</Link>
            {admin && <Link href="/admin">Admin dashboard</Link>}
            {name ? (
              <form action={logout}>
                <button>Sign out</button>
              </form>
            ) : (
              <Link href="/register">Create account</Link>
            )}
          </div>
        </div>
      </dialog>
    </header>
  );
}
