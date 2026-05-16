"use client";

import { use } from "react";
import Image from "next/image";
import QRCode from "react-qr-code";
import {
  ShieldCheck,
  XCircle,
  AlertTriangle,
  Building2,
  CalendarDays,
  Hash,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { useCertificate } from "@/hooks/queries/use-certificates";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

/* QR page has no locale prefix — always renders in Arabic (per locked decision §12.12) */

const queryClient = new QueryClient();

function QrContent({ id }: { id: string }) {
  const decodedId = decodeURIComponent(id);
  const { data: cert, isLoading, isError } = useCertificate(decodedId);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-primary/10" dir="rtl">
        <Image src="/hpdc-logo-transparent.png" alt="HPDC" width={120} height={56} className="h-16 w-auto mb-2" />
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-primary">جارٍ التحقق من الشهادة…</p>
      </div>
    );
  }

  if (isError || !cert) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-5 px-6 text-center bg-primary/10" dir="rtl">
        <Image src="/hpdc-logo-transparent.png" alt="HPDC" width={120} height={56} className="h-14 w-auto" />
        <div className="bg-card rounded-3xl shadow-xl p-8 w-full max-w-sm">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 bg-destructive/10">
            <XCircle className="w-10 h-10 text-destructive" />
          </div>
          <h2 className="text-xl font-bold text-destructive mb-2" dir="rtl">شهادة غير موجودة</h2>
          <p className="text-muted-foreground text-sm mb-1" dir="rtl">
            رقم الشهادة: <span className="font-mono font-bold">{decodedId}</span>
          </p>
          <p className="text-muted-foreground text-xs mt-3" dir="rtl">
            هذه الشهادة غير مسجّلة في منظومة HPDC أو قد تكون مزوّرة.
          </p>
          <div className="mt-6 pt-4 border-t border-border text-xs text-muted-foreground">
            <p>Certificate not found in HPDC system</p>
          </div>
        </div>
        <a
          href="https://www.hpdc.sa"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs mt-2 text-primary"
        >
          www.hpdc.sa
        </a>
      </div>
    );
  }

  const statusConfig: Record<
    string,
    {
      icon: React.ReactNode;
      labelAr: string;
      labelEn: string;
      colorClass: string;
      bgClass: string;
      iconBgClass: string;
    }
  > = {
    valid: {
      icon: <ShieldCheck className="w-10 h-10 text-primary" />,
      labelAr: "شهادة سارية",
      labelEn: "VALID CERTIFICATE",
      colorClass: "text-primary",
      bgClass: "bg-primary/10",
      iconBgClass: "bg-primary/20",
    },
    expired: {
      icon: <XCircle className="w-10 h-10 text-destructive" />,
      labelAr: "شهادة منتهية الصلاحية",
      labelEn: "EXPIRED CERTIFICATE",
      colorClass: "text-destructive",
      bgClass: "bg-destructive/10",
      iconBgClass: "bg-destructive/20",
    },
    suspended: {
      icon: <AlertTriangle className="w-10 h-10 text-secondary" />,
      labelAr: "شهادة معلّقة",
      labelEn: "SUSPENDED CERTIFICATE",
      colorClass: "text-secondary",
      bgClass: "bg-secondary/10",
      iconBgClass: "bg-secondary/20",
    },
  };

  const sc = statusConfig[cert.status] ?? statusConfig.valid;

  const fmt = (d: string | null | undefined) => {
    if (!d) return "—";
    try {
      return format(new Date(d), "dd/MM/yyyy");
    } catch {
      return d;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 gap-5 bg-primary/10" dir="rtl">
      <Image src="/hpdc-logo-transparent.png" alt="HPDC" width={140} height={65} className="h-14 w-auto" />

      <div className="w-full max-w-sm bg-card rounded-3xl shadow-2xl overflow-hidden">
        {/* Status header */}
        <div className={`px-6 py-8 text-center ${sc.bgClass}`}>
          <div className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center mb-4 ${sc.iconBgClass}`}>
            {sc.icon}
          </div>
          <p className={`text-xl font-black mb-0.5 ${sc.colorClass}`}>{sc.labelAr}</p>
          <p className={`text-xs font-mono tracking-widest opacity-70 ${sc.colorClass}`}>{sc.labelEn}</p>
        </div>

        {/* Details */}
        <div className="px-6 py-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 bg-primary/10">
              <Hash className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">رقم الشهادة</p>
              <p className="font-mono font-bold text-sm text-primary" dir="ltr">{cert.certificateId}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 bg-primary/10">
              <Building2 className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">اسم المنشأة</p>
              <p className="font-bold text-sm text-foreground">{cert.companyName}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="rounded-2xl p-3 text-center bg-primary/5">
              <div className="flex items-center justify-center gap-1 mb-1">
                <CalendarDays className="w-3.5 h-3.5 text-primary" />
                <p className="text-xs text-muted-foreground">تاريخ الإصدار</p>
              </div>
              <p className="font-semibold text-sm text-primary" dir="ltr">{fmt(cert.issueDate)}</p>
            </div>
            <div className="rounded-2xl p-3 text-center bg-primary/5">
              <div className="flex items-center justify-center gap-1 mb-1">
                <CalendarDays className="w-3.5 h-3.5 text-secondary" />
                <p className="text-xs text-muted-foreground">تاريخ الانتهاء</p>
              </div>
              <p
                className={`font-semibold text-sm ${cert.status === "expired" ? "text-destructive" : "text-primary"}`}
                dir="ltr"
              >
                {fmt(cert.expiryDate)}
              </p>
            </div>
          </div>

          {/* QR code for the current page URL */}
          <div className="flex justify-center pt-2">
            <div className="bg-white p-2 rounded-xl border border-border">
              <QRCode
                value={`${typeof window !== "undefined" ? window.location.origin : ""}/qr/${encodeURIComponent(cert.certificateId)}`}
                size={80}
                level="M"
                bgColor="transparent"
                fgColor="currentColor"
                style={{ color: "var(--primary)" }}
              />
            </div>
          </div>

          <a href={`/ar/certificate?id=${encodeURIComponent(cert.certificateId)}`}>
            <button className="w-full flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-primary-foreground mt-2 bg-primary hover:bg-primary/90 transition-colors">
              <ExternalLink className="w-4 h-4" />
              عرض الشهادة الرسمية كاملة
            </button>
          </a>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-border text-center bg-primary/5">
          <p className="text-xs text-muted-foreground">تم التحقق بواسطة منصة HPDC الرسمية</p>
          <a
            href="https://www.hpdc.sa"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-primary/80"
          >
            www.hpdc.sa
          </a>
        </div>
      </div>

      <p className="text-xs text-center text-primary/60">
        شركة تطوير منتجات الحلال — إحدى شركات صندوق الاستثمارات العامة
      </p>
    </div>
  );
}

export default function QrPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <QueryClientProvider client={queryClient}>
      <QrContent id={id} />
    </QueryClientProvider>
  );
}
