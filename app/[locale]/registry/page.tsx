"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useLayout } from "@/contexts/layout-context";
import { DynamicLayout } from "@/components/layout/dynamic-layout";
import { useLocale } from "next-intl";
import NextLink from "next/link";
import {
  Search,
  Building2,
  MapPin,
  CalendarDays,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  ExternalLink,
  X,
  Award,
  ChevronDown,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useCertificateList } from "@/hooks/queries/use-certificates";
import type { Certificate } from "@/types/certificate";

const ALL_COUNTRIES = [
  "Saudi Arabia",
  "United Arab Emirates",
  "Kuwait",
  "Qatar",
  "Bahrain",
  "Oman",
  "Jordan",
  "Egypt",
  "Lebanon",
  "Iraq",
  "Syria",
  "Yemen",
  "Libya",
  "Tunisia",
  "Morocco",
  "Algeria",
  "Sudan",
  "Malaysia",
  "Indonesia",
  "Pakistan",
  "Bangladesh",
  "India",
  "Turkey",
  "United Kingdom",
  "Germany",
  "France",
  "Italy",
  "Netherlands",
  "Spain",
  "United States",
  "Canada",
  "Australia",
];

function StatusBadge({ status, t }: { status: Certificate["status"]; t: (key: string) => string }) {
  const cfgClass = {
    valid: "text-primary bg-primary/10 border-primary/30",
    expired: "text-destructive bg-destructive/10 border-destructive/30",
    suspended: "text-secondary bg-secondary/10 border-secondary/30",
  };
  const icon = {
    valid: <ShieldCheck className="w-4 h-4" />,
    expired: <XCircle className="w-4 h-4" />,
    suspended: <AlertTriangle className="w-4 h-4" />,
  };
  const labelKey = {
    valid: "valid",
    expired: "expired",
    suspended: "suspended",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${cfgClass[status] ?? cfgClass.valid}`}>
      {icon[status] ?? icon.valid}
      {t(labelKey[status] ?? "valid")}
    </span>
  );
}

export default function RegistryPage() {
  const { setLayoutType } = useLayout();
  const t = useTranslations("registry");
  const locale = useLocale();
  const isRtl = locale === "ar";

  useEffect(() => {
    setLayoutType("website");
  }, [setLayoutType]);

  const [nameQ, setNameQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [countryFilter, setCountryFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const [applied, setApplied] = useState({
    name: "",
    status: "",
    country: "",
    from: "",
    to: "",
  });

  const { data, isLoading } = useCertificateList({
    page,
    limit: 20,
    q: applied.name || undefined,
    status: applied.status || undefined,
    country: applied.country || undefined,
    from: applied.from || undefined,
    to: applied.to || undefined,
  });

  const certs = data?.data ?? [];
  const totalPages = data?.pagination?.totalPages ?? 1;
  const total = data?.pagination?.total ?? 0;

  const hasApplied = applied.name || applied.status || applied.country || applied.from || applied.to;

  const countriesWithData = useMemo(() => {
    const fromData = new Set(certs.map((c) => (c.location ?? "").split(",").pop()?.trim()).filter(Boolean));
    const active = ALL_COUNTRIES.filter((c) => fromData.has(c));
    const rest = ALL_COUNTRIES.filter((c) => !fromData.has(c));
    return { active, rest };
  }, [certs]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setApplied({ name: nameQ, status: statusFilter, country: countryFilter, from: dateFrom, to: dateTo });
  }

  function clearAll() {
    setNameQ(""); setStatusFilter(""); setCountryFilter(""); setDateFrom(""); setDateTo("");
    setPage(1);
    setApplied({ name: "", status: "", country: "", from: "", to: "" });
  }

  const fieldBase = "w-full bg-background border border-border rounded-xl text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all px-4 py-3";

  return (
    <DynamicLayout>
      {/* HERO */}
      <section className="relative overflow-hidden pb-0 bg-primary">
        <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle_at_2px_2px,white_1px,transparent_0)] bg-[size:40px_40px]" />

        <div className="container mx-auto px-6 pt-14 pb-0 relative z-10" dir={isRtl ? "rtl" : "ltr"}>
          <div className="flex justify-center mb-7">
            <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-secondary/10 border border-secondary/30">
              <Award className="w-4 h-4 flex-shrink-0 text-secondary" />
              <span className="text-sm font-semibold text-secondary">
                {t("issuedBy")}:&nbsp;
                <span className="font-bold">
                  {isRtl ? "شركة تطوير منتجات الحلال (HPDC)" : "Halal Products Development Company (HPDC)"}
                </span>
              </span>
            </div>
          </div>

          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-3">{t("tag")}</h1>
            <div className="w-16 h-[3px] mx-auto mb-4 rounded-full bg-secondary" />
            <p className="text-primary-foreground/65 text-base">{t("sub")}</p>
          </div>

          {/* Search Panel */}
          <div className="max-w-5xl mx-auto">
            <div className="bg-card rounded-t-2xl shadow-2xl px-6 pt-6 pb-7" dir={isRtl ? "rtl" : "ltr"}>
              <form onSubmit={handleSearch}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="md:col-span-1">
                    <div className="relative">
                      <Search className="absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none start-[0.9rem]" />
                      <input
                        type="text"
                        value={nameQ}
                        onChange={(e) => setNameQ(e.target.value)}
                        placeholder={t("search")}
                        className={`${fieldBase} ps-10`}
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className={`${fieldBase} appearance-none cursor-pointer`}
                    >
                      <option value="">{t("all")}</option>
                      <option value="valid">{t("valid")}</option>
                      <option value="expired">{t("expired")}</option>
                      <option value="suspended">{t("suspended")}</option>
                    </select>
                    <ChevronDown className="absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none end-[0.9rem]" />
                  </div>

                  <div className="relative">
                    <select
                      value={countryFilter}
                      onChange={(e) => setCountryFilter(e.target.value)}
                      className={`${fieldBase} appearance-none cursor-pointer`}
                    >
                      <option value="">{t("allCountries")}</option>
                      <optgroup label={t("withCerts")}>
                        {countriesWithData.active.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </optgroup>
                      <optgroup label={t("allCountriesGroup")}>
                        {countriesWithData.rest.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </optgroup>
                    </select>
                    <ChevronDown className="absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none end-[0.9rem]" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                  <div className="relative">
                    <CalendarDays className="absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none start-[0.9rem]" />
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      placeholder={t("dateFrom")}
                      className={`${fieldBase} text-muted-foreground ps-10`}
                      dir="ltr"
                    />
                  </div>

                  <div className="relative">
                    <CalendarDays className="absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none start-[0.9rem]" />
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      placeholder={t("dateTo")}
                      className={`${fieldBase} text-muted-foreground ps-10`}
                      dir="ltr"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-primary-foreground transition-all hover:opacity-90 active:scale-95 bg-primary"
                  >
                    <Search className="w-4 h-4" />
                    {t("search")}
                  </button>
                </div>

                <p className="text-xs text-muted-foreground">{t("dateHint")}</p>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* RESULTS */}
      <div className="bg-muted/20 min-h-screen">
        <div className="max-w-5xl mx-auto px-4">
          <div className="bg-card rounded-b-2xl shadow-2xl px-6 py-4 mb-6 flex flex-wrap items-center justify-between gap-3 border-t border-border" dir={isRtl ? "rtl" : "ltr"}>
            <p className="text-sm text-muted-foreground">
              <strong className="text-primary">{total}</strong> {t("results")}
            </p>

            <div className="flex flex-wrap gap-2 items-center">
              {applied.status && (
                <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold border border-border text-foreground bg-card">
                  {applied.status}
                </span>
              )}
              {applied.country && (
                <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground bg-card font-medium">
                  <MapPin className="w-3 h-3" />{applied.country}
                </span>
              )}
              {applied.name && (
                <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground bg-card font-medium">
                  <Search className="w-3 h-3" />"{applied.name}"
                </span>
              )}
              {(applied.from || applied.to) && (
                <span className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground bg-card font-medium">
                  <CalendarDays className="w-3 h-3" />
                  {applied.from || "…"} — {applied.to || "…"}
                </span>
              )}
              {hasApplied && (
                <button onClick={clearAll} className="text-xs text-destructive hover:text-destructive/80 transition-colors font-medium flex items-center gap-1">
                  <X className="w-3 h-3" />{t("clear")}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 pb-16">
          {isLoading ? (
            <div className="bg-card rounded-2xl border border-border p-16 text-center shadow-sm">
              <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">{isRtl ? "جارٍ تحميل الشهادات…" : "Loading certificates…"}</p>
            </div>
          ) : certs.length === 0 ? (
            <div className="bg-card rounded-2xl border border-border p-16 text-center shadow-sm">
              <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
              <p className="font-semibold text-muted-foreground mb-1">{t("noResults")}</p>
              <p className="text-sm text-muted-foreground mb-5">{t("noResultsSub")}</p>
              <button
                onClick={clearAll}
                className="px-5 py-2 rounded-xl text-sm font-semibold transition-all hover:opacity-90 bg-primary/10 text-primary"
              >
                {t("clear")}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {certs.map((cert, idx) => {
                const initial = cert.companyName.charAt(0).toUpperCase();
                const statusBorderClass = {
                  valid: "border-primary/20",
                  expired: "border-destructive/20",
                  suspended: "border-secondary/20",
                };
                const statusBgClass = {
                  valid: "bg-primary/5 border-e-primary/20",
                  expired: "bg-destructive/5 border-e-destructive/20",
                  suspended: "bg-secondary/5 border-e-secondary/20",
                };
                const initialBgClass = {
                  valid: "bg-primary",
                  expired: "bg-destructive",
                  suspended: "bg-secondary",
                };
                return (
                  <article
                    key={cert.id}
                    className={`group bg-card rounded-2xl overflow-hidden transition-all duration-200 hover:shadow-lg border ${statusBorderClass[cert.status] ?? "border-border"}`}
                  >
                    <div className="flex" dir={isRtl ? "rtl" : "ltr"}>
                      <div className={`flex-shrink-0 flex flex-col items-center justify-center px-5 py-5 gap-3 border-e border-border ${statusBgClass[cert.status] ?? "bg-muted/5"}`}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-base font-black text-primary-foreground shadow-sm ${initialBgClass[cert.status] ?? "bg-primary"}`}>
                          {initial}
                        </div>
                        <span className="text-[10px] font-bold tabular-nums text-primary">
                          #{String((page - 1) * 20 + idx + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0 p-5">
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <h3 className="font-bold text-base leading-tight mb-1 truncate text-primary">
                              {cert.companyName}
                            </h3>
                            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                              <Building2 className="w-3 h-3 flex-shrink-0" />
                              <span className="truncate">{cert.siteName}</span>
                            </p>
                          </div>
                          <StatusBadge status={cert.status} t={t} />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                            <span className="truncate">{cert.location}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">{t("certNo")}</span>
                            <NextLink
                              href={`/${locale}/certificate?id=${encodeURIComponent(cert.certificateId)}`}
                              className="text-xs font-mono font-bold px-2 py-0.5 rounded-md transition-all hover:shadow-md hover:scale-105 inline-flex items-center gap-1 bg-primary/5 text-primary border border-primary/20"
                            >
                              {cert.certificateId}
                              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                            </NextLink>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-dashed border-border">
                          <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <CalendarDays className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              <span className="hidden sm:inline">{t("issued")}:</span>
                              <strong className="text-foreground">{cert.issueDate}</strong>
                            </span>
                            <span className="text-border hidden sm:inline">|</span>
                            <span className="flex items-center gap-1">
                              <CalendarDays className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                              <span className="hidden sm:inline">{t("expiry")}:</span>
                              <strong className={cert.status === "expired" ? "text-destructive" : "text-foreground"}>
                                {cert.expiryDate}
                              </strong>
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg bg-secondary/10 text-secondary border border-secondary/20">
                              <Award className="w-2.5 h-2.5" />
                              HPDC
                            </span>
                            <NextLink href={`/${locale}/verify?id=${encodeURIComponent(cert.certificateId)}`}>
                              <button className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all hover:opacity-90 border text-primary border-primary/40 bg-primary/5">
                                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                {t("verify")}
                              </button>
                            </NextLink>
                            <NextLink href={`/${locale}/certificate?id=${encodeURIComponent(cert.certificateId)}`}>
                              <button className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all hover:opacity-90 text-primary-foreground bg-primary">
                                <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                {t("certificate")}
                              </button>
                            </NextLink>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-8">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-1 px-4 py-2 rounded-xl border border-border text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors"
              >
                {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <span className="text-sm text-muted-foreground">
                {t("page")} {page} {t("of")} {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-1 px-4 py-2 rounded-xl border border-border text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors"
              >
                {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </div>
    </DynamicLayout>
  );
}
