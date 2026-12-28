import { Search } from "lucide-react";
import { collectionDate, earliestBookableDate } from "@/lib/availability";
import { toISODate, eventDate } from "@/lib/format";
import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import Link from "next/link";
import { CollectionHeading } from "@/components/collection-heading";
import { ServiceCard } from "@/components/service-card";
import { CATEGORIES, categoryBySlug } from "@/lib/catalog";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Services" };
export const dynamic = "force-dynamic";

const SORTS = {
  popular: { label: "Popular", orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }] },
  "price-asc": { label: "Price ↑", orderBy: [{ price: "asc" }] },
  "price-desc": { label: "Price ↓", orderBy: [{ price: "desc" }] },
} satisfies Record<string, { label: string; orderBy: Prisma.ServiceOrderByWithRelationInput[] }>;

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string; q?: string; date?: string; sort?: string }>;
}) {
  const { c, q, sort, date } = await searchParams;
  const day = collectionDate(date);
  const selected = day ? toISODate(day) : undefined;
  const closed =
    day && (await db.blockedDate.findFirst({ where: { date: day, serviceId: null }, select: { id: true } }));
  const category = categoryBySlug(c);
  const sortKey = (
    sort && Object.prototype.hasOwnProperty.call(SORTS, sort) ? sort : "popular"
  ) as keyof typeof SORTS;
  const query = typeof q === "string" ? q.trim().slice(0, 80) : undefined;

  const services = closed
    ? []
    : await db.service.findMany({
        where: {
          isActive: true,
          ...(day
            ? {
                bookingItems: { none: { eventDate: day, booking: { status: { not: "CANCELLED" } } } },
                blockedDates: { none: { date: day } },
              }
            : {}),
          ...(category ? { category: category.key } : {}),
          ...(query
            ? {
                OR: [
                  { name: { contains: query } },
                  { tagline: { contains: query } },
                  { location: { contains: query } },
                ],
              }
            : {}),
        },
        orderBy: SORTS[sortKey].orderBy,
      });

  const href = (params: { c?: string; sort?: string; clearDate?: boolean }) => {
    const sp = new URLSearchParams();
    const nc = "c" in params ? params.c : c;
    const ns = params.sort ?? sort;
    if (selected && !params.clearDate) sp.set("date", selected);
    if (nc) sp.set("c", nc);
    if (query) sp.set("q", query);
    if (ns && ns !== "popular") sp.set("sort", ns);
    const s = sp.toString();
    return s ? `/services?${s}` : "/services";
  };

  return (
    <div className="container-pp py-8">
      <CollectionHeading
        number="Service directory"
        title={category?.label ?? "The wedding collection"}
        intro={
          category?.blurb ??
          "Browse venues, pelamin, attire and photobooths. Enter your date to see what’s available."
        }
        image={category?.image ?? "/images/site/garden.png"}
      />
      <div className="catalogue-tools">
        <nav className="catalogue-tabs" aria-label="Categories">
          <Link
            href={href({ c: undefined })}
            aria-current={!category ? "page" : undefined}
            className={`chip shrink-0 ${!category ? "chip-active" : ""}`}
          >
            All
          </Link>
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.key}
              href={href({ c: cat.slug })}
              aria-current={category?.key === cat.key ? "page" : undefined}
              className={`chip shrink-0 ${category?.key === cat.key ? "chip-active" : ""}`}
            >
              {cat.short}
            </Link>
          ))}
        </nav>

        <form className="date-search" action="/services" key={JSON.stringify([query, selected])}>
          {sort && <input type="hidden" name="sort" value={sortKey} />}
          {c && <input type="hidden" name="c" value={c} />}
          <label>
            <Search size={16} />
            <input
              type="search"
              name="q"
              defaultValue={query}
              aria-label="Search services"
              placeholder="Service or location"
            />
          </label>
          <label>
            Wedding date
            <input type="date" name="date" min={toISODate(earliestBookableDate())} defaultValue={selected} />
          </label>
          <button className="btn-primary">Check availability</button>
        </form>
      </div>
      {date && !day && (
        <p className="mt-4 text-peach-800" role="alert">
          Choose a valid date from {eventDate(earliestBookableDate())}. Showing all dates.
        </p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {services.length} {services.length === 1 ? "result" : "results"}
          {query && <> for “{query}”</>}
          {day && (
            <>
              {" "}
              · {eventDate(day)}{" "}
              <Link href={href({ clearDate: true })} className="ml-2 underline">
                Clear date
              </Link>
            </>
          )}
        </p>
        <div className="flex rounded-full bg-white p-1 ring-1 ring-blush-200">
          {Object.entries(SORTS).map(([k, v]) => (
            <Link
              key={k}
              href={href({ sort: k })}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${sortKey === k ? "bg-blush-500 text-white" : "text-blush-800 hover:bg-blush-50"}`}
            >
              {v.label}
            </Link>
          ))}
        </div>
      </div>

      {services.length === 0 ? (
        <div className="card mt-12 p-8 text-center">
          <p className="font-display text-3xl text-blush-800">Nothing matches just yet</p>
          <p className="mt-2 text-muted">Try another search or browse all services.</p>
          <Link href="/services" className="btn-soft mt-6">
            Clear filters
          </Link>
        </div>
      ) : (
        <>
          <div key={JSON.stringify([query,selected,sortKey,c])} className="catalogue-results mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <ServiceCard key={s.id} service={s} date={selected} priority={i < 3} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
