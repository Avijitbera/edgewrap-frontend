"use client";

import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { apiFetch, setToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  CheckCircle2,
  Mail,
  Loader2,
  ArrowRight,
  RefreshCw,
  KeyRound,
} from "lucide-react";

function formatErrorMessage(msg: string): string {
  if (msg.includes("Key not found") || msg.includes("unauthorized") || msg.includes("provider configuration issue") || msg.includes("Brevo API key")) {
    return "Unable to send verification email due to an email provider configuration issue. Please check your Brevo API key.";
  }
  if (msg.includes("limit reached")) {
    return "Daily email quota reached (maximum 10 emails per day). Please try again tomorrow.";
  }
  if (msg.includes("1 minute")) {
    return "Please wait 1 minute before requesting another verification email.";
  }
  return msg;
}

export function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const queryEmail = searchParams.get("email") ?? "";
  const queryToken = searchParams.get("token") ?? "";

  const [email, setEmail] = useState(queryEmail);
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [tokenInput, setTokenInput] = useState(queryToken);
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [verifyingToken, setVerifyingToken] = useState(!!queryToken);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);

  const inputRef0 = useRef<HTMLInputElement>(null);
  const inputRef1 = useRef<HTMLInputElement>(null);
  const inputRef2 = useRef<HTMLInputElement>(null);
  const inputRef3 = useRef<HTMLInputElement>(null);
  const inputRef4 = useRef<HTMLInputElement>(null);
  const inputRef5 = useRef<HTMLInputElement>(null);

  const inputRefs = [inputRef0, inputRef1, inputRef2, inputRef3, inputRef4, inputRef5];

  // Auto-verify if token is in query params
  useEffect(() => {
    if (queryToken && !isVerified) {
      handleVerify(queryToken);
    }
  }, [queryToken]);

  // Resend cooldown countdown timer effect
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  async function handleVerify(codeOrToken: string) {
    if (!codeOrToken) return;
    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await apiFetch<{ message: string; token?: string; user?: any }>(
        `/auth/verify-email?token=${encodeURIComponent(codeOrToken)}`
      );
      if (res.token) {
        setToken(res.token);
      }
      setIsVerified(true);
      setSuccessMsg(res.message || "Email verified successfully! Redirecting to dashboard...");
      setTimeout(() => {
        router.push(res.token ? "/dashboard" : "/login?verified=true");
      }, 1500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Verification failed. The code may be invalid or expired.";
      setError(formatErrorMessage(msg));
    } finally {
      setLoading(false);
      setVerifyingToken(false);
    }
  }

  function handleDigitChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return;
    const newDigits = [...otpDigits];
    newDigits[index] = value.slice(-1);
    setOtpDigits(newDigits);

    if (value && index < 5) {
      inputRefs[index + 1].current?.focus();
    }

    const fullCode = newDigits.join("");
    if (fullCode.length === 6 && !newDigits.includes("")) {
      handleVerify(fullCode);
    }
  }

  function handleKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim().replace(/\D/g, "");
    if (pastedData.length >= 6) {
      const code6 = pastedData.slice(0, 6);
      const digits = code6.split("");
      setOtpDigits(digits);
      inputRefs[5].current?.focus();
      handleVerify(code6);
    }
  }

  async function handleResend(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!email) {
      setError("Please enter your email address to resend verification.");
      return;
    }
    if (resendCooldown > 0) return;

    setResending(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await apiFetch<{ message: string }>("/auth/resend-verification", {
        method: "POST",
        body: { email },
      });
      setSuccessMsg(res.message || "Verification code sent! Please check your inbox.");
      setResendCooldown(60); // Start 1-minute cooldown
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to resend verification email.";
      if (msg.includes("1 minute")) {
        setResendCooldown(60);
      }
      setError(formatErrorMessage(msg));
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background px-6 py-12">
      {/* Branding Logo */}
      <div className="mb-8 flex flex-col items-center gap-2">
        <Image src="/logo.png" alt="EdgeWrap" width={44} height={44} className="rounded-lg" priority />
        <span className="text-base font-semibold tracking-tight">EdgeWrap</span>
      </div>

      <div className="w-full max-w-[440px] rounded-xl border border-border bg-card p-8 shadow-sm">
        {/* Verification Success State */}
        {isVerified ? (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight">Email Verified!</h1>
              <p className="text-sm text-muted-foreground">
                Your email address has been successfully confirmed.
              </p>
            </div>
            <Button asChild className="w-full h-10 mt-2 gap-2">
              <Link href="/dashboard">
                Go to Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        ) : (
          /* Normal Verification / OTP / Resend State */
          <div className="space-y-6">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary mb-1">
                <Mail className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight">Verify your email</h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                We've sent a 6-digit verification code to{" "}
                <span className="font-medium text-foreground">{email || "your email address"}</span>.
                Code expires in <strong>1 hour</strong>.
              </p>
            </div>

            {/* Error banner */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/8 px-3.5 py-3 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Success banner */}
            {successMsg && !isVerified && (
              <div className="flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 text-sm text-emerald-500">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Token verification loading */}
            {verifyingToken && (
              <div className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                Verifying code...
              </div>
            )}

            {/* 6-Digit OTP Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const code = otpDigits.join("");
                if (code.length === 6) {
                  handleVerify(code);
                }
              }}
              className="space-y-4 pt-1"
            >
              <div className="flex flex-col items-center gap-2">
                <Label className="text-xs font-medium text-muted-foreground">
                  Enter 6-digit OTP code:
                </Label>
                <div className="flex gap-2 justify-center" onPaste={handlePaste}>
                  {otpDigits.map((digit, index) => (
                    <Input
                      key={index}
                      ref={inputRefs[index]}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="h-12 w-12 text-center text-lg font-bold tracking-widest focus:ring-2 focus:ring-primary"
                    />
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-10 gap-2 text-sm font-semibold"
                disabled={loading || otpDigits.join("").length !== 6}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
                  </>
                ) : (
                  <>
                    Verify OTP Code <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            {/* Alternate Verification via Link Token */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowTokenInput(!showTokenInput)}
                className="text-xs text-primary hover:underline font-medium inline-flex items-center gap-1"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {showTokenInput ? "Hide manual token field" : "Have a verification token link instead?"}
              </button>

              {showTokenInput && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleVerify(tokenInput);
                  }}
                  className="space-y-3 pt-3 text-left"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="token-input" className="text-xs font-medium text-muted-foreground">
                      Paste verification token:
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        id="token-input"
                        type="text"
                        placeholder="Enter token..."
                        value={tokenInput}
                        onChange={(e) => setTokenInput(e.target.value)}
                        className="h-9 text-sm"
                      />
                      <Button type="submit" size="sm" className="h-9 px-4 shrink-0" disabled={loading || !tokenInput}>
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify Token"}
                      </Button>
                    </div>
                  </div>
                </form>
              )}
            </div>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Didn't receive code?</span>
              </div>
            </div>

            {/* Resend Verification Section */}
            <form onSubmit={handleResend} className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="resend-email" className="text-xs font-medium">
                  Confirm email for resend:
                </Label>
                <Input
                  id="resend-email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-9 text-sm"
                  required
                />
              </div>

              <Button
                type="submit"
                variant="outline"
                className="w-full h-10 gap-2 text-sm"
                disabled={resending || !email || resendCooldown > 0}
              >
                {resending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                  </>
                ) : resendCooldown > 0 ? (
                  <>
                    <RefreshCw className="h-4 w-4" /> Resend in {resendCooldown}s
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" /> Resend Verification Code
                  </>
                )}
              </Button>
            </form>

            <div className="pt-2 text-center">
              <Link
                href="/login"
                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline transition-colors"
              >
                Back to Sign in
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
