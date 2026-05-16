import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/tailwindUtils/utils";

interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  const ft = useTranslations("footer");
  const nt = useTranslations("nav");
  const year = new Date().getFullYear();

  return (
    <footer className={cn("border-t border-border/40 bg-background", className)}>
      <div className="max-w-7xl mx-auto px-4 lg:px-6 py-12">
        {/* 4-column grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1 — Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Image
                src="/hpdc-logo-transparent.png"
                alt="HPDC"
                width={48}
                height={48}
                className="h-12 w-auto"
              />
              <span className="font-bold text-primary text-lg">HPDC</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">{ft("desc")}</p>
            <div className="flex items-center gap-2 pt-1">
              <Image
                src="/pif-logo.png"
                alt={ft("pif")}
                width={80}
                height={32}
                className="h-8 w-auto object-contain"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {ft("affiliatedWith")}{" "}
              <span className="font-medium text-foreground">{ft("pif")}</span>
            </p>
          </div>

          {/* Column 2 — Quick links */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-foreground">{ft("quickLinks")}</h4>
            <nav className="space-y-2">
              <Link
                href="/"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {ft("home")}
              </Link>
              <Link
                href="/verify"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {ft("verifyCerts")}
              </Link>
              <Link
                href="/registry"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {nt("registry")}
              </Link>
              <Link
                href="/about"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {ft("about")}
              </Link>
            </nav>
          </div>

          {/* Column 3 — Legal & contact */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-foreground">{ft("contact")}</h4>
            <nav className="space-y-2">
              <Link
                href="/privacy"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {ft("privacy")}
              </Link>
              <Link
                href="/about"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {ft("mgmtPolicy")}
              </Link>
              <a
                href="mailto:info@hpdc.sa"
                className="block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {ft("contact")}
              </a>
              <p className="text-sm text-muted-foreground">{ft("address")}</p>
            </nav>
          </div>

          {/* Column 4 — Co-branding */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-foreground">{ft("vision")}</h4>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <Image
                  src="/pif-logo.png"
                  alt={ft("pif")}
                  width={80}
                  height={32}
                  className="h-8 w-auto object-contain"
                />
              </div>
              <div className="flex items-center gap-3">
                <Image
                  src="/tayyib-logo.png"
                  alt="Tayyib"
                  width={80}
                  height={32}
                  className="h-8 w-auto object-contain"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{ft("esgCert")}</p>
          </div>
        </div>

        {/* Bottom row */}
        <div className="mt-10 pt-6 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground text-center sm:text-start">
            &copy; {year} {ft("copyright")}
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <Link href="/privacy" className="hover:text-primary transition-colors">
              {ft("privacy")}
            </Link>
            <Link href="/about" className="hover:text-primary transition-colors">
              {ft("mgmtPolicy")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
