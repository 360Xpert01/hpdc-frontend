"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import NextLink from "next/link";
import { toast } from "sonner";
import { z } from "zod";
import { BaseForm } from "@/components/form/base-form";
import type { FormField } from "@/components/form/types/form";
import { useAppDispatch } from "@/redux/store";
import { loginUser } from "@/redux/slices/login-slice";
import { useCurrentLocale } from "@/hooks/use-current-locale";

function createHpdcLoginSchema(t: (k: string) => string) {
  return z.object({
    email: z
      .string()
      .min(1, t("validation.emailRequired"))
      .email(t("validation.emailInvalid")),
    password: z.string().min(1, t("validation.passwordRequired")),
  });
}

type LoginValues = { email: string; password: string };

export default function LoginPage() {
  const at = useTranslations("auth");
  const router = useRouter();
  const dispatch = useAppDispatch();
  const locale = useCurrentLocale();
  const [isLoading, setIsLoading] = useState(false);

  const schema = useMemo(() => createHpdcLoginSchema(at), [at]);

  const fields: FormField[] = [
    {
      id: "email",
      name: "email",
      label: at("signIn.email"),
      type: "email",
      placeholder: at("signIn.email"),
      required: true,
    },
    {
      id: "password",
      name: "password",
      label: at("signIn.password"),
      type: "password",
      placeholder: at("signIn.password"),
      required: true,
    },
  ];

  async function onSubmit(values: LoginValues) {
    setIsLoading(true);
    try {
      await dispatch(loginUser({ email: values.email, password: values.password })).unwrap();
      router.push("/dashboard");
    } catch (err: any) {
      if (err === "locked") {
        toast.error(at("signIn.errors.locked"));
      } else {
        toast.error(at("signIn.errors.invalidCredentials"));
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{at("signIn.title")}</h1>
        <p className="text-sm text-muted-foreground">{at("signIn.subtitle")}</p>
      </div>

      <BaseForm
        fields={fields}
        onSubmit={onSubmit}
        defaultValues={{ email: "", password: "" }}
        validationSchema={schema}
        submitText={at("signIn.submit")}
        renderSubmitButton={({ isSubmitting }) => (
          <button
            type="submit"
            disabled={isLoading || isSubmitting}
            className="w-full h-10 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading || isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                {at("signIn.submit")}
              </span>
            ) : (
              at("signIn.submit")
            )}
          </button>
        )}
      />

      <div className="flex items-center justify-between text-sm">
        <NextLink
          href={`/${locale}/forgot`}
          className="text-muted-foreground underline hover:text-primary transition-colors"
        >
          {at("signIn.forgotLink")}
        </NextLink>
      </div>

      <p className="text-sm text-center text-muted-foreground">
        <NextLink
          href={`/${locale}/signup`}
          className="underline hover:text-primary transition-colors font-medium"
        >
          {at("signIn.signUpLink")}
        </NextLink>
      </p>
    </div>
  );
}
