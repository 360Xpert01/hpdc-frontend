"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import NextLink from "next/link";
import { toast } from "sonner";
import { z } from "zod";
import { BaseForm } from "@/components/form/base-form";
import type { FormField } from "@/components/form/types/form";
import { useAppDispatch } from "@/redux/store";
import { registerUser } from "@/redux/slices/login-slice";
import { axiosInstance } from "@/lib/axios/axios-instance";
import { useCurrentLocale } from "@/hooks/use-current-locale";
import { OTPInput } from "@/components/ui/otp-input";

type AccountType = "company" | "individual";

type Step1Data = {
  accountType: AccountType;
  companyName: string;
  crNumber: string;
  sector: string;
  country: string;
  contactName: string;
  phone: string;
};

type Step2Data = {
  email: string;
  password: string;
  confirmPassword: string;
};

const SECTORS = [
  "Energy",
  "Manufacturing",
  "Financial Services",
  "Healthcare",
  "Real Estate",
  "Technology",
  "Agriculture",
  "Transportation",
  "Retail",
  "Other",
];

const SECTORS_AR = [
  "الطاقة",
  "التصنيع",
  "الخدمات المالية",
  "الرعاية الصحية",
  "العقارات",
  "التكنولوجيا",
  "الزراعة",
  "النقل",
  "التجزئة",
  "أخرى",
];

const isDevMode =
  typeof process !== "undefined" &&
  (process.env.NEXT_PUBLIC_API_BASE_URL || "").includes("localhost");

function buildStep1CompanyFields(at: (k: string) => string): FormField[] {
  return [
    {
      id: "companyName",
      name: "companyName",
      label: at("signUp.step1.companyName"),
      type: "text",
      placeholder: at("signUp.step1.companyName"),
      required: true,
    },
    {
      id: "crNumber",
      name: "crNumber",
      label: at("signUp.step1.crNumber"),
      type: "text",
      placeholder: at("signUp.step1.crNumber"),
      required: true,
    },
    {
      id: "sector",
      name: "sector",
      label: at("signUp.step1.sector"),
      type: "select",
      placeholder: at("signUp.step1.sector"),
      required: true,
      options: SECTORS.map((s) => ({ label: s, value: s })),
    },
    {
      id: "country",
      name: "country",
      label: at("signUp.step1.country"),
      type: "text",
      placeholder: at("signUp.step1.country"),
      required: true,
    },
    {
      id: "contactName",
      name: "contactName",
      label: at("signUp.step1.contactName"),
      type: "text",
      placeholder: at("signUp.step1.contactName"),
      required: true,
    },
    {
      id: "phone",
      name: "phone",
      label: at("signUp.step1.phone"),
      type: "text",
      placeholder: at("signUp.step1.phone"),
      required: true,
    },
  ];
}

function buildStep1IndividualFields(at: (k: string) => string): FormField[] {
  return [
    {
      id: "contactName",
      name: "contactName",
      label: at("signUp.step1.contactName"),
      type: "text",
      placeholder: at("signUp.step1.contactName"),
      required: true,
    },
    {
      id: "country",
      name: "country",
      label: at("signUp.step1.country"),
      type: "text",
      placeholder: at("signUp.step1.country"),
      required: false,
    },
    {
      id: "phone",
      name: "phone",
      label: at("signUp.step1.phone"),
      type: "text",
      placeholder: at("signUp.step1.phone"),
      required: false,
    },
  ];
}

function buildStep2Fields(at: (k: string) => string): FormField[] {
  return [
    {
      id: "email",
      name: "email",
      label: at("signUp.step2.email"),
      type: "email",
      placeholder: at("signUp.step2.email"),
      required: true,
    },
    {
      id: "password",
      name: "password",
      label: at("signUp.step2.password"),
      type: "password",
      placeholder: at("signUp.step2.password"),
      required: true,
    },
    {
      id: "confirmPassword",
      name: "confirmPassword",
      label: at("signUp.step2.confirm"),
      type: "password",
      placeholder: at("signUp.step2.confirm"),
      required: true,
    },
  ];
}

