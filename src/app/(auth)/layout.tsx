import Image from "next/image";
import { Logo } from "@/components/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <Image src="/images/site/bulan.webp" alt="" fill priority sizes="50vw" className="object-cover object-[78%_center]" />
        <div className="absolute inset-0 bg-linear-to-t from-[#031412] via-transparent to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-12 text-white">
          <p className="font-display text-6xl">Your wedding <em>folio</em></p>
          <p className="mt-3 max-w-sm text-white/85">Save your favourite venues, check live dates and track every booking in one place.</p>
        </div>
      </div>
      <div className="auth-page flex flex-col px-5 py-8 sm:px-12">
        <Logo />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">{children}</div>
      </div>
    </div>
  );
}
