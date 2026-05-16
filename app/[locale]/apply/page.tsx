"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useLayout } from "@/contexts/layout-context";
import { DynamicLayout } from "@/components/layout/dynamic-layout";
import { useMe } from "@/hooks/queries/use-me";
import { useCreateApplication } from "@/hooks/queries/use-applications";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import {
  MapPin,
  FileText,
  ClipboardList,
  Target,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Leaf,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button/button";

// ─── Options data ─────────────────────────────────────────────────────────────

const SITE_COUNTS_EN = ["1 site", "2 – 5 sites", "6 – 10 sites", "More than 10"];
const SITE_COUNTS_AR = [
  "موقع واحد",
  "2 – 5 مواقع",
  "6 – 10 مواقع",
  "أكثر من 10",
];

const ESG_GOALS = [
  {
    key: "carbonReduction",
    en: "Reduce carbon footprint",
    ar: "تخفيض البصمة الكربونية",
  },
  {
    key: "wasteManagement",
    en: "Waste and water management",
    ar: "إدارة النفايات والمياه",
  },
  {
    key: "energyEfficiency",
    en: "Energy efficiency",
    ar: "كفاءة الطاقة",
  },
  {
    key: "workersRights",
    en: "Workers' rights and fair practices",
    ar: "حقوق العمال والممارسات العادلة",
  },
  {
    key: "healthSafety",
    en: "Health and safety",
    ar: "الصحة والسلامة",
  },
  {
    key: "diversityInclusion",
    en: "Diversity and inclusion",
    ar: "التنوع والشمول",
  },
  {
    key: "communityEngagement",
    en: "Community engagement",
    ar: "المشاركة المجتمعية",
  },
  {
    key: "supplyChainEthics",
    en: "Supply chain ethics",
    ar: "أخلاقيات سلسلة التوريد",
  },
  {
    key: "transparency",
    en: "Transparency and governance",
    ar: "الشفافية والحوكمة",
  },
];

const MONTHS_EN = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];
const MONTHS_AR = [
  "يناير","فبراير","مارس","أبريل","مايو","يونيو",
  "يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر",
];

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({
  icon: Icon,
  title,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-primary/15">
        <Icon className="w-3.5 h-3.5 text-primary" />
      </div>
      <span className="text-sm font-bold text-primary">{title}</span>
    </div>
  );
}

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
      {children}
      {required && <span className="text-destructive ms-0.5">*</span>}
    </label>
  );
}

function StyledInput({
  value,
  onChange,
  placeholder,
  type = "text",
  required,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
    />
  );
}

function StyledSelect({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all appearance-none"
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

function StyledTextarea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all resize-none"
    />
  );
}

// ─── composeNotes ─────────────────────────────────────────────────────────────

