"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { useLayout } from "@/contexts/layout-context";
import { DynamicLayout } from "@/components/layout/dynamic-layout";
import { useAuth } from "@/hooks/use-auth";
import { useMe } from "@/hooks/queries/use-me";
import { useMyApplications, useApplicationStats } from "@/hooks/queries/use-applications";
import { useMyCertificates } from "@/hooks/queries/use-certificates";
import { StageTracker, getStageBadgeClass } from "@/components/hpdc/stage-tracker";
import { format } from "date-fns";
import {
  Building,
  ClipboardList,
  Clock,
  Award,
  ShieldCheck,
  Plus,
  FileText,
  Globe,
  BookOpen,
  UserIcon,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Application, ApplicationStage } from "@/types/application";
import type { Certificate } from "@/types/certificate";

// ─── Stage step messages ──────────────────────────────────────────────────────
const STAGE_MESSAGES_EN: Record<ApplicationStage, string> = {
  submitted:
    "Your application has been received. The HPDC team will review it within 3 business days.",
  under_review:
    "Our team is currently reviewing your application. We will contact you soon.",
  assessment_scheduled:
    "The on-site assessment visit has been scheduled. Expect contact from our team.",
  assessment_done:
    "The field assessment is complete. Results are being reviewed.",
  approved:
    "Congratulations! Your application is approved. Your certificate is being prepared.",
  certificate_issued:
    "Congratulations! Your official certificate has been issued.",
  rejected:
    "Unfortunately the application was rejected. Please contact HPDC.",
};

const STAGE_MESSAGES_AR: Record<ApplicationStage, string> = {
  submitted:
    "تم استلام طلبك بنجاح. سيقوم فريق HPDC بمراجعته خلال 3 أيام عمل.",
  under_review: "فريقنا يراجع طلبك حالياً. سنتواصل معك قريباً.",
  assessment_scheduled:
    "تم جدولة زيارة التقييم الميداني. ترقّب التواصل من فريقنا.",
  assessment_done: "اكتمل التقييم الميداني. جارٍ مراجعة نتائجه.",
  approved:
    "تهانينا! طلبك معتمد. جارٍ إعداد شهادتك.",
  certificate_issued:
    "تهانينا! صدرت شهادتك الرسمية.",
  rejected:
    "للأسف تم رفض الطلب. يرجى التواصل مع HPDC.",
};

