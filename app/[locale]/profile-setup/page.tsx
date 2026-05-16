"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useAuth } from "@/hooks/use-auth";
import { useMe } from "@/hooks/queries/use-me";
import { axiosInstance } from "@/lib/axios/axios-instance";
import {
  Building2,
  UserIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Leaf,
} from "lucide-react";
import { Button } from "@/components/ui/button/button";
import { useToast } from "@/hooks/use-toast";

// ─── Select / option data ────────────────────────────────────────────────────

const SECTORS_EN = [
  "Oil & Gas",
  "Renewable Energy",
  "Manufacturing",
  "Healthcare",
  "Finance & Banking",
  "Technology",
  "Agriculture & Food",
  "Construction",
  "Transport & Logistics",
  "Consulting & Research",
  "Education",
  "Government Services",
  "Other",
];

const SECTORS_AR = [
  "النفط والغاز",
  "الطاقة المتجددة",
  "التصنيع",
  "الرعاية الصحية",
  "المالية والبنوك",
  "التقنية",
  "الزراعة والغذاء",
  "البناء والتشييد",
  "النقل والخدمات اللوجستية",
  "الاستشارات والبحث",
  "التعليم",
  "الخدمات الحكومية",
  "قطاع آخر",
];

const EMP_RANGES = [
  { en: "Less than 10", ar: "أقل من 10" },
  { en: "10 – 50", ar: "10 – 50" },
  { en: "51 – 200", ar: "51 – 200" },
  { en: "201 – 500", ar: "201 – 500" },
  { en: "501 – 1000", ar: "501 – 1000" },
  { en: "More than 1,000", ar: "أكثر من 1000" },
];

const COUNTRIES = [
  { en: "Saudi Arabia", ar: "المملكة العربية السعودية" },
  { en: "UAE", ar: "الإمارات" },
  { en: "Kuwait", ar: "الكويت" },
  { en: "Qatar", ar: "قطر" },
  { en: "Bahrain", ar: "البحرين" },
  { en: "Oman", ar: "عُمان" },
  { en: "Egypt", ar: "مصر" },
  { en: "Jordan", ar: "الأردن" },
  { en: "Other", ar: "أخرى" },
];

