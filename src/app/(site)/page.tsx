import { WeddingHero } from "@/components/wedding-hero";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { SectionHeading } from "@/components/brand";
import { ServiceCard } from "@/components/service-card";
import { CATEGORIES } from "@/lib/catalog";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const STEPS = [
  { n: "01", title: "Discover", body: "Browse venues, pelamin, attire and photobooths with honest prices and real photos." },
  { n: "02", title: "Pick your date", body: "Live calendars show what's free, so there's no back-and-forth over WhatsApp." },
  { n: "03", title: "Lock it in", body: "Pay a 30% deposit online. Your date is held and your planner reaches out within a day." },
];

const TESTIMONIALS = [
  {
    quote: "We booked the hall, pelamin and my dress in one evening. The calendar showed exactly which Saturdays were free. No stress at all!",
    name: "Nurul & Hakim",
    meta: "Blush Ballroom · June 2026",
  },
  {
    quote: "Package B was such good value. The Melati menu got so many compliments, and the DJ-MC kept everyone smiling.",
    name: "Farah & Danial",
    meta: "Package B · March 2026",
  },
  {
    quote: "The Ivory Rose pelamin looked even more beautiful in person. Our photos are dreamy.",
    name: "Aina & Syafiq",
    meta: "Ivory Rose pelamin · Oct 2026",
  },
];

export default async function HomePage() {
  const [featured, counts] = await Promise.all([
    db.service.findMany({
      where: { isActive: true, isFeatured: true, category: { not: "PACKAGE" } },
      orderBy: { createdAt: "asc" },
      take: 6,
    }),
    db.service.groupBy({ by: ["category"], where: { isActive: true }, _count: true }),
  ]);
  const countFor = (k: string) => counts.find((c) => c.category === k)?._count ?? 0;

  return (
    <>
      <WeddingHero />
      <section className="container-pp pt-12 pb-6">
        <div className="mb-7 flex items-center justify-between gap-3">
          <h2 className="text-[7.2vw] font-medium sm:text-5xl">Explore our services</h2>
          <Link href="/services" className="flex shrink-0 items-center gap-2 text-sm font-semibold text-blush-700 hover:underline">
            View all <ArrowRight size={17}/>
          </Link>
        </div>
        <div className="service-portals grid grid-cols-2 gap-4 md:grid-cols-5">
          {CATEGORIES.map(c => (
            <Link key={c.key} href={c.key === "PACKAGE" ? "/packages" : `/services?c=${c.slug}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-blush-100 last:col-span-2 last:aspect-[2/1] md:last:col-span-1 md:last:aspect-[4/5]">
              <Image src={c.key === "HALL" ? "/images/halls/garden-hall.jpg" : c.key === "PACKAGE" ? "/images/site/couple.jpg" : c.image}
                alt="" fill sizes="(min-width:768px) 20vw,50vw" className="object-cover transition duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-linear-to-t from-black/75 via-transparent to-transparent"/>
              <ArrowUpRight className="absolute bottom-5 right-3 size-5 text-white transition group-hover:-translate-y-1"/>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="font-display text-xl font-semibold lg:text-2xl">{c.short}</p>
                <p className="text-xs">{countFor(c.key)} options</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ───────── Featured ───────── */}
      <section className="container-pp py-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading align="left" eyebrow="Couples' favourites" title="Loved this season" />
          <Link href="/services" className="btn-ghost">
            See all services →
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((s, i) => (
            <ServiceCard key={s.id} service={s} priority={i < 3} />
          ))}
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section className="py-20">
        <div className="container-pp">
          <div className="planning-guide px-6 py-16 sm:px-12">
            <SectionHeading eyebrow="How it works" title="From shortlist to deposit" />
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map((s) => (
                <div key={s.n} className="card p-8">
                  <span className="font-display text-5xl font-medium text-[#916b36]">{s.n}</span>
                  <h3 className="mt-4 text-3xl font-semibold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Testimonials ───────── */}
      <section className="container-pp py-12">
        <SectionHeading eyebrow="Kind words" title="From our newlyweds" />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="card relative p-8">
              <span className="absolute top-4 right-6 font-display text-7xl leading-none text-blush-200">“</span>
              <blockquote className="relative text-base leading-relaxed text-ink/90">{t.quote}</blockquote>
              <figcaption className="mt-6">
                <p className="font-display italic text-3xl text-blush-600">{t.name}</p>
                <p className="text-xs text-muted">{t.meta}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="container-pp py-20">
        <div className="relative overflow-hidden consult-banner px-8 py-16 text-center text-white sm:px-16">

          <h2 className="relative text-4xl font-semibold text-white sm:text-5xl">Plan your kenduri with us</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-white/85">
            Book a free 30-minute consultation with our planners. We’ll shortlist venues and styles for your budget.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn bg-white text-blush-700 hover:bg-blush-50">
              Book a consultation
            </Link>
            <Link href="/register" className="btn border border-white/50 text-white hover:bg-white/10">
              Create a free account
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