// ─── Certificate status badge ─────────────────────────────────────────────────
function CertStatusBadge({ status }: { status: string }) {
  switch (status) {
    case "valid":
      return (
        <Badge className="bg-primary text-primary-foreground hover:bg-primary/90">
          سارية / Valid
        </Badge>
      );
    case "expired":
      return <Badge variant="destructive">منتهية / Expired</Badge>;
    case "suspended":
      return (
        <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary/90">
          موقوفة / Suspended
        </Badge>
      );
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

// ─── Company Dashboard ────────────────────────────────────────────────────────
function CompanyDashboard() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const { data: me, isLoading: meLoading } = useMe();
  const { data: applications, isLoading: appsLoading } = useMyApplications();
  const { data: certificates, isLoading: certsLoading } = useMyCertificates();
  const { total: totalApps, active: activeApps } = useApplicationStats(applications);

  const latestApp = applications?.[0];
  const totalCerts = certificates?.length ?? 0;
  const validCerts = certificates?.filter((c) => c.status === "valid").length ?? 0;

  const fmt = (d: string) => {
    try {
      return format(new Date(d), "dd MMM yyyy");
    } catch {
      return d;
    }
  };

  if (meLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const onboardingComplete = me?.onboarding_completed ?? false;

  return (
    <div className="space-y-8 p-6">
      {/* Header row */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">
            {t("company.title")}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isRtl
              ? "تابع طلبات الاعتماد وشهاداتك"
              : "Track your certification applications and certificates"}
          </p>
        </div>
        <div className="flex items-center gap-3 bg-card border border-border rounded-2xl px-4 py-3 shadow-sm">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10">
            <Building className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-sm text-primary">
              {me?.company_name || me?.contact_person_name || me?.email}
            </p>
            <p className="text-xs text-muted-foreground">{me?.email}</p>
          </div>
          <span className="text-[10px] font-bold border rounded-full px-2 py-0.5 uppercase border-secondary text-secondary">
            {t("accountType.company")}
          </span>
        </div>
      </div>

      {/* Onboarding incomplete CTA */}
      {!onboardingComplete && (
        <Link href="/profile-setup">
          <div className="p-4 rounded-2xl border-2 border-secondary/50 bg-secondary/5 cursor-pointer hover:bg-secondary/10 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-secondary flex-shrink-0">
                <UserIcon className="w-4 h-4 text-secondary-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold text-secondary">
                  {t("company.profileIncomplete")}
                </p>
                <p className="text-xs text-muted-foreground">
                  {isRtl
                    ? "أضف بيانات شركتك لتسريع طلب الاعتماد"
                    : "Add your company details to speed up the certification process"}
                </p>
              </div>
              {isRtl ? (
                <ArrowLeft className="w-4 h-4 text-secondary" />
              ) : (
                <ArrowRight className="w-4 h-4 text-secondary" />
              )}
            </div>
          </div>
        </Link>
      )}

      {/* Stats tiles */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            label: t("company.stats.totalApplications"),
            val: totalApps,
            icon: ClipboardList,
            color: "text-blue-600 bg-blue-50 dark:bg-blue-900/20",
          },
          {
            label: t("company.stats.activeApplications"),
            val: activeApps,
            icon: Clock,
            color: "text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20",
          },
          {
            label: t("company.stats.totalCerts"),
            val: totalCerts,
            icon: Award,
            color: "text-primary bg-primary/10",
          },
          {
            label: t("company.stats.validCerts"),
            val: validCerts,
            icon: ShieldCheck,
            color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20",
          },
        ].map((item, i) => (
          <div
            key={i}
            className="bg-card rounded-2xl p-4 border border-border shadow-sm"
          >
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${item.color}`}
            >
              <item.icon className="w-4 h-4" />
            </div>
            <p className="text-2xl font-bold">{item.val}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Certification progress */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
          <div className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold text-primary">
              {isRtl ? "مسار الاعتماد" : "Certification Progress"}
            </h2>
          </div>
          {onboardingComplete ? (
            <Link href="/apply">
              <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all bg-primary">
                <Plus className="w-4 h-4" />
                {t("company.applyBtn")}
              </button>
            </Link>
          ) : (
            <Link href="/profile-setup">
              <button className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-all border-2 border-secondary text-secondary bg-secondary/10">
                {t("company.completeProfileFirst")}
              </button>
            </Link>
          )}
        </div>

        <div className="p-6">
          {appsLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              {isRtl ? "جارٍ التحميل..." : "Loading..."}
            </div>
          ) : !latestApp ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground font-medium">
                {t("company.noApplications")}
              </p>
              <p className="text-sm text-muted-foreground">
                {t("company.noApplicationsDesc")}
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              <StageTracker stage={latestApp.stage} stageNotes={latestApp.stage_notes} />

              <div className="grid md:grid-cols-2 gap-6">
                {/* Application details */}
                <div className="bg-muted/50 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                      {isRtl ? "تفاصيل الطلب" : "Application Details"}
                    </p>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStageBadgeClass(latestApp.stage)}`}
                    >
                      {t(`stage.${latestApp.stage}` as any)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {[
                      {
                        label: isRtl ? "رقم الطلب" : "Application No.",
                        val: latestApp.application_number,
                      },
                      {
                        label: isRtl ? "الشركة" : "Company",
                        val: latestApp.company_name,
                      },
                      {
                        label: isRtl ? "المسؤول" : "Contact",
                        val: latestApp.contact_name,
                      },
                      {
                        label: isRtl ? "الموقع" : "Site",
                        val: `${latestApp.site_name} — ${latestApp.site_location}`,
                      },
                      {
                        label: isRtl ? "القطاع" : "Sector",
                        val: latestApp.sector,
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex justify-between gap-2 text-sm"
                      >
                        <span className="text-muted-foreground shrink-0">
                          {row.label}
                        </span>
                        <span className="font-medium text-end">{row.val}</span>
                      </div>
                    ))}
                    {latestApp.created_at && (
                      <div className="flex justify-between gap-2 text-sm">
                        <span className="text-muted-foreground">
                          {isRtl ? "تاريخ التقديم" : "Submitted On"}
                        </span>
                        <span className="font-medium">
                          {fmt(latestApp.created_at)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Current step */}
                <div className="rounded-xl p-5 space-y-3 border border-primary/10 bg-primary/5">
                  <p className="text-xs font-bold uppercase tracking-widest text-primary">
                    {isRtl ? "الخطوة الحالية" : "Current Step"}
                  </p>
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {isRtl
                        ? STAGE_MESSAGES_AR[latestApp.stage]
                        : STAGE_MESSAGES_EN[latestApp.stage]}
                    </p>
                    {latestApp.stage_notes && (
                      <div className="bg-background border border-secondary/30 rounded-lg p-3">
                        <p className="text-xs font-bold mb-1 text-secondary">
                          {isRtl ? "ملاحظة من HPDC" : "Note from HPDC"}
                        </p>
                        <p className="text-sm">{latestApp.stage_notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Previous applications */}
              {applications && applications.length > 1 && (
                <div>
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">
                    {isRtl ? "الطلبات السابقة" : "Previous Applications"}
                  </p>
                  <div className="space-y-2">
                    {applications.slice(1).map((app: Application) => (
                      <div
                        key={app.id}
                        className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3 text-sm"
                      >
                        <span className="font-mono font-bold text-primary">
                          {app.application_number}
                        </span>
                        <span className="text-muted-foreground">
                          {app.company_name}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStageBadgeClass(app.stage)}`}
                        >
                          {t(`stage.${app.stage}` as any)}
                        </span>
                        {app.created_at && (
                          <span className="text-muted-foreground hidden md:block">
                            {fmt(app.created_at)}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* My Certificates */}
      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-border/50">
          <Award className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-bold text-primary">
            {t("company.myCerts")}
          </h2>
        </div>
        <div className="p-6">
          {certsLoading ? (
            <div className="text-center py-6 text-muted-foreground">
              {isRtl ? "جارٍ التحميل..." : "Loading..."}
            </div>
          ) : !certificates || certificates.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <ShieldCheck className="w-10 h-10 text-muted-foreground/30 mx-auto" />
              <p className="text-muted-foreground text-sm">
                {t("company.noCertsDesc")}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {certificates.map((cert: Certificate) => (
                <div
                  key={cert.id}
                  className="border border-border rounded-xl p-4 hover:shadow-md transition-shadow space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <span className="font-mono font-bold text-sm text-primary">
                      {cert.certificateId}
                    </span>
                    <CertStatusBadge status={cert.status} />
                  </div>
                  <p className="font-semibold leading-tight">{cert.companyName}</p>
                  <p className="text-xs text-muted-foreground">{cert.siteName}</p>
                  <div className="text-xs text-muted-foreground space-y-1 pt-1 border-t border-border">
                    <div className="flex justify-between">
                      <span>{isRtl ? "الإصدار" : "Issued"}</span>
                      <span className="font-medium">
                        {fmt(cert.issueDate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>{isRtl ? "الانتهاء" : "Expires"}</span>
                      <span className="font-medium">
                        {fmt(cert.expiryDate)}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/certificate?id=${cert.certificateId}` as any}
                    className="flex items-center justify-center gap-1.5 w-full text-xs font-semibold py-2 rounded-lg transition-colors bg-primary/10 text-primary hover:bg-primary/20"
                  >
                    {isRtl ? "عرض الشهادة" : "View Certificate"}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Individual Dashboard ─────────────────────────────────────────────────────
function IndividualDashboard() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const { data: me } = useMe();

  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-primary">
            {t("individual.title")}
          </h1>
        </div>
        <div className="flex items-center gap-3 bg-card border border-border rounded-2xl px-4 py-3 shadow-sm">
          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10">
            <UserIcon className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-sm text-primary">
              {me?.contact_person_name || me?.email}
            </p>
            <p className="text-xs text-muted-foreground">{me?.email}</p>
          </div>
          <span className="text-[10px] font-bold border rounded-full px-2 py-0.5 uppercase border-primary text-primary">
            {t("accountType.individual")}
          </span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Browse Certified Companies */}
        <Link href="/registry">
          <div className="bg-card border border-border rounded-2xl p-6 hover:shadow-md transition-shadow cursor-pointer group">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-primary/10 mb-4">
              <Globe className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-bold text-primary mb-2">
              {t("individual.browseCertified")}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {t("individual.browseCertifiedDesc")}
            </p>
            <div className="flex items-center gap-2 text-sm font-semibold text-primary">
              {t("individual.browseBtn")}
              {isRtl ? (
                <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              ) : (
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              )}
            </div>
          </div>
        </Link>

        {/* Saved Certificates — Coming Soon */}
        <div className="bg-card border border-border rounded-2xl p-6 opacity-70">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-muted mb-4">
            <BookOpen className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold mb-2">
            {t("individual.savedCerts")}
          </h3>
          <div className="flex flex-col items-center justify-center py-6 gap-3">
            <AlertCircle className="w-8 h-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground text-center">
              {t("individual.savedCertsEmpty")}
            </p>
            <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground border border-border">
              {t("individual.savedCertsComingSoon")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Dashboard Page ───────────────────────────────────────────────────────
export default function DashboardPage() {
  const { setLayoutType } = useLayout();
  const { user } = useAuth();

  useEffect(() => {
    setLayoutType("dashboard");
  }, [setLayoutType]);

  const isIndividual = user?.account_type === "individual";

  return (
    <DynamicLayout>
      {isIndividual ? <IndividualDashboard /> : <CompanyDashboard />}
    </DynamicLayout>
  );
}
