import { usePathname } from "next/navigation";

/**
 * Custom hook to extract the current locale from the pathname.
 * Supports en and ar locales with fallback to "ar" (default locale).
 *
 * @returns The current locale string ("en" | "ar")
 *
 * @example
 * const locale = useCurrentLocale();
 * // For pathname "/en/login" returns "en"
 * // For pathname "/ar/dashboard" returns "ar"
 * // For pathname "/invalid" returns "ar"
 */
export const useCurrentLocale = (): string => {
  const pathname = usePathname() || "";
  return pathname.match(/^\/(en|ar)/)?.[1] || "ar";
};
