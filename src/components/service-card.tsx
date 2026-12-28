import {ArrowUpRight} from "lucide-react";
import type { Service } from "@prisma/client";
import Link from "next/link";
import { categoryMeta } from "@/lib/catalog";
import { money } from "@/lib/format";
import { Img } from "./ui";

export function ServiceCard({ service, date, priority }: { service: Service; date?:string; priority?: boolean }) {
  const cat = categoryMeta(service.category);
  const tall = service.category === "DRESS";
  return (
    <Link
      href={`/services/${service.slug}${date?"?date="+date:""}`}
      className="group catalogue-entry flex flex-col"
    >
      <div className={`relative overflow-hidden rounded-t-[5rem] bg-blush-50 ${tall ? "aspect-[4/3]" : "aspect-[4/3]"}`}>
        <Img
          src={service.imageUrl}
          alt={service.name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={`transition duration-700 group-hover:scale-105 ${tall ? "object-contain p-2" : "object-cover"}`}
        />
        <span className="absolute bottom-0 left-0 bg-cream px-4 py-2 text-[10px] font-semibold tracking-[.16em] uppercase text-blush-700">
          {cat.short}
        </span>
        {service.capacity && (
          <span className="absolute bottom-2 right-2 rounded-full bg-blush-900/70 px-3 py-1 text-xs font-medium text-white backdrop-blur">
            {service.capacity.toLocaleString()} pax
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <h3 className="text-3xl font-semibold transition group-hover:text-blush-600">{service.name}</h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{service.tagline}</p>
        <div className="mt-auto flex items-end justify-between pt-4">
          <p>
            <span className="text-xs text-muted">from </span>
            <span className="text-lg font-bold text-blush-700">{money(service.price)}</span>
            <span className="block text-xs text-muted">{service.priceUnit}</span>
          </p>
          <span className="grid size-10 place-items-center rounded-full bg-blush-100 text-blush-700 transition group-hover:bg-blush-500 group-hover:text-white">
            <ArrowUpRight size={18}/>
          </span>
        </div>
      </div>
    </Link>
  );
}
