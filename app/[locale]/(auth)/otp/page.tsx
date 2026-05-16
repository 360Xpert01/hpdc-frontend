"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import NextLink from "next/link";
import { toast } from "sonner";
import { axiosInstance } from "@/lib/axios/axios-instance";
import { OTPInput } from "@/components/ui/otp-input";
import { useCurrentLocale } from "@/hooks/use-current-locale";

/**
 * Standalone OTP verification page — reached via ?userId=N from the registration
 * flow when DEV_SKIP_EMAIL_VERIFY is false (production mode).
 * In dev mode (DEV_SKIP_EMAIL_VERIFY=true) the signup page redirects directly
 * to /dashboard and this page is never navigated to.
 */
export default function OtpPage() {
  const at = useTranslations("auth");
  const locale = useCurrentLocale();

  const [userId, setUserId] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpError, setOtpError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Read userId from query string (client-only)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUserId(params.get("userId"));
  }, []);

  // Countdown timer
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  async function handleVerify(code: string) {
    if (code.length !== 6 || !userId) return;
    setIsLoading(true);
    setOtpError(false);
    try {
      await axiosInstance.post("/auth/verifyOtp", { userId: Number(userId), code });
      toast.success(at("otp.submit"));
      window.location.href = `/${locale}/login`;
    } catch {
      setOtpError(true);
      toast.error(at("validation.codeInvalid"));
    } finally {
      setIsLoading(false);
    }
  }

  async function handleResend() {
    if (countdown > 0 || !userId) return;
    setIsResending(true);
    setCountdown(60);
    try {
      await axiosInstance.post("/auth/resendOtp", { userId: Number(userId) });
      toast.success(at("otp.resend"));
      setOtpCode("");
      setOtpError(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Resend failed");
      setCountdown(0);
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold">{at("otp.title")}</h1>
        <p className="text-sm text-muted-foreground">{at("otp.expiredHint")}</p>
      </div>

      <div className="space-y-4">
        <label className="block text-sm font-medium text-center">{at("otp.code")}</label>
        <OTPInput
          length={6}
          value={otpCode}
          onChange={(v) => { setOtpCode(v); setOtpError(false); }}
          onComplete={handleVerify}
          disabled={isLoading}
          error={otpError}
          className="my-4"
        />
        {otpError && (
          <p className="text-sm text-destructive text-center">{at("validation.codeInvalid")}</p>
        )}

        <button
          type="button"
          onClick={() => handleVerify(otpCode)}
          disabled={isLoading || otpCode.length !== 6}
          className="w-full h-10 px-4 py-2 rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
              {at("otp.submit")}
            </span>
          ) : (
            at("otp.submit")
          )}
        </button>
      </div>

      <div className="text-center space-y-2">
        <p className="text-sm text-muted-foreground">
          <button
            type="button"
            onClick={handleResend}
            disabled={countdown > 0 || isResending}
            className="underline text-primary hover:text-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {countdown > 0 ? `${at("otp.resend")} (${countdown}s)` : at("otp.resend")}
          </button>
        </p>
        <p className="text-sm text-muted-foreground">
          <NextLink
            href={`/${locale}/login`}
            className="underline hover:text-primary transition-colors"
          >
            {at("forgot.backToSignIn")}
          </NextLink>
        </p>
      </div>
    </div>
  );
}
