"use client";

import Image from "next/image";
import { Link, usePathname } from "@/i18n/navigation";
import NextLink from "next/link";
import { useTranslations } from "next-intl";
import { useAuth } from "@/hooks/use-auth";
import { useCurrentLocale } from "@/hooks/use-current-locale";
import { LanguageSwitcher } from "./language-switcher";
import { UserProfile } from "./user-profile";
import { Button } from "@/components/ui/button/button";
import { cn } from "@/lib/tailwindUtils/utils";
import { useLayout } from "@/contexts/layout-context";
import MobileHamburgerMenu from "./mobile-hamburger-menu";
import { MenuIcon, CloseIcon } from "@/lib/icons/icons";
import { HEADER_HEIGHT } from "@/components/layout/types/layout";

const NAV_LINKS = [
  { href: "/" as const, key: "home" },
  { href: "/verify" as const, key: "verify" },
  { href: "/registry" as const, key: "registry" },
  { href: "/about" as const, key: "about" },
] as const;

export function Header({ className }: { className?: string }) {
  const { state, isMobile, toggleMobileMenu, closeMobileMenu } = useLayout();
  const { isAuthenticated, user } = useAuth();
  const nt = useTranslations("nav");
  const locale = useCurrentLocale();
  const pathname = usePathname();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
        HEADER_HEIGHT,
        className
      )}
    >
      <div className="h-full max-w-7xl mx-auto px-4 lg:px-6 flex items-center justify-between gap-4">
        {/* Mobile hamburger */}
        {isMobile && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (state.mobileMenuOpen ? closeMobileMenu() : toggleMobileMenu())}
            className="md:hidden h-9 w-9 p-0"
            aria-label="Toggle navigation"
          >
            {state.mobileMenuOpen ? (
              <CloseIcon className="h-5 w-5" aria-hidden="true" />
            ) : (
              <MenuIcon className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        )}

        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 shrink-0 hover:opacity-80 transition-opacity"
          aria-label={nt("topbar.company")}
        >
          <Image
            src="/hpdc-logo-transparent.png"
            alt={nt("topbar.company")}
            width={48}
            height={48}
            className="h-12 w-auto"
            priority
          />
          <span className="hidden sm:block font-bold text-primary text-lg leading-tight">
            HPDC
          </span>
        </Link>

        {/* Desktop nav — hidden on mobile */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Main navigation">
          {NAV_LINKS.map(({ href, key }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={key}
                href={href}
                className={cn(
                  "text-sm font-semibold pb-0.5 transition-colors",
                  isActive
                    ? "text-primary border-b-2 border-secondary"
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                {nt(key)}
              </Link>
            );
          })}
        </nav>

        {/* Right section */}
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className={cn(
                  "hidden md:inline-flex text-sm font-semibold pb-0.5 transition-colors",
                  pathname === "/dashboard"
                    ? "text-primary border-b-2 border-secondary"
                    : "text-muted-foreground hover:text-primary"
                )}
              >
                {nt("dashboard")}
              </Link>
              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  className={cn(
                    "hidden md:inline-flex text-sm font-semibold pb-0.5 transition-colors",
                    pathname === "/admin"
                      ? "text-primary border-b-2 border-secondary"
                      : "text-muted-foreground hover:text-primary"
                  )}
                >
                  {nt("admin")}
                </Link>
              )}
              <UserProfile />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <NextLink href={`/${locale}/login`}>{nt("signin")}</NextLink>
              </Button>
              <Button asChild size="sm" className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
                <NextLink href={`/${locale}/signup`}>{nt("signup")}</NextLink>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile nav drawer */}
      {isMobile && state.mobileMenuOpen && <MobileHamburgerMenu onClose={closeMobileMenu} />}
    </header>
  );
}
