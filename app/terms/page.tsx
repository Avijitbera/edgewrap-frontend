import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Read the Terms and Conditions for EdgeWrap. Review terms regarding account setup, API limits, billing, service availability, and usage agreements.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsAndConditionsPage() {
  return (
    <div className="min-h-screen flex flex-col text-neutral-300" style={{ background: "oklch(0.09 0 0)" }}>
      {/* Ambient glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute rounded-full blur-[120px] opacity-15"
          style={{ width: 500, height: 500, top: -100, left: "10%", background: "radial-gradient(circle, oklch(0.65 0.22 30) 0%, transparent 70%)" }} />
        <div className="absolute rounded-full blur-[100px] opacity-10"
          style={{ width: 500, height: 500, bottom: -100, right: "10%", background: "radial-gradient(circle, oklch(0.57 0.22 264) 0%, transparent 70%)" }} />
      </div>

      {/* ── Navbar ── */}
      <header className="relative z-10 border-b border-white/8 backdrop-blur-md sticky top-0" style={{ background: "oklch(0.09 0 0 / 80%)" }}>
        <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="transition-transform duration-300 group-hover:scale-110 shrink-0">
              <Image
                src="/logo.png"
                alt="EdgeWrap logo"
                width={28}
                height={28}
                className="rounded object-contain"
                priority
              />
            </div>
            <span className="text-sm font-semibold text-white tracking-tight">EdgeWrap</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-1.5 rounded-lg border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-all">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </Link>
          </div>
        </nav>
      </header>

      {/* ── Main Content ── */}
      <main className="flex-1 relative z-10 mx-auto max-w-3xl px-6 py-16 md:py-24">
        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Terms and Conditions</h1>
        <p className="text-xs text-neutral-500 mb-10">Last updated: July 5, 2026</p>

        <section className="space-y-8">
          <div>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Welcome to EdgeWrap. By registering an account, configuring origin routing, or proxying API calls through our global edge gateway, you agree to comply with and be bound by these Terms and Conditions. Please review them carefully.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">1. Services and Account Setup</h2>
            <p className="text-sm text-neutral-400 leading-relaxed mb-4">
              EdgeWrap provides cloud-based API edge protection, caching, rate limiting, and analytics.
            </p>
            <ul className="list-disc list-inside pl-4 space-y-2 text-sm text-neutral-400">
              <li>You must provide accurate account information during onboarding.</li>
              <li>You are responsible for safeguarding your access credentials, API keys, and project configurations.</li>
              <li>Accounts are for developer or organizational use; sharing access credentials outside of your authorized team domain is prohibited.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">2. API Usage Rules and Fair Use Limits</h2>
            <p className="text-sm text-neutral-400 leading-relaxed mb-2">
              We enforce specific rate limits, bandwidth allocations, and request volume thresholds on a per-plan basis:
            </p>
            <ul className="list-disc list-inside pl-4 space-y-2 text-sm text-neutral-400">
              <li>Free accounts are subject to a maximum of 20K requests per month and 50 requests/second.</li>
              <li>You may not use EdgeWrap to distribute malware, host illegal content, bypass rate limiting deliberately, or conduct malicious operations (such as secondary scanning/probing of external endpoints).</li>
              <li>We reserve the right to temporarily throttle or suspend routes causing critical latency spikes or origin failures that impact shared edge nodes.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">3. Billing, Subscriptions, and Pay-As-You-Go</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Paid plans are billed on a recurring monthly or yearly cycle. Metered charges (Pay-As-You-Go) for bandwidth and API call counts exceeding bundled plan limits are calculated at the end of each billing cycle. Failure to settle outstanding balances within 14 days of invoice generation may result in temporary project read-only status or proxy routing suspension.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">4. Service Availability, SLAs, and Limitation of Liability</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              For Pro and Team plans, we target a 99.9% uptime SLA for proxy routing. Free and Starter tier plans are provided on an "as-is" and "as-available" basis without performance guarantees. To the maximum extent permitted by law, EdgeWrap and its affiliates shall not be liable for any indirect, incidental, special, or consequential damages resulting from connection drops, cache staleness, or backend misconfigurations.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">5. Term and Termination</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              These terms remain active until your account is terminated. You may cancel your subscription and request account deletion via the dashboard settings. We reserve the right to suspend or terminate accounts in breach of these terms immediately and without notice.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">6. Amendments and Contact</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              We may revise these Terms and Conditions periodically to reflect modifications to infrastructure capabilities and compliance frameworks. Continued use of our gateway after changes are posted constitutes agreement. For legal notices, SLA claims, or general questions, contact us at <a href="mailto:legal@edgewrap.pro" className="text-orange-400 hover:underline">legal@edgewrap.pro</a>.
            </p>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/8 px-6 py-8 mt-auto" style={{ background: "oklch(0.09 0 0)" }}>
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs text-neutral-500 sm:flex-row">
          <span>EdgeWrap — Edge API Platform</span>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-neutral-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-neutral-300 transition-colors">Terms</Link>
            <a href="https://docs.edgewrap.pro/" target="_blank" rel="noopener noreferrer" className="hover:text-neutral-300 transition-colors">Docs</a>
            <Link href="/status" className="hover:text-neutral-300 transition-colors">Status</Link>
          </div>
          <span>© 2026 EdgeWrap. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
