import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Read the Privacy Policy for EdgeWrap. Learn how we handle, process, and protect your API configuration, metrics, and security data at the edge.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPolicyPage() {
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
        <h1 className="text-4xl font-extrabold text-white mb-2 tracking-tight">Privacy Policy</h1>
        <p className="text-xs text-neutral-500 mb-10">Last updated: July 5, 2026</p>

        <section className="space-y-8">
          <div>
            <p className="text-sm text-neutral-400 leading-relaxed">
              At EdgeWrap, we are dedicated to securing and accelerating your APIs. This Privacy Policy details how we collect, process, and protect your account data, configuration settings, and the metadata of the API traffic that transits our global edge network.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">1. Information We Collect</h2>
            <p className="text-sm text-neutral-400 leading-relaxed mb-4">
              We only collect information necessary to deliver, monitor, and billing-integrate our edge gateway services:
            </p>
            <ul className="list-disc list-inside pl-4 space-y-2 text-sm text-neutral-400">
              <li><strong className="text-neutral-200">Account Credentials</strong>: Email address, passwords (hashed securely), and username.</li>
              <li><strong className="text-neutral-200">Billing Information</strong>: Handled directly and securely by our PCI-DSS compliant third-party payment processors (Stripe/Polar). We do not store credit card details.</li>
              <li><strong className="text-neutral-200">API Configuration & Origin Targets</strong>: Details of your upstream origin servers, API keys, WAF rules, and cache settings.</li>
              <li><strong className="text-neutral-200">API Request Metadata</strong>: To render your analytics dashboard, we capture request headers, query paths, status codes, latencies, and traffic rates. We process raw request and response bodies transiently in edge worker memory (e.g. for WAF rules, Bot scoring, and Secret Shield scanning) but do not persist them.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">2. How We Use the Information</h2>
            <p className="text-sm text-neutral-400 leading-relaxed mb-2">
              The information we collect is utilized strictly for:
            </p>
            <ul className="list-disc list-inside pl-4 space-y-2 text-sm text-neutral-400">
              <li>Configuring and distributing your WAF rules, caching policies, and smart routing configurations across our global edge nodes.</li>
              <li>Compiling and displaying latency trends, cache hit rates, error counts, and logs in your client console.</li>
              <li>Preventing abuse, rate limit breaches, and malicious security threats (e.g. DDoS attacks, bot scraping).</li>
              <li>Administering subscriptions, invoices, usage metering, and service communications.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">3. Data Residency & Global Processing</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              EdgeWrap configurations are replicated globally to keep response times under 10ms. Account databases are hosted securely in primary region nodes, while cache KV targets and temporary telemetry pipelines are distributed across cloud edge workers globally.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">4. Third-Party Subprocessors</h2>
            <p className="text-sm text-neutral-400 leading-relaxed mb-2">
              We share metadata only with essential subprocessors providing core infrastructure capabilities:
            </p>
            <ul className="list-disc list-inside pl-4 space-y-2 text-sm text-neutral-400">
              <li><strong className="text-neutral-200">Infrastructure Providers</strong>: Edge nodes and database nodes.</li>
              <li><strong className="text-neutral-200">Billing Providers</strong>: Stripe & Polar for billing management and payments.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">5. Security Standards</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              We implement comprehensive security controls including forced TLS 1.3 for all traffic, continuous static secret checks, origin credentials masking via Secret Shield, and access separation via modern auth flows.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-white mb-3 tracking-tight">6. Your Data Rights & Contact</h2>
            <p className="text-sm text-neutral-400 leading-relaxed">
              You maintain full rights to export your configurations, purge caching keys, delete analytical logs, or delete your account completely at any time. For questions regarding GDPR, data processing agreements, or general privacy practices, reach out to us at <a href="mailto:privacy@edgewrap.pro" className="text-orange-400 hover:underline">privacy@edgewrap.pro</a>.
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
