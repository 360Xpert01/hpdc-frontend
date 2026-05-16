"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useLayout } from "@/contexts/layout-context";
import { DynamicLayout } from "@/components/layout/dynamic-layout";
import { useLocale } from "next-intl";
import Image from "next/image";
import {
  Leaf,
  Users,
  Scale,
  Target,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  Globe2,
  Sparkles,
} from "lucide-react";

export default function AboutPage() {
  const { setLayoutType } = useLayout();
  const t = useTranslations("about");
  const locale = useLocale();
  const isRtl = locale === "ar";

  useEffect(() => {
    setLayoutType("website");
  }, [setLayoutType]);

  const pillars = [
    {
      letter: "E",
      colorClass: "bg-primary/80",
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      icon: <Leaf className="w-5 h-5" />,
      titleKey: "pillar.e.title",
      introKey: "pillar.e.intro",
      itemsKey: "pillar.e.items",
      closingKey: "pillar.e.closing",
      image: "/esg-environmental.png",
      imageAlt: "Environmental Responsibility",
      flip: false,
    },
    {
      letter: "S",
      colorClass: "bg-primary",
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      icon: <Users className="w-5 h-5" />,
      titleKey: "pillar.s.title",
      introKey: "pillar.s.intro",
      itemsKey: "pillar.s.items",
      closingKey: "pillar.s.closing",
      image: "/esg-social.png",
      imageAlt: "Social Responsibility",
      flip: true,
    },
    {
      letter: "G",
      colorClass: "bg-secondary",
      iconBg: "bg-secondary/10",
      iconColor: "text-secondary",
      icon: <Scale className="w-5 h-5" />,
      titleKey: "pillar.g.title",
      introKey: "pillar.g.intro",
      itemsKey: "pillar.g.items",
      closingKey: "pillar.g.closing",
      image: "/esg-governance.png",
      imageAlt: "Corporate Governance",
      flip: false,
    },
  ] as const;

  return (
    <DynamicLayout>
      {/* Hero */}
      <section className="relative min-h-[420px] flex items-center overflow-hidden">
        <Image
          src="/esg-hero.png"
          alt="ESG Certification"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-primary/90" />
        <div className="relative z-10 container mx-auto px-6 py-20 max-w-3xl text-center" dir={isRtl ? "rtl" : "ltr"}>
          <span className="inline-block text-xs font-bold tracking-widest px-4 py-1.5 rounded-full mb-6 bg-secondary/20 text-secondary border border-secondary/40">
            HPDC
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-4 leading-tight">
            {t("hero.title")}
          </h1>
          <div className="w-16 h-[3px] mx-auto mb-6 rounded-full bg-secondary" />
          <p className="text-lg text-primary-foreground/80 leading-relaxed">{t("hero.sub")}</p>
        </div>
      </section>

      {/* Intro */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-6 max-w-6xl" dir={isRtl ? "rtl" : "ltr"}>
          {/* Featured card */}
          <div className="relative rounded-3xl overflow-hidden mb-10 shadow-sm border border-primary/10 bg-primary">
            <div className="absolute top-0 end-0 w-64 h-64 rounded-full -translate-y-1/3 translate-x-1/3 bg-secondary/10" />
            <div className="relative z-10 p-8 md:p-12 grid md:grid-cols-[auto_1fr] gap-6 items-start">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 bg-secondary/20 border border-secondary/40">
                <Sparkles className="w-8 h-8 text-secondary" />
              </div>
              <div>
                <span className="inline-block text-[11px] font-bold tracking-widest px-3 py-1 rounded-full mb-3 bg-secondary/20 text-secondary border border-secondary/40">
                  {isRtl ? "تعريف الشهادة" : "Definition"}
                </span>
                <p className="text-primary-foreground text-lg md:text-xl font-medium leading-relaxed">
                  {t("intro.p1")}
                </p>
              </div>
            </div>
          </div>

          {/* Concept cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { textKey: "intro.p2" as const, icon: <Globe2 className="w-6 h-6" />, label: isRtl ? "الإطار" : "Framework", iconClass: "text-primary", bgClass: "bg-primary/10" },
              { textKey: "intro.p3" as const, icon: <TrendingUp className="w-6 h-6" />, label: isRtl ? "الأهمية" : "Importance", iconClass: "text-primary", bgClass: "bg-primary/10" },
              { textKey: "intro.p4" as const, icon: <ShieldCheck className="w-6 h-6" />, label: isRtl ? "الإثبات" : "Assurance", iconClass: "text-secondary", bgClass: "bg-secondary/10" },
            ].map((card, i) => (
              <div key={i} className="relative bg-card rounded-2xl p-6 border border-border shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${card.bgClass}`}>
                  <span className={card.iconClass}>{card.icon}</span>
                </div>
                <span className={`text-[11px] font-bold tracking-widest uppercase block mb-2 ${card.iconClass}`}>
                  {card.label}
                </span>
                <p className="text-muted-foreground leading-relaxed text-sm">{t(card.textKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars header */}
      <div className="py-10 bg-primary/5">
        <div className="container mx-auto px-6 max-w-4xl" dir={isRtl ? "rtl" : "ltr"}>
          <div className="flex items-center gap-4 mb-2">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary">
              <Target className="w-4 h-4 text-primary-foreground" />
            </span>
            <h2 className="text-2xl lg:text-3xl font-bold text-primary">{t("pillars.title")}</h2>
          </div>
          <div className="w-14 h-[3px] rounded-full ms-12 mb-3 bg-secondary" />
          <p className="text-muted-foreground ms-12">{t("pillars.sub")}</p>
        </div>
      </div>

      {/* Pillar blocks */}
      <section className="py-8 bg-muted/20">
        <div className="container mx-auto px-6 max-w-5xl space-y-8">
          {pillars.map((p) => {
            const imgFirst = isRtl ? !p.flip : p.flip;
            const items = t.raw(p.itemsKey) as string[];
            return (
              <div
                key={p.letter}
                className={`flex flex-col ${imgFirst ? "lg:flex-row-reverse" : "lg:flex-row"} gap-0 rounded-3xl overflow-hidden shadow-md border border-border bg-card`}
              >
                <div className="lg:w-2/5 xl:w-[45%] relative flex-shrink-0">
                  <Image
                    src={p.image}
                    alt={p.imageAlt}
                    width={500}
                    height={400}
                    className="w-full h-64 lg:h-full object-cover"
                  />
                  <div className={`absolute bottom-4 start-4 w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${p.colorClass}`}>
                    <span className="text-2xl font-black text-white">{p.letter}</span>
                  </div>
                </div>

                <div className="flex-1 p-7 lg:p-10 flex flex-col justify-center" dir={isRtl ? "rtl" : "ltr"}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${p.iconBg}`}>
                      <span className={p.iconColor}>{p.icon}</span>
                    </div>
                    <h3 className="text-xl font-bold text-primary">{t(p.titleKey)}</h3>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-1">{t(p.introKey)}</p>
                  <ul className="space-y-2.5 mt-3">
                    {Array.isArray(items) && items.map((item: string, i: number) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2 className={`w-4 h-4 mt-0.5 flex-shrink-0 ${p.iconColor}`} />
                        <span className="text-muted-foreground text-sm leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 pt-5 border-t border-dashed border-border">
                    <p className={`text-sm font-semibold leading-relaxed ${p.iconColor}`}>{t(p.closingKey)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Objectives + Value */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-6 max-w-5xl" dir={isRtl ? "rtl" : "ltr"}>
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Objectives */}
            <div className="rounded-3xl border border-border shadow-sm p-8 bg-card">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-secondary/10">
                  <Target className="w-5 h-5 text-secondary" />
                </div>
                <h3 className="text-xl font-bold text-primary">{t("objectives.title")}</h3>
              </div>
              <p className="text-muted-foreground text-sm mb-4">{t("objectives.intro")}</p>
              <ul className="space-y-2">
                {(t.raw("objectives.items") as string[]).map((item: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0 text-primary" />
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Value + Continuous Improvement */}
            <div className="space-y-6">
              <div className="rounded-3xl border border-border shadow-sm p-8 bg-card">
                <h3 className="text-xl font-bold text-primary mb-4">{t("value.title")}</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>{t("value.p1")}</p>
                  <p>{t("value.p2")}</p>
                  <p>{t("value.p3")}</p>
                  <p>{t("value.p4")}</p>
                </div>
              </div>

              <div className="rounded-3xl border border-primary/20 shadow-sm p-8 bg-primary/5">
                <h3 className="text-xl font-bold text-primary mb-4">{t("continuous.title")}</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <p>{t("continuous.p1")}</p>
                  <p>{t("continuous.p2")}</p>
                </div>
                <div className="flex justify-center mt-6">
                  <Image src="/gold-badge.png" alt="Gold Badge" width={120} height={120} className="opacity-90" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </DynamicLayout>
  );
}
