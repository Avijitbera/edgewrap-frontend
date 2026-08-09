import { Suspense } from "react";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify Email — EdgeWrap",
  description: "Verify your email address to access your EdgeWrap account.",
  alternates: {
    canonical: "/verify-email",
  },
};

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Loading...</div>}>
      <VerifyEmailForm />
    </Suspense>
  );
}
