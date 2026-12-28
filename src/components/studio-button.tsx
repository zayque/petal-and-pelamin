"use client";
import { useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";

import dynamic from "next/dynamic";
import { X } from "lucide-react";

const Stage = dynamic(() => import("./stage"), {
  ssr: false,
  loading: () => <p className="m-auto">Opening the studio…</p>,
});

function Studio({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return createPortal(
    <dialog
      ref={dialog}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) dialog.current?.close();
      }}
      onClose={onClose}
      aria-label="Bulan Purnama 3D studio"
      className="studio"
    >
      <button className="studio-close" aria-label="Close preview" onClick={() => dialog.current?.close()}>
        <X size={21} />
      </button>
      <Stage />
    </dialog>,
    document.body,
  );
}

export function StudioButton({
  children,
  className,
  beforeOpen,
}: {
  children: React.ReactNode;
  className: string;
  beforeOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        className={className}
        onClick={() => {
          beforeOpen?.();
          setOpen(true);
        }}
      >
        {children}
      </button>
      {open && <Studio onClose={() => setOpen(false)} />}
    </>
  );
}
