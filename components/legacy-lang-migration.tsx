"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "@/i18n/navigation";

interface LegacyLangMigrationProps {
  currentLocale: string;
}

/**
 * One-shot localStorage migration for users coming from the original Vite app
 * which stored the language preference in localStorage["hpdc-lang"].
 * Runs once on the first mount of any page, redirects if the stored locale
 * differs from the current URL locale, then removes the key unconditionally.
 */
export function LegacyLangMigration({ currentLocale }: LegacyLangMigrationProps) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    try {
      const stored = localStorage.getItem("hpdc-lang");
      if (stored && (stored === "en" || stored === "ar") && stored !== currentLocale) {
        localStorage.removeItem("hpdc-lang");
        router.replace(pathname, { locale: stored as "en" | "ar" });
        return;
      }
      localStorage.removeItem("hpdc-lang");
    } catch {
      // localStorage may be unavailable (SSR, privacy mode); silent fail
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
