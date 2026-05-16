"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useLayout } from "@/contexts/layout-context";
import { DynamicLayout } from "@/components/layout/dynamic-layout";
import { useLocale } from "next-intl";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import QRCode from "react-qr-code";
import { Printer, Share2, ArrowLeft, ArrowRight, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button/button";
import { useCertificate } from "@/hooks/queries/use-certificates";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

/* ─── BiRow: renders EN on the left, AR on the right ─── */
function BiRow({
  en,
  ar,
  className = "",
}: {
  en: React.ReactNode;
  ar: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`grid grid-cols-2 gap-x-6 ${className}`}>
      <div className="text-left" dir="ltr">
        {en}
      </div>
      <div className="text-right" dir="rtl">
        {ar}
      </div>
    </div>
  );
}

export default function CertificatePage() {
  const { setLayoutType } = useLayout();
  const t = useTranslations("certificate");
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const idParam = searchParams.get("id");
  const { toast } = useToast();
  const isRtl = locale === "ar";

  useEffect(() => {
    setLayoutType("website");
  }, [setLayoutType]);

  const { data: cert, isLoading, isError } = useCertificate(idParam || "");

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";

  const handlePrint = () => window.print();
  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ url: pageUrl, title: cert?.companyName });
      } else {
        await navigator.clipboard.writeText(pageUrl);
        toast({ title: t("share"), description: pageUrl });
      }
    } catch {
      toast({ title: t("share"), variant: "destructive" });
    }
  };

  const statusMap: Record<string, { ar: string; en: string; className: string }> = {
    valid: { ar: "سارية", en: "VALID", className: "bg-primary text-primary-foreground" },
    expired: { ar: "منتهية", en: "EXPIRED", className: "bg-destructive text-destructive-foreground" },
    suspended: { ar: "معلّقة", en: "SUSPENDED", className: "bg-secondary text-secondary-foreground" },
  };

  if (!idParam) {
    return (
      <DynamicLayout>
        <div className="container mx-auto px-4 py-20 text-center" dir={isRtl ? "rtl" : "ltr"}>
          <h2 className="text-2xl font-bold mb-4 text-primary">{t("noId")}</h2>
          <Button className="bg-primary text-primary-foreground" onClick={() => router.push(`/${locale}/verify`)}>
            {t("backVerify")}
          </Button>
        </div>
      </DynamicLayout>
    );
  }

  if (isLoading) {
    return (
      <DynamicLayout>
        <div className="container mx-auto px-4 py-20 flex flex-col items-center gap-4" dir={isRtl ? "rtl" : "ltr"}>
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-primary font-medium">{t("loading")}</p>
        </div>
      </DynamicLayout>
    );
  }

  if (isError || !cert) {
    return (
      <DynamicLayout>
        <div className="container mx-auto px-4 py-20 text-center" dir={isRtl ? "rtl" : "ltr"}>
          <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-destructive mb-2">{t("notFound")}</h2>
          <p className="text-muted-foreground mb-6">{t("notFoundDesc")}</p>
          <Button className="bg-primary text-primary-foreground" onClick={() => router.push(`/${locale}/verify`)}>
            {t("backVerify")}
          </Button>
        </div>
      </DynamicLayout>
    );
  }

  const status = statusMap[cert.status] ?? statusMap.valid;
  const qrBaseUrl = typeof window !== "undefined" ? window.location.origin : "";
  const verifyUrl = `${qrBaseUrl}/qr/${encodeURIComponent(cert.certificateId)}`;
  const fmt = (d: string) => {
    try {
      return format(new Date(d), "yyyy/MM/dd");
    } catch {
      return d;
    }
  };

  return (
    <DynamicLayout>
      <div className="cert-page bg-muted/30 min-h-screen py-6 md:py-10">
        <div className="container mx-auto px-3 sm:px-4 max-w-5xl">
          {/* Action bar */}
          <div className="no-print flex flex-wrap justify-between items-center gap-3 mb-6" dir={isRtl ? "rtl" : "ltr"}>
            <Button
              variant="ghost"
              onClick={() => window.history.back()}
              className="text-muted-foreground hover:text-primary"
            >
              {isRtl ? (
                <ArrowRight className="w-4 h-4 ms-2" />
              ) : (
                <ArrowLeft className="w-4 h-4 me-2" />
              )}
              {t("back")}
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="border-primary text-primary"
              >
                <Share2 className="w-4 h-4 sm:me-2" />
                <span className="hidden sm:inline">{t("share")}</span>
              </Button>
              <Button
                size="sm"
                onClick={handlePrint}
                className="bg-primary text-primary-foreground"
              >
                <Printer className="w-4 h-4 sm:me-2" />
                <span className="hidden sm:inline">{t("print")}</span>
              </Button>
            </div>
          </div>

          {/* A4 Certificate sheet */}
          <div className="cert-sheet shadow-2xl" style={{ padding: "10mm" }}>
            {/* Status ribbon */}
            <div className="absolute top-0 end-0 overflow-hidden w-36 h-36 pointer-events-none z-30">
              <div
                className={`absolute top-6 end-[-50px] rotate-45 px-12 py-1 text-[9pt] font-black tracking-widest ${status.className}`}
                style={{ minWidth: "200px", textAlign: "center" }}
              >
                {status.ar} · {status.en}
              </div>
            </div>

            {/* Watermark */}
            <div
              className="absolute inset-0 pointer-events-none z-0 overflow-hidden flex items-center justify-center"
              style={{ opacity: 0.04 }}
            >
              <span
                className="font-black text-primary"
                style={{ fontSize: "170pt", transform: "rotate(-30deg)" }}
              >
                HPDC
              </span>
            </div>

            {/* Double border frame */}
            <div className="relative z-10 h-full border-2 border-primary" style={{ padding: "1mm" }}>
              <div className="border border-secondary h-full flex flex-col" style={{ padding: "8mm 10mm 6mm 10mm" }}>

                {/* Header: HPDC | Title | TAYYIB */}
                <div
                  dir="ltr"
                  className="grid items-center gap-3 mb-3"
                  style={{ gridTemplateColumns: "80px 1fr 80px" }}
                >
                  <div className="flex justify-start">
                    <Image
                      src="/hpdc-logo-transparent.png"
                      alt="HPDC"
                      width={80}
                      height={38}
                      className="mix-blend-multiply"
                      style={{ height: "18mm", width: "auto", objectFit: "contain" }}
                    />
                  </div>
                  <div className="flex flex-col items-center text-center gap-0.5">
                    <h1
                      className="font-bold text-primary"
                      style={{ fontSize: "10.5pt", lineHeight: 1.3, fontFamily: "Georgia, serif" }}
                    >
                      Compliance Certificate for Environmental,
                      <br />
                      Social & Governance Standards
                    </h1>
                    <div className="flex items-center gap-2 w-full my-0.5">
                      <div className="h-px flex-1 bg-secondary" />
                      <span className="font-mono font-black text-secondary" style={{ fontSize: "13pt" }}>
                        (ESG)
                      </span>
                      <div className="h-px flex-1 bg-secondary" />
                    </div>
                    <h2
                      className="font-bold text-primary"
                      dir="rtl"
                      style={{ fontSize: "10pt", lineHeight: 1.4 }}
                    >
                      شهادة الامتثال للمعايير البيئية والاجتماعية والحوكمة
                    </h2>
                  </div>
                  <div className="flex justify-end">
                    <Image
                      src="/tayyib-logo.png"
                      alt="TAYYIB"
                      width={80}
                      height={38}
                      style={{ height: "18mm", width: "auto", objectFit: "contain" }}
                    />
                  </div>
                </div>

                {/* Gold divider */}
                <div
                  className="h-[1.5px] mb-3"
                  style={{ background: "linear-gradient(to right, transparent, var(--secondary) 15%, var(--secondary) 85%, transparent)" }}
                />

                {/* Certify that */}
                <BiRow
                  className="mb-1"
                  en={
                    <span className="cert-body-sm italic text-muted-foreground">
                      This is to certify that:
                    </span>
                  }
                  ar={
                    <span className="cert-body-sm italic text-muted-foreground">
                      :تشهد هذه الوثيقة بأن
                    </span>
                  }
                />

                {/* Organization name */}
                <div className="text-center my-2">
                  <h3
                    className="text-primary font-black"
                    style={{ fontSize: "20pt", letterSpacing: "0.3px", lineHeight: 1.1 }}
                  >
                    {cert.companyName}
                  </h3>
                  <p className="text-muted-foreground mt-1" style={{ fontSize: "9pt" }}>
                    {cert.siteName} — {cert.location}
                  </p>
                </div>

                {/* Certificate number */}
                <div className="flex justify-center my-2">
                  <div className="border border-secondary/60 rounded px-4 py-1.5 bg-secondary/5 text-center">
                    <p className="text-muted-foreground" style={{ fontSize: "7pt" }}>
                      Holds Certificate No · تحمل الشهادة رقم
                    </p>
                    <p className="cert-mono-id font-bold text-primary" style={{ fontSize: "12pt", letterSpacing: "1.5px" }}>
                      {cert.certificateId}
                    </p>
                  </div>
                </div>

                {/* Description */}
                <BiRow
                  className="mb-3"
                  en={
                    <p className="cert-body-sm">
                      The ESG management practices and performance of{" "}
                      <strong>{cert.companyName}</strong> comply with internationally recognised ESG
                      standards, in relation to the following activities, products, and/or services:
                    </p>
                  }
                  ar={
                    <p className="cert-body-sm">
                      تتوافق ممارسات وأداء الحوكمة البيئية والاجتماعية وحوكمة الشركات (ESG) الخاصة
                      بـ <strong>{cert.companyName}</strong> مع المعايير الدولية المُعتمدة، فيما يتعلق
                      بالأنشطة والمنتجات و/أو الخدمات التالية:
                    </p>
                  }
                />

                {/* Gold divider */}
                <div
                  className="h-px mb-3"
                  style={{ background: "linear-gradient(to right, transparent, var(--secondary) 30%, var(--secondary) 70%, transparent)" }}
                />

                {/* Scope */}
                <div className="border border-primary/20 rounded p-3 bg-primary/5 mb-3">
                  <BiRow
                    className="mb-2"
                    en={
                      <h4 className="cert-sec-title" style={{ fontSize: "10pt", letterSpacing: "0.5px" }}>
                        SCOPE OF CERTIFICATION
                      </h4>
                    }
                    ar={
                      <h4 className="cert-sec-title" style={{ fontSize: "10pt", letterSpacing: "0.5px" }}>
                        نطاق الشهادة
                      </h4>
                    }
                  />
                  <BiRow
                    className="mb-1.5"
                    en={
                      <p className="cert-body-sm">
                        <span className="cert-field-lbl">Products / Services: </span>
                        <span className="cert-field-val">{cert.siteName || "—"}</span>
                      </p>
                    }
                    ar={
                      <p className="cert-body-sm">
                        <span className="cert-field-lbl">: المنتجات / الخدمات </span>
                        <span className="cert-field-val">{cert.siteName || "—"}</span>
                      </p>
                    }
                  />
                  <BiRow
                    className="mb-1.5"
                    en={
                      <p className="cert-body-sm">
                        <span className="cert-field-lbl">Activities Covered: </span>
                        <span className="cert-field-val">{cert.scopeStatement}</span>
                      </p>
                    }
                    ar={
                      <p className="cert-body-sm">
                        <span className="cert-field-lbl">: الأنشطة المشمولة </span>
                        <span className="cert-field-val">{cert.scopeStatement}</span>
                      </p>
                    }
                  />
                  <BiRow
                    en={
                      <p className="cert-body-sm">
                        <span className="cert-field-lbl">Exclusions (if any): </span>
                        <span className="cert-field-val italic text-muted-foreground">Not applicable</span>
                      </p>
                    }
                    ar={
                      <p className="cert-body-sm">
                        <span className="cert-field-lbl">: الاستثناءات (إن وجدت) </span>
                        <span className="cert-field-val italic text-muted-foreground">لا يوجد</span>
                      </p>
                    }
                  />
                </div>

                {/* Signature + QR + Dates */}
                <div className="grid gap-3 items-start mb-3" style={{ gridTemplateColumns: "1.2fr auto 1.2fr" }}>
                  {/* Left: Signature EN */}
                  <div className="text-left" dir="ltr">
                    <p className="cert-sec-title mb-1">For and on behalf of HPDC:</p>
                    <p className="cert-body-sm font-semibold">[Name of Signing Authority]</p>
                    <p className="text-muted-foreground" style={{ fontSize: "8pt" }}>[Position / Title]</p>
                    <div className="mt-3 border-b border-primary/40 h-7 relative">
                      <span
                        className="absolute bottom-0 start-1 text-primary/30"
                        style={{ fontFamily: "'Brush Script MT', cursive", fontSize: "20pt" }}
                      >
                        HPDC
                      </span>
                    </div>
                    <p className="text-center mt-1 text-primary font-bold" style={{ fontSize: "7pt" }}>
                      HALAL PRODUCTS DEVELOPMENT COMPANY
                    </p>
                  </div>

                  {/* Center: QR code */}
                  <div className="flex flex-col items-center gap-1">
                    <div className="border border-primary/30 p-1.5 bg-white rounded">
                      <QRCode
                        value={verifyUrl}
                        size={90}
                        level="M"
                        bgColor="transparent"
                        fgColor="currentColor"
                        style={{ color: "var(--primary)" }}
                      />
                    </div>
                    <p className="text-center text-muted-foreground" style={{ fontSize: "6.5pt" }}>
                      Scan / امسح للتحقق
                    </p>
                  </div>

                  {/* Right: Signature AR */}
                  <div className="text-right" dir="rtl">
                    <p className="cert-sec-title mb-1">:صادرة نيابةً عن شركة تطوير منتجات الحلال</p>
                    <p className="cert-body-sm font-semibold">[اسم المفوّض بالتوقيع]</p>
                    <p className="text-muted-foreground" style={{ fontSize: "8pt" }}>[المنصب / المسمى الوظيفي]</p>
                    <div className="mt-3 border-b border-primary/40 h-7 relative">
                      <span
                        className="absolute bottom-0 end-1 text-primary/30"
                        style={{ fontFamily: "'Brush Script MT', cursive", fontSize: "20pt" }}
                      >
                        HPDC
                      </span>
                    </div>
                    <p className="text-center mt-1 text-primary font-bold" style={{ fontSize: "7pt" }}>
                      شركة تطوير منتجات الحلال
                    </p>
                  </div>
                </div>

                {/* Dates strip */}
                <div className="border-t border-b border-secondary/40 py-2 mb-3">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                    {[
                      { en: "Certificate Issue Date", ar: "تاريخ إصدار الشهادة", date: cert.issueDate },
                      { en: "Latest Revision Date", ar: "تاريخ آخر تحديث", date: cert.expiryDate },
                      { en: "Effective Date", ar: "تاريخ السريان", date: cert.issueDate },
                      { en: "Expiry Date", ar: "تاريخ الانتهاء", date: cert.expiryDate },
                    ].map((row) => (
                      <div key={row.en} className="grid grid-cols-2 gap-x-3">
                        <div className="text-left cert-body-sm" dir="ltr">
                          <span className="cert-field-lbl">{row.en}: </span>
                          <span className="cert-mono-id font-semibold text-primary">{fmt(row.date)}</span>
                        </div>
                        <div className="text-right cert-body-sm" dir="rtl">
                          <span className="cert-field-lbl">: {row.ar} </span>
                          <span className="cert-mono-id font-semibold text-primary" dir="ltr">
                            {fmt(row.date)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tagline */}
                <BiRow
                  className="mb-2"
                  en={
                    <span className="text-primary font-bold italic" style={{ fontSize: "10pt" }}>
                      Building Trusted ESG..
                    </span>
                  }
                  ar={
                    <span className="text-primary font-bold italic" style={{ fontSize: "10pt" }}>
                      ..ثقة معتمدة وفق معايير ESG
                    </span>
                  }
                />

                {/* Footer */}
                <div className="mt-auto pt-2 border-t border-border">
                  <BiRow
                    en={
                      <p className="text-muted-foreground" style={{ fontSize: "6.5pt", lineHeight: 1.4 }}>
                        <strong className="text-primary">Links for terms of use: </strong>
                        This certificate was issued electronically and remains the property of HPDC and is
                        bound by the conditions of contract. Verify online or printed copies at{" "}
                        <span dir="ltr" className="text-primary underline">
                          https://www.hpdc.sa/en
                        </span>
                      </p>
                    }
                    ar={
                      <p className="text-muted-foreground" style={{ fontSize: "6.5pt", lineHeight: 1.5 }}>
                        <strong className="text-primary">:روابط شروط الاستخدام </strong>
                        تم إصدار هذه الشهادة إلكترونيًا وتظل ملكًا لشركة HPDC وتخضع لشروط التعاقد.
                        يمكن التحقق إلكترونيًا أو من النسخ المطبوعة عبر{" "}
                        <span dir="ltr" className="text-primary underline">
                          https://www.hpdc.sa/en
                        </span>
                      </p>
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DynamicLayout>
  );
}
