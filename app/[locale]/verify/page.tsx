"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useLayout } from "@/contexts/layout-context";
import { DynamicLayout } from "@/components/layout/dynamic-layout";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import NextLink from "next/link";
import {
  Search,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  Building2,
  MapPin,
  CalendarDays,
  Award,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useCertificate } from "@/hooks/queries/use-certificates";
import { format } from "date-fns";

export default function VerifyPage() {
  const { setLayoutType } = useLayout();
  const t = useTranslations("verify");
  const tc = useTranslations("certificate");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id");

  const [searchInput, setSearchInput] = useState(idParam || "");

  useEffect(() => {
    setLayoutType("website");
  }, [setLayoutType]);

  useEffect(() => {
    if (idParam) setSearchInput(idParam);
  }, [idParam]);

  const { data: certificate, isLoading, isError } = useCertificate(idParam || "");

  const isRtl = locale === "ar";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      router.push(`/${locale}/verify?id=${encodeURIComponent(trimmed)}`);
    }
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "valid":
        return {
          icon: <ShieldCheck className="w-12 h-12 text-primary" />,
          badge: (
            <Badge className="bg-primary text-primary-foreground text-lg px-4 py-1">
              {tc("status.valid")}
            </Badge>
          ),
          bg: "bg-primary/5",
          border: "border-primary/20",
        };
      case "expired":
        return {
          icon: <XCircle className="w-12 h-12 text-destructive" />,
          badge: (
            <Badge variant="destructive" className="text-lg px-4 py-1">
              {tc("status.expired")}
            </Badge>
          ),
          bg: "bg-destructive/5",
          border: "border-destructive/20",
        };
      case "suspended":
        return {
          icon: <AlertTriangle className="w-12 h-12 text-secondary" />,
          badge: (
            <Badge className="bg-secondary text-secondary-foreground text-lg px-4 py-1">
              {tc("status.suspended")}
            </Badge>
          ),
          bg: "bg-secondary/5",
          border: "border-secondary/20",
        };
      default:
        return {
          icon: <ShieldCheck className="w-12 h-12 text-muted-foreground" />,
          badge: (
            <Badge variant="outline" className="text-lg px-4 py-1">
              {tc("status.unknown")}
            </Badge>
          ),
          bg: "bg-muted",
          border: "border-border",
        };
    }
  };

  return (
    <DynamicLayout>
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="mb-12 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto bg-primary/10">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
          <span className="text-sm font-bold uppercase tracking-widest text-primary/80">{t("tag")}</span>
          <h1 className="text-3xl lg:text-4xl font-bold text-primary tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground">{t("desc")}</p>
        </div>

        {/* Search form */}
        <div className="bg-muted/30 rounded-3xl border border-border p-8 shadow-sm mb-8">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto" dir="ltr">
            <Input
              placeholder={t("placeholder")}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="h-12 text-base bg-background border-border rounded-xl flex-1"
              dir="ltr"
            />
            <Button type="submit" className="h-12 px-8 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 shrink-0">
              <Search className="w-4 h-4 me-2" />
              {t("btn")}
            </Button>
          </form>
        </div>

        {/* Loading */}
        {isLoading && idParam && (
          <div className="flex flex-col items-center justify-center py-20 space-y-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-primary font-medium">{t("loading")}</p>
          </div>
        )}

        {/* Not found */}
        {isError && idParam && (
          <Card className="border-destructive/20 bg-destructive/5 text-center py-16">
            <CardContent className="space-y-4">
              <XCircle className="w-16 h-16 text-destructive mx-auto" />
              <h2 className="text-2xl font-bold text-destructive">{t("notFound.title")}</h2>
              <p className="text-muted-foreground">
                {t("notFound.desc")} <strong className="font-mono">{idParam}</strong>. {t("notFound.hint")}
              </p>
              <Button variant="outline" onClick={() => router.push(`/${locale}/verify`)} className="mt-4">
                {t("btn")}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Certificate found */}
        {certificate && !isLoading && !isError && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className={`border-2 ${getStatusConfig(certificate.status).border} ${getStatusConfig(certificate.status).bg} overflow-hidden`}>
              <CardContent className="p-8 sm:p-12 text-center space-y-6">
                <div className="flex justify-center">
                  <div className="bg-card p-4 rounded-full shadow-sm">
                    {getStatusConfig(certificate.status).icon}
                  </div>
                </div>
                <div className="space-y-2">
                  {getStatusConfig(certificate.status).badge}
                  <h2 className="text-3xl font-bold font-mono mt-4 text-foreground" dir="ltr">
                    {certificate.certificateId}
                  </h2>
                </div>
                <p className="text-lg font-medium text-muted-foreground max-w-lg mx-auto">
                  {certificate.verificationMessage || t("official")}
                </p>
                <NextLink href={`/${locale}/certificate?id=${encodeURIComponent(certificate.certificateId)}`}>
                  <Button size="lg" className="bg-primary text-primary-foreground mt-2 h-12 px-8 rounded-xl hover:bg-primary/90">
                    {tc("viewFull")}
                    <ArrowRight className={`w-5 h-5 ms-2 ${isRtl ? "rotate-180" : ""}`} />
                  </Button>
                </NextLink>
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <Card className="shadow-sm border-border">
                  <CardContent className="p-6 space-y-4">
                    <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider border-b pb-2">
                      {t("details.company")}
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <Building2 className="w-5 h-5 text-primary mt-1 shrink-0" />
                        <div>
                          <p className="text-sm text-muted-foreground">{t("field.company")}</p>
                          <p className="font-semibold text-lg">{certificate.companyName}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <Building2 className="w-5 h-5 text-primary mt-1 shrink-0 opacity-70" />
                        <div>
                          <p className="text-sm text-muted-foreground">{t("field.site")}</p>
                          <p className="font-medium">{certificate.siteName}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <MapPin className="w-5 h-5 text-primary mt-1 shrink-0" />
                        <div>
                          <p className="text-sm text-muted-foreground">{t("field.address")}</p>
                          <p className="font-medium">{certificate.location}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm border-border">
                  <CardContent className="p-6 space-y-4">
                    <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider border-b pb-2">
                      {t("details.validity")}
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-start gap-4">
                        <CalendarDays className="w-5 h-5 text-primary mt-1 shrink-0" />
                        <div>
                          <p className="text-sm text-muted-foreground">{t("field.issued")}</p>
                          <p className="font-medium" dir="ltr">{format(new Date(certificate.issueDate), "MMMM d, yyyy")}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-4">
                        <CalendarDays className="w-5 h-5 text-primary mt-1 shrink-0 opacity-70" />
                        <div>
                          <p className="text-sm text-muted-foreground">{t("field.expiry")}</p>
                          <p className="font-medium" dir="ltr">{format(new Date(certificate.expiryDate), "MMMM d, yyyy")}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card className="shadow-sm bg-primary/5 border-primary/10">
                  <CardContent className="p-6 space-y-4">
                    <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider border-b pb-2">
                      {t("field.accreditor")}
                    </h3>
                    <div className="flex items-start gap-4">
                      <Award className="w-5 h-5 text-primary mt-1 shrink-0" />
                      <div>
                        <p className="text-sm text-muted-foreground">{t("field.accreditor")}</p>
                        <p className="font-bold text-primary">شركة تطوير منتجات الحلال</p>
                        <p className="text-sm text-muted-foreground">HALAL PRODUCTS DEVELOPMENT COMPANY (HPDC)</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="shadow-sm border-border">
                  <CardContent className="p-6 space-y-4">
                    <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider border-b pb-2">
                      {t("details.scope")}
                    </h3>
                    <p className="text-base leading-relaxed whitespace-pre-wrap text-foreground">
                      {certificate.scopeStatement}
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="text-center pt-8">
              <Button variant="outline" onClick={() => router.push(`/${locale}/verify`)} className="px-8 border-primary text-primary">
                {t("btn")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </DynamicLayout>
  );
}