function composeNotes({
  certScope,
  siteCount,
  hasPrevCert,
  prevCertDetails,
  currentPractices,
  esgGoals,
  preferredMonth,
  additionalNotes,
  isRtl,
}: {
  certScope: string;
  siteCount: string;
  hasPrevCert: "yes" | "no" | "";
  prevCertDetails: string;
  currentPractices: string;
  esgGoals: string[];
  preferredMonth: string;
  additionalNotes: string;
  isRtl: boolean;
}): string {
  const parts: string[] = [];
  if (certScope)
    parts.push(
      `${isRtl ? "نطاق الاعتماد" : "Certification Scope"}: ${certScope}`
    );
  if (siteCount)
    parts.push(
      `${isRtl ? "عدد المواقع" : "Number of Sites"}: ${siteCount}`
    );
  if (hasPrevCert)
    parts.push(
      `${isRtl ? "شهادات سابقة" : "Previous Certifications"}: ${
        hasPrevCert === "yes"
          ? isRtl
            ? "نعم"
            : "Yes"
          : isRtl
            ? "لا"
            : "No"
      }${prevCertDetails ? ` — ${prevCertDetails}` : ""}`
    );
  if (currentPractices)
    parts.push(
      `${isRtl ? "الممارسات الحالية" : "Current Practices"}: ${currentPractices}`
    );
  if (esgGoals.length)
    parts.push(
      `${isRtl ? "الأهداف" : "Goals"}: ${esgGoals.join(", ")}`
    );
  if (preferredMonth)
    parts.push(
      `${isRtl ? "الشهر المفضل للتقييم" : "Preferred Assessment Month"}: ${preferredMonth}`
    );
  if (additionalNotes)
    parts.push(
      `${isRtl ? "ملاحظات" : "Notes"}: ${additionalNotes}`
    );
  return parts.join("\n");
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ApplyPage() {
  const t = useTranslations("apply");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const router = useRouter();
  const { toast } = useToast();
  const { setLayoutType } = useLayout();

  useEffect(() => {
    setLayoutType("website");
  }, [setLayoutType]);

  const { data: me, isLoading: meLoading } = useMe();
  const createApp = useCreateApplication();

  // Section 1
  const [siteName, setSiteName] = useState("");
  const [siteLocation, setSiteLocation] = useState("");
  const [siteCount, setSiteCount] = useState("");

  // Section 2
  const [certScope, setCertScope] = useState("");
  const [hasPrevCert, setHasPrevCert] = useState<"yes" | "no" | "">("");
  const [prevCertDetails, setPrevCertDetails] = useState("");

  // Section 3
  const [currentPractices, setCurrentPractices] = useState("");

  // Section 4
  const [esgGoals, setEsgGoals] = useState<string[]>([]);

  // Section 5
  const [preferredMonth, setPreferredMonth] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");

  const [error, setError] = useState("");

  const toggleGoal = (label: string) => {
    setEsgGoals((prev) =>
      prev.includes(label) ? prev.filter((g) => g !== label) : [...prev, label]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!siteName || !siteLocation || !certScope || !hasPrevCert) {
      setError(
        isRtl
          ? "يرجى تعبئة الحقول المطلوبة *"
          : "Please fill all required fields *"
      );
      return;
    }

    const notes = composeNotes({
      certScope,
      siteCount,
      hasPrevCert,
      prevCertDetails,
      currentPractices,
      esgGoals,
      preferredMonth,
      additionalNotes,
      isRtl,
    });

    try {
      const result = await createApp.mutateAsync({
        company_name:
          me?.company_name || me?.contact_person_name || me?.email || "",
        contact_name: me?.contact_person_name || me?.email || "",
        email: me?.email || "",
        phone: me?.phone || "",
        sector: me?.sector || "",
        site_name: siteName,
        site_location: siteLocation,
        notes,
      });

      toast({
        title: t("success"),
        description: `${result.application_number} — ${t("successDesc")}`,
      });

      router.push(`/${locale}/dashboard`);
    } catch {
      setError(
        isRtl
          ? "حدث خطأ أثناء الإرسال. حاول مرة أخرى."
          : "An error occurred. Please try again."
      );
    }
  };

  if (meLoading) {
    return (
      <DynamicLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </DynamicLayout>
    );
  }

  // Block if onboarding not completed (server-rendered guard is in proxy.ts; this is the UI gate)
  if (me && !me.onboarding_completed) {
    return (
      <DynamicLayout>
        <div
          className="min-h-screen flex items-center justify-center p-6 bg-muted/20"
          dir={isRtl ? "rtl" : "ltr"}
        >
          <div className="max-w-md w-full text-center space-y-6">
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto bg-secondary/15">
              <AlertCircle className="w-10 h-10 text-secondary" />
            </div>
            <div>
              <h2 className="text-2xl font-black mb-2 text-primary">
                {isRtl
                  ? "أكمل بياناتك أولاً"
                  : "Complete Your Profile First"}
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {t("profileIncomplete")}
              </p>
            </div>
            <Link href="/profile-setup">
              <Button className="w-full py-3.5 rounded-2xl text-primary-foreground font-bold text-sm bg-primary hover:bg-primary/90 flex items-center justify-center gap-2">
                {t("goToProfile")}
                {isRtl ? (
                  <ArrowLeft className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )}
              </Button>
            </Link>
            <Link href="/dashboard">
              <button className="w-full py-3 rounded-2xl text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors">
                {t("backToDashboard")}
              </button>
            </Link>
          </div>
        </div>
      </DynamicLayout>
    );
  }

  return (
    <DynamicLayout>
      <div
        className="min-h-screen py-10 px-4 bg-muted/20"
        dir={isRtl ? "rtl" : "ltr"}
      >
        <div className="max-w-3xl mx-auto">
          {/* Back link */}
          <Link href="/dashboard">
            <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
              {isRtl ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
              {t("backToDashboard")}
            </button>
          </Link>

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center bg-primary">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-primary">{t("title")}</h1>
                <p className="text-xs text-muted-foreground">{t("subtitle")}</p>
              </div>
            </div>
          </div>

          {/* Pre-filled profile summary */}
          <div className="mb-6 p-4 rounded-2xl border border-primary/20 bg-primary/5">
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-4 h-4 text-primary" />
              <span className="text-xs font-bold text-primary">
                {isRtl
                  ? "بيانات الملف الشخصي (محفوظة مسبقاً)"
                  : "Profile Data (Already Saved)"}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              {[
                {
                  label: isRtl ? "المنشأة" : "Organization",
                  val:
                    me?.company_name ||
                    me?.contact_person_name ||
                    "—",
                },
                { label: isRtl ? "القطاع" : "Sector", val: me?.sector || "—" },
                {
                  label: isRtl ? "الجوال" : "Phone",
                  val: me?.phone || "—",
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="bg-background rounded-xl px-3 py-2 border border-border"
                >
                  <p className="text-muted-foreground mb-0.5">{row.label}</p>
                  <p className="font-semibold truncate">{row.val}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Main form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Section 1: Site / Facility */}
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
              <SectionHeader
                icon={MapPin}
                title={t("sections.site.title")}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel required>
                    {t("sections.site.siteName")}
                  </FieldLabel>
                  <StyledInput
                    value={siteName}
                    onChange={setSiteName}
                    required
                    placeholder={
                      isRtl
                        ? "المقر الرئيسي / مصنع..."
                        : "Head Office / Factory..."
                    }
                  />
                </div>
                <div>
                  <FieldLabel required>
                    {t("sections.site.siteLocation")}
                  </FieldLabel>
                  <StyledInput
                    value={siteLocation}
                    onChange={setSiteLocation}
                    required
                    placeholder={
                      isRtl
                        ? "الرياض، المملكة العربية السعودية"
                        : "Riyadh, Saudi Arabia"
                    }
                  />
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel>{t("sections.site.siteCount")}</FieldLabel>
                  <StyledSelect
                    value={siteCount}
                    onChange={setSiteCount}
                    options={isRtl ? SITE_COUNTS_AR : SITE_COUNTS_EN}
                    placeholder={
                      isRtl ? "اختر عدد المواقع" : "Select number of sites"
                    }
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Certification Scope */}
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
              <SectionHeader
                icon={ClipboardList}
                title={t("sections.scope.title")}
              />
              <div className="space-y-4">
                <div>
                  <FieldLabel required>
                    {t("sections.scope.scopeStatement")}
                  </FieldLabel>
                  <StyledTextarea
                    value={certScope}
                    onChange={setCertScope}
                    rows={4}
                    placeholder={t("sections.scope.scopePlaceholder")}
                  />
                </div>

                <div>
                  <FieldLabel required>
                    {t("sections.scope.hasPrevCert")}
                  </FieldLabel>
                  <div className="flex gap-3 mt-2">
                    {(["yes", "no"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setHasPrevCert(v)}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all ${
                          hasPrevCert === v
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-background text-muted-foreground"
                        }`}
                      >
                        {v === "yes"
                          ? isRtl
                            ? "نعم"
                            : "Yes"
                          : isRtl
                            ? "لا"
                            : "No"}
                      </button>
                    ))}
                  </div>
                  {hasPrevCert === "yes" && (
                    <div className="mt-3">
                      <FieldLabel>
                        {t("sections.scope.prevCertDetails")}
                      </FieldLabel>
                      <StyledInput
                        value={prevCertDetails}
                        onChange={setPrevCertDetails}
                        placeholder={
                          isRtl
                            ? "الجهة المانحة / تاريخ الإصدار / النطاق"
                            : "Issuing body / Issue date / Scope"
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Section 3: Current Practices */}
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
              <SectionHeader
                icon={FileText}
                title={t("sections.practices.title")}
              />
              <div>
                <FieldLabel>{t("sections.practices.description")}</FieldLabel>
                <StyledTextarea
                  value={currentPractices}
                  onChange={setCurrentPractices}
                  rows={4}
                  placeholder={t("sections.practices.placeholder")}
                />
              </div>
            </div>

            {/* Section 4: ESG Goals */}
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
              <SectionHeader
                icon={Target}
                title={t("sections.goals.title")}
              />
              <p className="text-xs text-muted-foreground mb-4">
                {t("sections.goals.description")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ESG_GOALS.map((goal) => {
                  const label = isRtl ? goal.ar : goal.en;
                  const selected = esgGoals.includes(label);
                  return (
                    <button
                      key={goal.key}
                      type="button"
                      onClick={() => toggleGoal(label)}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 text-start text-xs font-medium transition-all ${
                        selected
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-foreground"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center flex-shrink-0 border-2 transition-all ${
                          selected
                            ? "border-primary bg-primary"
                            : "border-border bg-transparent"
                        }`}
                      >
                        {selected && (
                          <CheckCircle2 className="w-3 h-3 text-primary-foreground" />
                        )}
                      </div>
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 5: Preferred Timing */}
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
              <SectionHeader
                icon={Calendar}
                title={t("sections.timing.title")}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>{t("sections.timing.preferredMonth")}</FieldLabel>
                  <StyledSelect
                    value={preferredMonth}
                    onChange={setPreferredMonth}
                    options={isRtl ? MONTHS_AR : MONTHS_EN}
                    placeholder={isRtl ? "اختر الشهر (اختياري)" : "Select month (optional)"}
                  />
                </div>
                <div>
                  <FieldLabel>{t("sections.timing.notes")}</FieldLabel>
                  <StyledInput
                    value={additionalNotes}
                    onChange={setAdditionalNotes}
                    placeholder={t("sections.timing.notesPlaceholder")}
                  />
                </div>
              </div>
            </div>

            {/* Terms note */}
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-secondary/10 border border-secondary/30">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-secondary" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {isRtl
                  ? "بتقديم هذا الطلب، أقرّ بصحة المعلومات المدخلة وأوافق على إجراءات تقييم HPDC وفق سياسة الاعتماد المعتمدة."
                  : "By submitting this application, I confirm the accuracy of the provided information and agree to HPDC's assessment procedures in accordance with the approved certification policy."}
              </p>
            </div>

            {/* Error */}
            {error && (
              <div className="p-3 rounded-xl text-sm text-destructive bg-destructive/10 border border-destructive/20 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <Button
              type="submit"
              disabled={createApp.isPending}
              className="w-full py-4 rounded-2xl text-primary-foreground font-bold text-sm bg-primary hover:bg-primary/90 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {createApp.isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  {t("submitting")}
                </>
              ) : (
                <>
                  {t("submit")}
                  {isRtl ? (
                    <ArrowLeft className="w-4 h-4" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                </>
              )}
            </Button>
          </form>
        </div>
      </div>
    </DynamicLayout>
  );
}
