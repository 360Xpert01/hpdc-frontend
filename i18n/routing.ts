import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ar"] as const,
  defaultLocale: "ar",
  pathnames: {
    "/": "/",
    "/dashboard": "/dashboard",
    "/login": "/login",
    "/signup": "/signup",
    "/forgot": "/forgot",
    "/otp": "/otp",
    "/reset": "/reset",
    "/verify": "/verify",
    "/registry": "/registry",
    "/certificate": "/certificate",
    "/about": "/about",
    "/apply": "/apply",
    "/admin": "/admin",
    "/profile-setup": "/profile-setup",
    "/privacy": "/privacy",
    "/terms": "/terms",
    "/contact": "/contact",
    // Legacy boilerplate paths kept for compatibility
    "/auth/login": {
      en: "/auth/login",
      ar: "/auth/login",
    },
    "/auth/signup": {
      en: "/auth/signup",
      ar: "/auth/signup",
    },
    "/auth/forgot": {
      en: "/auth/forgot",
      ar: "/auth/forgot",
    },
    "/auth/otp": {
      en: "/auth/otp",
      ar: "/auth/otp",
    },
    "/auth/reset": {
      en: "/auth/reset",
      ar: "/auth/reset",
    },
    "/docs": {
      en: "/docs",
      ar: "/docs",
    },
    "/support": {
      en: "/support",
      ar: "/support",
    },
    "/changelog": {
      en: "/changelog",
      ar: "/changelog",
    },
  },
} as const);

export type Pathnames = keyof typeof routing.pathnames;
export type Locale = (typeof routing.locales)[number];