export default function SignupPage() {
  const at = useTranslations("auth");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const locale = useCurrentLocale();

  const [step, setStep] = useState<0 | 1 | 2 | 3>(0); // 0=acct type, 1=profile, 2=creds, 3=otp
  const [accountType, setAccountType] = useState<AccountType>("company");
  const [step1Data, setStep1Data] = useState<Partial<Step1Data>>({});
  const [step2Data, setStep2Data] = useState<Partial<Step2Data>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState(false);
  const [registeredUserId, setRegisteredUserId] = useState<number | null>(null);
  const [registeredEmail, setRegisteredEmail] = useState("");
  const [otpLoading, setOtpLoading] = useState(false);

  const companyStep1Schema = useMemo(
    () =>
      z.object({
        companyName: z.string().min(1, at("validation.companyNameRequired")),
        crNumber: z.string().min(1, at("validation.crNumberRequired")),
        sector: z.string().min(1),
        country: z.string().min(1),
        contactName: z.string().min(1, at("validation.contactNameRequired")),
        phone: z.string().min(1, at("validation.phoneRequired")),
      }),
    [at]
  );

  const individualStep1Schema = useMemo(
    () =>
      z.object({
        contactName: z.string().min(1, at("validation.contactNameRequired")),
        country: z.string().optional(),
        phone: z.string().optional(),
      }),
    [at]
  );

  const step2Schema = useMemo(
    () =>
      z
        .object({
          email: z.string().min(1, at("validation.emailRequired")).email(at("validation.emailInvalid")),
          password: z.string().min(8, at("validation.passwordMin")),
          confirmPassword: z.string().min(1, at("validation.passwordRequired")),
        })
        .refine((d) => d.password === d.confirmPassword, {
          message: at("validation.passwordMismatch"),
          path: ["confirmPassword"],
        }),
    [at]
  );

  const step1CompanyFields = useMemo(() => buildStep1CompanyFields(at), [at]);
  const step1IndividualFields = useMemo(() => buildStep1IndividualFields(at), [at]);
  const step2Fields = useMemo(() => buildStep2Fields(at), [at]);

  function handleStep1Submit(values: Record<string, string>) {
    setStep1Data(values as Partial<Step1Data>);
    setStep(2);
  }

  async function handleStep2Submit(values: Step2Data) {
    setStep2Data(values);
    setIsLoading(true);
    try {
      const result = await dispatch(
        registerUser({
          email: values.email,
          password: values.password,
          accountType,
          companyName: accountType === "company" ? step1Data.companyName : undefined,
          crNumber: accountType === "company" ? step1Data.crNumber : undefined,
          sector: accountType === "company" ? step1Data.sector : undefined,
          contactName: step1Data.contactName,
          phone: step1Data.phone,
          country: step1Data.country,
        })
      ).unwrap();

      setRegisteredEmail(values.email);
      setRegisteredUserId((result as any).user?.id ?? null);

      if (isDevMode) {
        // DEV_SKIP_EMAIL_VERIFY is on — register returned a session; redirect directly
        toast.success(at("signUp.submit"));
        router.push("/dashboard");
      } else {
        setStep(3);
      }
    } catch (err: any) {
      if (err === "email_exists") {
        toast.error(at("signUp.step2.email") + " — already registered");
      } else {
        toast.error(err || "Registration failed");
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleOtpVerify() {
    if (otpCode.length !== 6 || !registeredUserId) return;
    setOtpLoading(true);
    setOtpError(false);
    try {
      await axiosInstance.post("/auth/verifyOtp", {
        userId: registeredUserId,
        code: otpCode,
      });
      toast.success(at("otp.submit"));
      router.push("/dashboard");
    } catch {
      setOtpError(true);
      toast.error(at("validation.codeInvalid"));
    } finally {
      setOtpLoading(false);
    }
  }

  // Step 0 — account type selector
  if (step === 0) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{at("signUp.title")}</h1>
          <p className="text-sm text-muted-foreground">{at("signUp.step1.accountType")}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {(["company", "individual"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => {
                setAccountType(type);
                setStep(1);
              }}
              className={`flex flex-col items-center justify-center gap-2 p-5 rounded-lg border-2 transition-colors font-medium text-sm
                ${accountType === type
                  ? "border-primary bg-primary/5 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                }`}
            >
              <span className="text-2xl">{type === "company" ? "🏢" : "👤"}</span>
              <span>
                {type === "company" ? at("signUp.step1.accountTypeCompany") : at("signUp.step1.accountTypeIndividual")}
              </span>
            </button>
          ))}
        </div>

        <p className="text-sm text-center text-muted-foreground">
          <NextLink
            href={`/${locale}/login`}
            className="underline hover:text-primary transition-colors font-medium"
          >
            {at("signUp.signInLink")}
          </NextLink>
        </p>
      </div>
    );
  }

  // Step 1 — profile info
  if (step === 1) {
    const fields = accountType === "company" ? step1CompanyFields : step1IndividualFields;
    const schema = accountType === "company" ? companyStep1Schema : individualStep1Schema;
    const defaultValues =
      accountType === "company"
        ? { companyName: "", crNumber: "", sector: "", country: "", contactName: "", phone: "" }
        : { contactName: "", country: "", phone: "" };

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep(0)}
            className="text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            &larr; {at("signUp.back")}
          </button>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground">1 / 3</span>
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-bold">{at("signUp.step1.title")}</h1>
        </div>

        <BaseForm
          fields={fields}
          onSubmit={handleStep1Submit as any}
          defaultValues={defaultValues as any}
          validationSchema={schema as any}
          submitText={at("signUp.next")}
          renderSubmitButton={({ isSubmitting }) => (
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {at("signUp.next")}
            </button>
          )}
        />
      </div>
    );
  }

  // Step 2 — credentials
  if (step === 2) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="text-muted-foreground hover:text-foreground transition-colors text-sm"
          >
            &larr; {at("signUp.back")}
          </button>
          <div className="flex-1" />
          <span className="text-xs text-muted-foreground">2 / 3</span>
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-bold">{at("signUp.step2.title")}</h1>
        </div>

        <BaseForm
          fields={step2Fields}
          onSubmit={handleStep2Submit as any}
          defaultValues={{ email: "", password: "", confirmPassword: "" }}
          validationSchema={step2Schema}
          submitText={at("signUp.submit")}
          renderSubmitButton={({ isSubmitting }) => (
            <button
              type="submit"
              disabled={isLoading || isSubmitting}
              className="w-full h-10 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {isLoading || isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                  {at("signUp.submit")}
                </span>
              ) : (
                at("signUp.submit")
              )}
            </button>
          )}
        />
      </div>
    );
  }

  // Step 3 — OTP verification (production mode only)
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-bold">{at("signUp.step3.title")}</h1>
        <p className="text-sm text-muted-foreground">
          {at("signUp.step3.message").replace("{email}", registeredEmail)}
        </p>
      </div>

      <div className="space-y-4">
        <label className="text-sm font-medium block">{at("signUp.step3.code")}</label>
        <OTPInput
          length={6}
          value={otpCode}
          onChange={(v) => { setOtpCode(v); setOtpError(false); }}
          onComplete={handleOtpVerify}
          disabled={otpLoading}
          error={otpError}
        />
        {otpError && (
          <p className="text-sm text-destructive">{at("validation.codeInvalid")}</p>
        )}

        <button
          type="button"
          onClick={handleOtpVerify}
          disabled={otpLoading || otpCode.length !== 6}
          className="w-full h-10 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {otpLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
              {at("otp.submit")}
            </span>
          ) : (
            at("otp.submit")
          )}
        </button>
      </div>
    </div>
  );
}
