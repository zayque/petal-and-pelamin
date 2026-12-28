"use client";

import { Expand, X } from "lucide-react";
import { useRef, useState } from "react";
import { Img } from "./ui";

export function ServiceGallery({ photos, name, tall }: { photos: string[]; name: string; tall: boolean }) {
  const [index, setIndex] = useState(0);
  const lightbox = useRef<HTMLDialogElement>(null);
  const [expanded, setExpanded] = useState(false);
  const thumbs = photos.length > 1 && (
    <div className="mt-4 flex flex-wrap gap-3">
      {photos.map((src, i) => (
        <button
          key={i}
          className="relative size-16 cursor-pointer overflow-hidden rounded-lg aria-pressed:ring-2 aria-pressed:ring-[#b38545] aria-pressed:ring-offset-2 sm:size-20"
          onClick={() => setIndex(i)}
          aria-pressed={i === index}
          aria-label={`Show photo ${i + 1}`}
        >
          <Img src={src} alt="" fill sizes="80px" className="object-cover" />
        </button>
      ))}
    </div>
  );
  return (
    <>
      <button
        aria-label="Enlarge photo"
        className={`group relative block w-full cursor-zoom-in overflow-hidden rounded-t-[4rem] bg-blush-50 ${tall ? "aspect-[4/5] max-h-[720px]" : "aspect-[16/11]"}`}
        onClick={() => {
          setExpanded(true);
          lightbox.current?.showModal();
        }}
      >
        <Img
          key={index}
          src={photos[index]}
          alt={name}
          fill
          priority
          sizes="(min-width:1024px) 55vw,100vw"
          className={tall ? "object-contain p-4" : "object-cover"}
        />
        <span className="absolute right-4 bottom-4 rounded-full bg-black/55 p-3 text-white group-hover:bg-blush-800">
          <Expand size={18} />
        </span>
      </button>
      {thumbs}
      <dialog
        ref={lightbox}
        data-photo-viewer
        className="m-auto w-[96vw] max-w-6xl bg-transparent text-white backdrop:bg-black/90"
        onClose={() => setExpanded(false)}
      >
        <div className="mb-3 flex items-center justify-between">
          <p>
            {name} · {index + 1} / {photos.length}
          </p>
          <button
            aria-label="Close photo"
            className="cursor-pointer p-2"
            onClick={() => lightbox.current?.close()}
          >
            <X />
          </button>
        </div>
        {expanded && (
          <div className="relative h-[68dvh]">
            <Img key={index} src={photos[index]} alt={name} fill sizes="96vw" className="object-contain" />
          </div>
        )}
        {thumbs}
      </dialog>
    </>
  );
}