// ─── Field component ─────────────────────────────────────────────────────────

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-muted-foreground block">
        {label}
        {required && <span className="text-destructive ms-0.5">*</span>}
      </label>
      {children}
    </div>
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
      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary bg-background transition-all"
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
  options: { en: string; ar: string }[];
  placeholder: string;
  locale?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary bg-background transition-all appearance-none"
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.en} value={o.en}>
          {o.en}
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
      className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary bg-background transition-all resize-none"
    />
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function ProfileSetupPage() {
  const t = useTranslations("auth.profileSetup");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const router = useRouter();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: me, isLoading: meLoading } = useMe();
  const initialized = useRef(false);

  // Company fields
  const [companyName, setCompanyName] = useState("");
  const [crNumber, setCrNumber] = useState("");
  const [sector, setSector] = useState("");
  const [employees, setEmployees] = useState("");
  const [country, setCountry] = useState("");
  const [website, setWebsite] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");

  // Individual fields
  const [jobTitle, setJobTitle] = useState("");
  const [reasonForEsg, setReasonForEsg] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const isCompany =
    user?.account_type === "company" || me?.account_type === "company";

  // Pre-fill from API
  useEffect(() => {
    if (!initialized.current && me) {
      initialized.current = true;
      setCompanyName(me.company_name ?? "");
      setPhone(me.phone ?? "");
      setSector(me.sector ?? "");
      setCountry(me.country ?? "");
      setWebsite(me.website ?? "");
      setContactName(me.contact_person_name ?? "");
      setCrNumber(me.company_registration_number ?? "");
      setEmployees(me.number_of_employees ?? "");
      setJobTitle(me.job_title ?? "");
      setReasonForEsg(me.reason_for_esg ?? "");
    }
  }, [me]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload: Record<string, string> = {};

    if (isCompany) {
      if (companyName) payload.companyName = companyName;
      if (crNumber) payload.companyRegistrationNumber = crNumber;
      if (sector) payload.sector = sector;
      if (employees) payload.numberOfEmployees = employees;
      if (website) payload.website = website;
    } else {
      if (jobTitle) payload.jobTitle = jobTitle;
      if (reasonForEsg) payload.reasonForEsg = reasonForEsg;
    }

    if (contactName) payload.contactPersonName = contactName;
    if (phone) payload.phone = phone;
    if (country) payload.country = country;

    try {
      await axiosInstance.patch("/v1/users/me/onboarding", payload);
      await queryClient.invalidateQueries({ queryKey: ["users", "me"] });
      toast({ title: t("success") });
      router.push(`/${locale}/dashboard`);
    } catch {
      toast({ title: t("error"), variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  if (meLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/20">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/20" dir={isRtl ? "rtl" : "ltr"}>
      {/* Top bar */}
      <div className="px-6 py-3 flex items-center gap-3 bg-primary">
        <a href={`/${locale}`}>
          <Image
            src="/hpdc-logo-transparent.png"
            alt="HPDC"
            width={36}
            height={36}
            className="h-9 w-auto brightness-0 invert"
          />
        </a>
        <div className="flex items-center gap-1.5">
          <Leaf className="w-3.5 h-3.5 text-secondary" />
          <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-secondary/20 text-secondary">
            ESG Platform
          </span>
        </div>
        <div className="flex-1" />
        <span className="text-xs px-3 py-1 rounded-full font-bold border border-secondary/60 text-secondary bg-secondary/15">
          {isCompany
            ? isRtl
              ? "منشأة / شركة"
              : "Company"
            : isRtl
              ? "فرد"
              : "Individual"}
        </span>
        <a
          href={`/${locale}/dashboard`}
          className="text-xs text-white/60 hover:text-white transition-colors"
        >
          {t("skip")}
        </a>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Page header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-4 bg-primary/10 text-primary">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isRtl ? "خطوة 1 من 1" : "Step 1 of 1"}
          </div>
          <h1 className="text-2xl font-black mb-2 text-primary">{t("title")}</h1>
          <p className="text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Company-specific section */}
          {isCompany && (
            <div className="bg-card rounded-2xl border border-border shadow-sm p-6 space-y-5 mb-5">
              <div className="flex items-center gap-2 mb-2 pb-3 border-b border-border">
                <Building2 className="w-4 h-4 text-primary" />
                <span className="text-sm font-bold text-primary">
                  {t("companySection")}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Field label={t("companyName")} required>
                    <StyledInput
                      value={companyName}
                      onChange={setCompanyName}
                      required
                      placeholder={
                        isRtl
                          ? "شركة تطوير المنتجات المستدامة"
                          : "Sustainable Products Company Ltd."
                      }
                    />
                  </Field>
                </div>

                <Field label={t("crNumber")} required>
                  <StyledInput
                    value={crNumber}
                    onChange={setCrNumber}
                    required
                    placeholder="1010xxxxxxx"
                  />
                </Field>

                <Field label={t("sector")} required>
                  <StyledSelect
                    value={sector}
                    onChange={setSector}
                    options={SECTORS_EN.map((en, i) => ({
                      en,
                      ar: SECTORS_AR[i],
                    }))}
                    placeholder={isRtl ? "اختر القطاع" : "Select sector"}
                  />
                </Field>

                <Field label={t("employees")} required>
                  <StyledSelect
                    value={employees}
                    onChange={setEmployees}
                    options={EMP_RANGES}
                    placeholder={isRtl ? "اختر النطاق" : "Select range"}
                  />
                </Field>

                <Field label={t("country")} required>
                  <StyledSelect
                    value={country}
                    onChange={setCountry}
                    options={COUNTRIES}
                    placeholder={isRtl ? "اختر الدولة" : "Select country"}
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label={t("website")}>
                    <StyledInput
                      value={website}
                      onChange={setWebsite}
                      type="url"
                      placeholder="https://www.company.com"
                    />
                  </Field>
                </div>
              </div>
            </div>
          )}

          {/* Contact / Personal section (both types) */}
          <div className="bg-card rounded-2xl border border-border shadow-sm p-6 space-y-5 mb-5">
            <div className="flex items-center gap-2 mb-2 pb-3 border-b border-border">
              <UserIcon className="w-4 h-4 text-primary" />
              <span className="text-sm font-bold text-primary">
                {t("contactSection")}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {!isCompany && (
                <Field label={t("jobTitle")}>
                  <StyledInput
                    value={jobTitle}
                    onChange={setJobTitle}
                    placeholder={isRtl ? "المسمى الوظيفي" : "Your job title"}
                  />
                </Field>
              )}

              <Field label={t("contactName")} required>
                <StyledInput
                  value={contactName}
                  onChange={setContactName}
                  required
                  placeholder={isRtl ? "الاسم الكامل" : "Full name"}
                />
              </Field>

              <Field label={t("phone")} required>
                <StyledInput
                  value={phone}
                  onChange={setPhone}
                  type="tel"
                  required
                  placeholder="+966 5X XXX XXXX"
                />
              </Field>

              {!isCompany && (
                <>
                  <Field label={t("country")} required>
                    <StyledSelect
                      value={country}
                      onChange={setCountry}
                      options={COUNTRIES}
                      placeholder={isRtl ? "اختر الدولة" : "Select country"}
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <Field label={t("reasonForEsg")}>
                      <StyledTextarea
                        value={reasonForEsg}
                        onChange={setReasonForEsg}
                        placeholder={
                          isRtl
                            ? "اذكر أسباب اهتمامك بالاعتماد ESG..."
                            : "Describe your interest in ESG certification..."
                        }
                        rows={3}
                      />
                    </Field>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3.5 rounded-2xl text-primary-foreground font-bold text-sm bg-primary hover:bg-primary/90"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                  {t("submitting")}
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  {t("submit")}
                  {isRtl ? (
                    <ChevronLeft className="w-4 h-4" />
                  ) : (
                    <ChevronRight className="w-4 h-4" />
                  )}
                </span>
              )}
            </Button>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-4">
            {isRtl
              ? "يمكنك تعديل هذه البيانات لاحقاً من صفحة الملف الشخصي"
              : "You can update this information later from your profile settings"}
          </p>
        </form>
      </div>
    </div>
  );
}
