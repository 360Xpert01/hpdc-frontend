"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useLayout } from "@/contexts/layout-context";
import { DynamicLayout } from "@/components/layout/dynamic-layout";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Search,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  Building2,
  MapPin,
  CalendarDays,
  Award,
  Leaf,
  Users,
  Scale,
  ArrowRight,
  Target,
  TrendingUp,
  CheckCircle2,
  ClipboardList,
  ScanSearch,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useCertificate } from "@/hooks/queries/use-certificates";
import { format } from "date-fns";
import { Link } from "@/i18n/navigation";
import NextLink from "next/link";
import { useLocale } from "next-intl";

export default function HomePage() {
  const { setLayoutType } = useLayout();
  const t = useTranslations("home");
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
    if (idParam) {
      setSearchInput(idParam);
      const el = document.getElementById("verify-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }, [idParam]);

  const { data: certificate, isLoading, isError } = useCertificate(idParam || "");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      router.push(`/${locale}/?id=${encodeURIComponent(trimmed)}`);
    }
  };

  const scrollToVerify = () => {
    const el = document.getElementById("verify-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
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

  const pillars = [
    {
      letter: "E",
      titleKey: "pillars.e.title",
      subKey: "pillars.e.sub",
      icon: <Leaf className="w-7 h-7" />,
      colorClass: "text-primary",
      bgClass: "bg-primary",
      itemKeys: ["pillars.e.i1", "pillars.e.i2", "pillars.e.i3"] as const,
      img: "/environmental-pillar.jpg",
    },
    {
      letter: "S",
      titleKey: "pillars.s.title",
      subKey: "pillars.s.sub",
      icon: <Users className="w-7 h-7" />,
      colorClass: "text-primary",
      bgClass: "bg-primary",
      itemKeys: ["pillars.s.i1", "pillars.s.i2", "pillars.s.i3"] as const,
      img: "/social-pillar-new.png",
    },
    {
      letter: "G",
      titleKey: "pillars.g.title",
      subKey: "pillars.g.sub",
      icon: <Scale className="w-7 h-7" />,
      colorClass: "text-secondary",
      bgClass: "bg-secondary",
      itemKeys: ["pillars.g.i1", "pillars.g.i2", "pillars.g.i3"] as const,
      img: "/governance-pillar.jpg",
    },
  ];

  const whoCards = [
    { icon: <Building2 className="w-6 h-6" />, titleKey: "who.c1.title", descKey: "who.c1.desc" },
    { icon: <Target className="w-6 h-6" />, titleKey: "who.c2.title", descKey: "who.c2.desc" },
    { icon: <TrendingUp className="w-6 h-6" />, titleKey: "who.c3.title", descKey: "who.c3.desc" },
    { icon: <Award className="w-6 h-6" />, titleKey: "who.c4.title", descKey: "who.c4.desc" },
  ] as const;

  const stepsData = [
    { n: 1, titleKey: "steps.s1.title", descKey: "steps.s1.desc", icon: <ClipboardList className="w-7 h-7" /> },
    { n: 2, titleKey: "steps.s2.title", descKey: "steps.s2.desc", icon: <ScanSearch className="w-7 h-7" /> },
    { n: 3, titleKey: "steps.s3.title", descKey: "steps.s3.desc", icon: <BadgeCheck className="w-7 h-7" /> },
  ] as const;

  const isRtl = locale === "ar";

  return (
    <DynamicLayout>
      <div className="font-sans">
        {/* HERO */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-primary/10 to-primary/20">
          <div className="container mx-auto px-6 lg:px-10">
            <div
              className={`flex flex-col lg:flex-row items-stretch min-h-[88vh] gap-0 ${
                isRtl ? "" : "lg:flex-row-reverse"
              }`}
            >
              {/* Text side */}
              <div className={`flex-1 flex flex-col justify-center py-16 lg:py-20 ${isRtl ? "lg:ps-16" : "lg:pe-16"} order-2`}>
                <div className="inline-flex mb-6">
                  <span className="text-sm font-semibold rounded-full px-4 py-1.5 tracking-wide bg-primary/20 text-primary">
                    {t("hero.badge")}
                  </span>
                </div>

                <h1 className="text-2xl lg:text-3xl xl:text-4xl font-bold leading-snug mb-6 text-primary">
                  {t("hero.title1")}
                  <br />
                  <span className="text-primary/80">{t("hero.title2")}</span>
                  <br />
                  {t("hero.title3")}
                  <span className="font-mono ms-2 text-xl lg:text-2xl text-secondary">(ESG)</span>
                </h1>

                <p className="text-lg text-muted-foreground leading-relaxed mb-10 max-w-xl">{t("hero.desc")}</p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Link href="/signup">
                    <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-8 text-base w-full sm:w-auto">
                      {t("hero.cta.apply")}
                      <ArrowRight className={`w-5 h-5 ${isRtl ? "me-2 rotate-180" : "ms-2"}`} />
                    </Button>
                  </Link>
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={scrollToVerify}
                    className="border-primary text-primary bg-background/70 hover:bg-background h-14 px-8 text-base w-full sm:w-auto"
                  >
                    <Search className="w-5 h-5 me-2" />
                    {t("hero.cta.verify")}
                  </Button>
                </div>
              </div>

              {/* Image side */}
              <div className={`flex-1 order-1 relative min-h-[300px] lg:min-h-0`}>
                <Image
                  src="/hero-riyadh.png"
                  alt="Riyadh skyline — Saudi Arabia"
                  fill
                  className={`object-cover ${isRtl ? "rounded-ee-[3rem]" : "rounded-es-[3rem]"}`}
                  priority
                />
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-s from-transparent to-black/10 rounded-ee-[3rem]" />
                <div className={`absolute bottom-8 ${isRtl ? "end-8" : "start-8"} bg-card rounded-2xl shadow-xl px-6 py-4 flex items-center gap-3`}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-primary/10">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-sm text-primary">{t("hero.badgeTrusted")}</p>
                    <p className="text-xs text-muted-foreground">{t("hero.badgePlatform")}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TRUST BAR */}
        <section className="bg-card border-b border-border py-8">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-2 gap-3 sm:gap-6 text-center max-w-2xl mx-auto">
              {[
                { num: t("trust.pillars.num"), label: t("trust.pillars.label"), sub: t("trust.pillars.sub") },
                { num: t("trust.stages.num"), label: t("trust.stages.label"), sub: t("trust.stages.sub") },
              ].map((item, i) => (
                <div key={i} className={`px-4 ${i === 0 ? "border-e border-border" : ""}`}>
                  <p className="text-xl sm:text-3xl font-bold mb-1 text-primary">{item.num}</p>
                  <p className="text-xs sm:text-sm font-semibold text-foreground mb-0.5">{item.label}</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground hidden sm:block">{item.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="py-24 bg-primary/5">
          <div className="container mx-auto px-6">
            <div className={`flex flex-col lg:flex-row items-center gap-16 ${isRtl ? "" : "lg:flex-row-reverse"}`}>
              <div className="flex-1 relative">
                <Image
                  src="/about-sustainability.png"
                  alt="Sustainability and ESG compliance"
                  width={600}
                  height={480}
                  className="w-full h-80 lg:h-[480px] object-cover rounded-3xl shadow-lg"
                />
                <div className={`absolute -bottom-6 ${isRtl ? "-start-6" : "-end-6"} bg-card rounded-2xl shadow-xl p-5 items-center gap-4 hidden lg:flex`}>
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-primary/10">
                    <Award className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <p className="font-bold text-primary">{t("about.floatTitle")}</p>
                    <p className="text-sm text-muted-foreground">{t("about.floatSub")}</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 space-y-6">
                <div>
                  <span className="text-sm font-bold uppercase tracking-widest text-primary/80">{t("about.tag")}</span>
                  <h2 className="text-3xl lg:text-4xl font-bold mt-2 mb-4 leading-tight text-primary">{t("about.title")}</h2>
                </div>
                <p className="text-muted-foreground text-lg leading-relaxed">{t("about.p1")}</p>
                <p className="text-muted-foreground leading-relaxed">{t("about.p2")}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                  {(["tags.env", "tags.gov", "tags.social", "tags.halal"] as const).map((k) => (
                    <span key={k} className="px-4 py-1.5 rounded-full text-sm font-medium bg-primary/10 text-primary">
                      {t(k)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ESG PILLARS */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-6">
            <div className="text-center mb-14">
              <span className="text-sm font-bold uppercase tracking-widest text-primary/80">{t("pillars.tag")}</span>
              <h2 className="text-3xl lg:text-4xl font-bold mt-2 text-primary">{t("pillars.title")}</h2>
              <div className="w-16 h-1 mx-auto mt-4 rounded-full bg-secondary" />
            </div>
            <div className="grid lg:grid-cols-3 gap-8">
              {pillars.map((p) => (
                <div
                  key={p.letter}
                  className="rounded-3xl overflow-hidden shadow-md border border-border flex flex-col hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="relative h-44 overflow-hidden">
                    <Image src={p.img} alt={t(p.titleKey as any)} fill className="object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
                    <div className={`absolute bottom-4 ${isRtl ? "end-4" : "start-4"} flex items-baseline gap-2`}>
                      <span className="text-5xl font-black text-white/30">{p.letter}</span>
                      <span className="text-xl font-bold text-white">{t(p.titleKey as any)}</span>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <p className="text-xs text-muted-foreground uppercase tracking-widest mb-4">{t(p.subKey as any)}</p>
                    <ul className="space-y-3 flex-1">
                      {p.itemKeys.map((k) => (
                        <li key={k} className="flex items-center gap-3">
                          <div className="w-1.5 h-1.5 rounded-full shrink-0 bg-primary" />
                          <span className="text-sm text-foreground">{t(k as any)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHY / WHO */}
        <section className="py-24 bg-primary/5">
          <div className="container mx-auto px-6">
            <div className={`grid lg:grid-cols-2 gap-12 items-stretch`}>
              {/* WHY */}
              <div className="bg-card rounded-3xl shadow-sm border border-border p-10 flex flex-col">
                <div className="mb-6">
                  <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-primary/10 text-primary">
                    {t("why.tag")}
                  </span>
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold mb-8 leading-snug text-primary">{t("why.title")}</h2>
                <div className="space-y-5 flex-1">
                  {(["why.i1", "why.i2", "why.i3", "why.i4", "why.i5"] as const).map((k) => (
                    <div key={k} className="flex items-start gap-4 group">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 shadow-sm bg-primary">
                        <CheckCircle2 className="w-4 h-4 text-primary-foreground" />
                      </div>
                      <span className="text-muted-foreground leading-relaxed pt-1">{t(k)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* WHO */}
              <div className="flex flex-col">
                <div className="mb-6">
                  <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-primary/10 text-primary">
                    {t("who.tag")}
                  </span>
                </div>
                <h2 className="text-2xl lg:text-3xl font-bold mb-8 leading-snug text-primary">{t("who.title")}</h2>
                <div className="grid sm:grid-cols-2 gap-4 flex-1">
                  {whoCards.map((item, i) => (
                    <div
                      key={i}
                      className="bg-card rounded-2xl p-6 border-2 border-border hover:border-primary/30 hover:shadow-md transition-all duration-300 flex flex-col gap-3"
                    >
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm bg-primary/10">
                        <span className="text-primary">{item.icon}</span>
                      </div>
                      <div>
                        <p className="font-bold text-base mb-1 text-primary">{t(item.titleKey)}</p>
                        <p className="text-sm text-muted-foreground leading-relaxed">{t(item.descKey)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* STEPS */}
        <section className="py-24 bg-primary/10">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="text-center mb-16">
              <span className="text-xs font-bold tracking-widest px-4 py-1.5 rounded-full border border-primary/30 bg-card text-primary">
                {t("steps.tag")}
              </span>
              <h2 className="text-3xl lg:text-4xl font-bold mt-5 mb-3 text-primary">{t("steps.title")}</h2>
              <div className="w-14 h-[3px] mx-auto rounded-full bg-secondary" />
            </div>

            {/* Desktop */}
            <div className="hidden lg:block">
              <div className="relative flex items-center justify-between mb-8 px-8">
                <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-[2px] z-0 bg-primary/20" />
                {stepsData.map((step) => (
                  <div key={step.n} className="relative z-10 flex flex-col items-center gap-2 group">
                    <div className="w-[88px] h-[88px] rounded-full flex items-center justify-center border-2 border-primary bg-card shadow-sm transition-all duration-300 group-hover:shadow-md group-hover:scale-105">
                      <span className="text-primary">{step.icon}</span>
                    </div>
                    <span className="text-xs font-black tabular-nums text-secondary">
                      {String(step.n).padStart(2, "0")}
                    </span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-6 px-8">
                {stepsData.map((step) => (
                  <div key={step.n} className="bg-card rounded-2xl p-6 shadow-sm border border-border hover:shadow-md transition-all duration-300 text-center">
                    <h4 className="font-bold text-base mb-2 leading-snug text-primary">{t(step.titleKey)}</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">{t(step.descKey)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile */}
            <div className="lg:hidden relative">
              <div className="absolute top-0 bottom-0 w-[2px] z-0 bg-primary/20 start-[27px]" />
              <div className="space-y-6">
                {stepsData.map((step) => (
                  <div key={step.n} className="flex items-start gap-4 relative z-10">
                    <div className="shrink-0 w-14 h-14 rounded-full flex items-center justify-center bg-card border-2 border-primary shadow-sm">
                      <span className="text-primary">{step.icon}</span>
                    </div>
                    <div className="flex-1 bg-card rounded-2xl p-4 border border-border shadow-sm">
                      <span className="text-[10px] font-black text-secondary">{String(step.n).padStart(2, "0")}</span>
                      <h4 className="font-bold text-sm mt-0.5 mb-1 text-primary">{t(step.titleKey)}</h4>
                      <p className="text-muted-foreground text-xs leading-relaxed">{t(step.descKey)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* VERIFY SECTION */}
        <section id="verify-section" className="py-24 bg-background border-t border-border">
          <div className="container mx-auto px-6 max-w-4xl">
            <div className="text-center mb-12">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 bg-primary/10">
                <ShieldCheck className="w-8 h-8 text-primary" />
              </div>
              <span className="text-sm font-bold uppercase tracking-widest text-primary/80">{t("verify.tag")}</span>
              <h2 className="text-3xl lg:text-4xl font-bold mt-2 mb-3 text-primary">{t("verify.title")}</h2>
              <p className="text-muted-foreground">{t("verify.desc")}</p>
            </div>

            <div className="bg-muted/30 rounded-3xl border border-border p-8 md:p-12 shadow-sm">
              <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto mb-10" dir="ltr">
                <Input
                  placeholder={t("verify.placeholder")}
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="h-13 text-base bg-background border-border rounded-xl flex-1"
                  dir="ltr"
                />
                <Button type="submit" className="h-13 px-8 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 shrink-0">
                  <Search className="w-4 h-4 me-2" />
                  {t("verify.btn")}
                </Button>
              </form>

              {isLoading && idParam && (
                <div className="flex flex-col items-center py-10 gap-3">
                  <div className="w-10 h-10 border-4 rounded-full animate-spin border-primary border-t-transparent" />
                  <p className="text-sm text-muted-foreground">{t("verify.desc")}</p>
                </div>
              )}

              {isError && idParam && (
                <div className="text-center py-10 space-y-3">
                  <XCircle className="w-14 h-14 text-destructive mx-auto" />
                  <h3 className="text-xl font-bold text-destructive">{t("verify.tag")}</h3>
                </div>
              )}

              {certificate && !isLoading && !isError && (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <Card className={`border-2 ${getStatusConfig(certificate.status).border} ${getStatusConfig(certificate.status).bg} overflow-hidden`}>
                    <CardContent className="p-8 text-center space-y-4">
                      <div className="flex justify-center">
                        <div className="bg-card p-4 rounded-full shadow-sm">{getStatusConfig(certificate.status).icon}</div>
                      </div>
                      {getStatusConfig(certificate.status).badge}
                      <h2 className="text-2xl font-bold font-mono text-foreground" dir="ltr">{certificate.certificateId}</h2>
                      <p className="text-base text-muted-foreground">{certificate.verificationMessage || t("verify.tag")}</p>
                      <NextLink href={`/${locale}/certificate?id=${encodeURIComponent(certificate.certificateId)}`}>
                        <Button size="lg" className="bg-primary text-primary-foreground mt-2 h-12 px-8 rounded-xl hover:bg-primary/90">
                          {tc("viewFull")}
                          <ArrowRight className={`w-5 h-5 ms-2 ${isRtl ? "rotate-180" : ""}`} />
                        </Button>
                      </NextLink>
                    </CardContent>
                  </Card>

                  <div className="grid md:grid-cols-2 gap-5">
                    <Card className="shadow-sm border-border rounded-2xl">
                      <CardContent className="p-6 space-y-4">
                        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest border-b pb-2">
                          {tc("field.company")}
                        </h3>
                        <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <Building2 className="w-4 h-4 text-primary mt-1 shrink-0" />
                            <div>
                              <p className="text-xs text-muted-foreground">{tc("field.company")}</p>
                              <p className="font-semibold">{certificate.companyName}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Building2 className="w-4 h-4 text-primary mt-1 shrink-0 opacity-60" />
                            <div>
                              <p className="text-xs text-muted-foreground">{tc("field.site")}</p>
                              <p className="font-medium text-sm">{certificate.siteName}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <MapPin className="w-4 h-4 text-primary mt-1 shrink-0" />
                            <div>
                              <p className="text-xs text-muted-foreground">{tc("field.location")}</p>
                              <p className="font-medium text-sm">{certificate.location}</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="shadow-sm border-border rounded-2xl">
                      <CardContent className="p-6 space-y-4">
                        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest border-b pb-2">
                          {tc("field.issued")}
                        </h3>
                        <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <CalendarDays className="w-4 h-4 text-primary mt-1 shrink-0" />
                            <div className="flex gap-6">
                              <div>
                                <p className="text-xs text-muted-foreground">{tc("field.issued")}</p>
                                <p className="font-medium text-sm" dir="ltr">{format(new Date(certificate.issueDate), "MMMM d, yyyy")}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">{tc("field.expiry")}</p>
                                <p className="font-medium text-sm" dir="ltr">{format(new Date(certificate.expiryDate), "MMMM d, yyyy")}</p>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Award className="w-4 h-4 text-primary mt-1 shrink-0" />
                            <div>
                              <p className="text-xs text-muted-foreground">{tc("field.certBody")}</p>
                              <p className="font-bold text-primary">شركة تطوير منتجات الحلال (HPDC)</p>
                              <p className="text-sm text-muted-foreground mt-0.5">HALAL PRODUCTS DEVELOPMENT COMPANY</p>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="shadow-sm border-border rounded-2xl md:col-span-2">
                      <CardContent className="p-6">
                        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest border-b pb-2 mb-4">
                          {tc("field.scope")}
                        </h3>
                        <p className="text-base leading-relaxed text-foreground whitespace-pre-wrap">{certificate.scopeStatement}</p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-24 bg-primary text-primary-foreground">
          <div className="container mx-auto px-6 max-w-4xl text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">{t("cta.title")}</h2>
            <p className="text-primary-foreground/80 text-lg mb-8">{t("cta.desc")}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/signup">
                <Button size="lg" className="bg-secondary text-secondary-foreground hover:bg-secondary/90 h-14 px-8">
                  {t("cta.apply")}
                </Button>
              </Link>
              <Link href="/registry">
                <Button size="lg" variant="outline" className="border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10 h-14 px-8">
                  {t("certified.viewAll")}
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </DynamicLayout>
  );
}
