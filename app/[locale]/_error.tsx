"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button/button";
import { RefreshCw, Home } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const t = useTranslations("common.errors");
  const ct = useTranslations("common");

  return (
    <div className="min-h-dvh grid place-items-center bg-background p-4">
      <div className="flex flex-col items-center text-center gap-6 max-w-md w-full">
        <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
          <span className="text-2xl text-destructive font-bold">!</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">{t("generic")}</h1>
          <p className="text-sm text-muted-foreground">{t("serverError")}</p>
          {process.env.NODE_ENV === "development" && error.message && (
            <p className="text-xs text-muted-foreground/70 font-mono mt-2 break-all">
              {error.message}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <Button onClick={reset} className="gap-2">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {ct("actions.retry")}
          </Button>
          <Button asChild variant="outline" className="gap-2">
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              {ct("backHome")}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
