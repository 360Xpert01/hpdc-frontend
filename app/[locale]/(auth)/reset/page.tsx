"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import NextLink from "next/link";
import { toast } from "sonner";
import { z } from "zod";
import { BaseForm } from "@/components/form/base-form";
import type { FormField } from "@/components/form/types/form";
import { axiosInstance } from "@/lib/axios/axios-instance";
import { useCurrentLocale } from "@/hooks/use-current-locale";

type ResetValues = { token: string; password: string; confirmPassword: string };

export default function ResetPage() {
  const at = useTranslations("auth");
  const router = useRouter();
  const locale = useCurrentLocale();
  const [isLoading, setIsLoading] = useState(false);

  const schema = useMemo(
    () =>
      z
        .object({
          token: z.string().min(1, "Reset code is required"),
          password: z.string().min(8, at("validation.passwordMin")),
          confirmPassword: z.string().min(1, at("validation.passwordRequired")),
        })
        .refine((d) => d.password === d.confirmPassword, {
          message: at("validation.passwordMismatch"),
          path: ["confirmPassword"],
        }),
    [at]
  );

  const fields: FormField[] = [
    {
      id: "token",
      name: "token",
      label: at("reset.token"),
      type: "text",
      placeholder: at("reset.token"),
      required: true,
    },
    {
      id: "password",
      name: "password",
      label: at("reset.password"),
      type: "password",
      placeholder: at("reset.password"),
      required: true,
    },
    {
      id: "confirmPassword",
      name: "confirmPassword",
      label: at("reset.confirm"),
      type: "password",
      placeholder: at("reset.confirm"),
      required: true,
    },
  ];

  async function onSubmit(values: ResetValues) {
    setIsLoading(true);
    try {
      await axiosInstance.post("/auth/reset-password", {
        token: values.token,
        newPassword: values.password,
      });
      toast.success(at("reset.success"));
      router.push(`/${locale}/login`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Password reset failed");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{at("reset.title")}</h1>
      </div>

      <BaseForm
        fields={fields}
        onSubmit={onSubmit}
        defaultValues={{ token: "", password: "", confirmPassword: "" }}
        validationSchema={schema}
        submitText={at("reset.submit")}
        renderSubmitButton={({ isSubmitting }) => (
          <button
            type="submit"
            disabled={isLoading || isSubmitting}
            className="w-full h-10 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
          >
            {isLoading || isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                {at("reset.submit")}
              </span>
            ) : (
              at("reset.submit")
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
