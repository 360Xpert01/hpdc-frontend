import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { cairoFont, tajawalFont } from "@/lib/fonts/fonts";
import { Analytics } from "@vercel/analytics/next";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import Providers from "@/providers/providers";
import Loader from "@/components/shared/loader";
import ScrollToTop from "@/components/shared/scroll-to-top";
import { LegacyLangMigration } from "@/components/legacy-lang-migration";
import { Suspense } from "react";
import "../globals.css";

export const metadata: Metadata = {
  title: "HPDC Certificate Verification",
  description: "Bilingual ESG certificate verification platform — هيئة التقييس والمواصفات",
};

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function RootLayout({ children, params }: Props) {
  const resolvedParams = await params;
  const { locale } = resolvedParams;

  let messages: Record<string, unknown> = {};
  try {
    messages = await getMessages({ locale });
  } catch {
    messages = {};
  }

  const isRtl = locale === "ar";

  // Apply both font CSS variables on every locale; Cairo handles Latin + Arabic
  const bodyClasses = isRtl
    ? `font-arabic ${cairoFont.variable} ${tajawalFont.variable} ${GeistSans.variable} ${GeistMono.variable} antialiased`
    : `font-sans ${cairoFont.variable} ${tajawalFont.variable} ${GeistSans.variable} ${GeistMono.variable} antialiased`;

  return (
    <html lang={locale} suppressHydrationWarning dir={isRtl ? "rtl" : "ltr"}>
      <body className={bodyClasses}>
        <NextIntlClientProvider messages={messages}>
          <Suspense
            fallback={<Loader isLoading text="HPDC..." variant="default" size="lg" />}
          >
            <Providers>
              <LegacyLangMigration currentLocale={locale} />
              {children}
            </Providers>
          </Suspense>
          <ScrollToTop />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
