"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button/button";
import { RefreshCw, ArrowLeft } from "lucide-react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CertificateError({ error: _error, reset }: ErrorProps) {
  const t = useTranslations("certificate");
  const ct = useTranslations("common");

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 p-6 text-center">
      <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
        <span className="text-xl text-destructive font-bold" aria-hidden="true">!</span>
      </div>
      <div className="space-y-2 max-w-sm">
        <h2 className="text-xl font-bold text-foreground">{t("notFound")}</h2>
        <p className="text-sm text-muted-foreground">{t("notFoundDesc")}</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3">
        <Button onClick={reset} className="gap-2">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {ct("actions.retry")}
        </Button>
        <Button asChild variant="outline" className="gap-2">
          <Link href="/verify">
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {t("backVerify")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
