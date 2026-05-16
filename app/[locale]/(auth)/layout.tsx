"use client";

import Image from "next/image";
import { type PropsWithChildren } from "react";
import { useTranslations } from "next-intl";

export default function AuthLayout({ children }: PropsWithChildren) {
  const nt = useTranslations("nav");

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Brand panel — start side, hidden on mobile */}
      <div className="relative hidden md:flex md:w-[55%] flex-col items-center justify-center bg-primary text-primary-foreground p-12">
        <div className="flex flex-col items-center gap-6 text-center">
          <Image
            src="/hpdc-logo-transparent.png"
            alt="HPDC"
            width={120}
            height={120}
            className="h-28 w-auto brightness-0 invert"
            priority
          />
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight">{nt("topbar.company")}</h1>
            <p className="text-primary-foreground/80 text-base leading-relaxed max-w-sm">
              {nt("topbar.platform")}
            </p>
          </div>
          <div className="mt-8 flex items-center gap-4 opacity-70">
            <Image
              src="/pif-logo.png"
              alt="Public Investment Fund"
              width={80}
              height={32}
              className="h-8 w-auto object-contain brightness-0 invert"
            />
            <div className="w-px h-8 bg-primary-foreground/30" />
            <Image
              src="/tayyib-logo.png"
              alt="Tayyib"
              width={80}
              height={32}
              className="h-8 w-auto object-contain brightness-0 invert"
            />
          </div>
        </div>
      </div>

      {/* Form panel — end side */}
      <div className="flex flex-1 items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-sm space-y-6">
          {/* Mobile-only logo */}
          <div className="flex justify-center md:hidden mb-2">
            <Image
              src="/hpdc-logo-transparent.png"
              alt="HPDC"
              width={64}
              height={64}
              className="h-14 w-auto"
            />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
