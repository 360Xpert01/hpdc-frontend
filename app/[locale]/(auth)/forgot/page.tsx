"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import NextLink from "next/link";
import { toast } from "sonner";
import { z } from "zod";
import { BaseForm } from "@/components/form/base-form";
import type { FormField } from "@/components/form/types/form";
import { axiosInstance } from "@/lib/axios/axios-instance";
import { useCurrentLocale } from "@/hooks/use-current-locale";

type ForgotValues = { email: string };

export default function ForgotPage() {
  const at = useTranslations("auth");
  const locale = useCurrentLocale();
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [migrationBanner, setMigrationBanner] = useState(false);
  const [prefillEmail, setPrefillEmail] = useState("");

  // On mount: check sessionStorage for migration signals set by the axios
  // interceptor when the BE returns 403 PASSWORD_RESET_REQUIRED.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const hasBanner = sessionStorage.getItem("hpdc_migration_banner");
    const storedEmail = sessionStorage.getItem("hpdc_migrated_email");

    if (hasBanner) {
      setMigrationBanner(true);
      sessionStorage.removeItem("hpdc_migration_banner");
    }

    if (storedEmail) {
      setPrefillEmail(storedEmail);
      sessionStorage.removeItem("hpdc_migrated_email");
    }
  }, []);

  const schema = useMemo(
    () =>
      z.object({
        email: z
          .string()
          .min(1, at("validation.emailRequired"))
          .email(at("validation.emailInvalid")),
      }),
    [at]
  );

  const fields: FormField[] = [
    {
      id: "email",
      name: "email",
      label: at("forgot.email"),
      type: "email",
      placeholder: at("forgot.email"),
      required: true,
    },
  ];

  async function onSubmit(values: ForgotValues) {
    setIsLoading(true);
    try {
      await axiosInstance.post("/auth/forgot-password", { email: values.email });
    } catch {
      // Always show success — no email enumeration
    } finally {
      setIsLoading(false);
      setSubmitted(true);
      toast.success(at("forgot.success"));
    }
  }

  if (submitted) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold">{at("forgot.title")}</h1>
          <p className="text-sm text-muted-foreground">{at("forgot.success")}</p>
        </div>
        <NextLink
          href={`/${locale}/login`}
          className="block text-sm text-center underline hover:text-primary transition-colors"
        >
          {at("forgot.backToSignIn")}
        </NextLink>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Migration banner — shown when the BE redirected here because the
          user's account was migrated from the old system and has no password */}
      {migrationBanner && (
        <div className="rounded-md border border-primary/30 bg-primary/5 px-4 py-3 space-y-1">
          <p className="text-sm font-semibold text-primary">
            {at("forgot.migrationBannerTitle")}
          </p>
          <p className="text-sm text-foreground">{at("forgot.migrationBanner")}</p>
        </div>
      )}

      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{at("forgot.title")}</h1>
        <p className="text-sm text-muted-foreground">{at("forgot.subtitle")}</p>
      </div>

      <BaseForm
        fields={fields}
        onSubmit={onSubmit}
        defaultValues={{ email: prefillEmail }}
        validationSchema={schema}
        submitText={at("forgot.submit")}
        renderSubmitButton={({ isSubmitting }) => (
          <button
            type="submit"
            disabled={isLoading || isSubmitting}
            className="w-full h-10 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {isLoading || isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                {at("forgot.submit")}
              </span>
            ) : (
              at("forgot.submit")
            )}
          </button>
        )}
      />

      <div className="text-center">
        <NextLink
          href={`/${locale}/login`}
          className="text-sm text-muted-foreground underline hover:text-primary transition-colors"
        >
          {at("forgot.backToSignIn")}
        </NextLink>
      </div>
    </div>
  );
}
