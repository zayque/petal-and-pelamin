"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Orbit } from "lucide-react";
import {StudioButton} from "./studio-button";

const slides = [
  {
    image: "bulan.webp",
    title: "Bulan",
    accent: "Purnama",
    alt: "A gilded crescent framed by roses and suspended lanterns",
    href: "/services?c=dais",
    label: "Browse pelamin",
  },
  {
    image: "garden.png",
    title: "Taman",
    accent: "Melati",
    alt: "Ivory roses and a velvet loveseat in a sunlit garden",
    href: "/services?c=halls",
    label: "Explore venues",
  },
  {
    image: "couple.jpg",
    title: "Janji",
    accent: "Sehati",
    alt: "Newlyweds holding a white bouquet",
    href: "/packages",
    label: "See packages",
  },
];

export function WeddingHero() {
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  return (
    <section aria-label="Wedding inspiration" className="atelier">
      <Image
        key={index}
        priority
        fill
        sizes="100vw"
        src={"/images/site/" + slide.image}
        alt={slide.alt}
        className="atelier-art"
      />
      <div className="atelier-inner">
        <div className="atelier-copy">
          <p className="atelier-label">✧ &nbsp; Petal &amp; Pelamin &nbsp; / &nbsp; Collection 2027</p>
          <h1 aria-live="polite" key={slide.title}>
            {slide.title}
            <em>{slide.accent}</em>
          </h1>
          <p className="max-w-[24rem] text-sm leading-6 text-[#fff7e8]/90 sm:text-base sm:leading-7">
            {
              [
                "A wedding beneath a golden moon. Pair your pelamin with a venue, bridal attire and a photobooth.",
                "Follow the scent of jasmine from the garden to the ballroom. Find a venue for your wedding day.",
                "Bring the ceremony and reception together with a package for your guest list.",
              ][index]
            }
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <StudioButton className="btn bg-[#f5d79e] text-[#102520] hover:bg-cream">
              <Orbit size={19} /> {index === 0 ? "Enter 3D studio" : "View Bulan in 3D"}
            </StudioButton>
            <Link href={slide.href} className="flex items-center gap-2 text-sm font-medium hover:underline">
              {slide.label}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="atelier-gallery">
          <button
            aria-label="Previous image"
            onClick={() => setIndex((index + slides.length - 1) % slides.length)}
          >
            <ArrowLeft size={18} />
          </button>
          <span className="text-xs tracking-widest">0{index + 1}</span>
          <span className="flex items-center gap-2">
            {slides.map((item, i) => (
              <button
                key={item.title}
                aria-label={item.title + " " + item.accent}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              />
            ))}
          </span>
          <span className="text-xs tracking-widest">03</span>
          <button aria-label="Next image" onClick={() => setIndex((index + 1) % slides.length)}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
