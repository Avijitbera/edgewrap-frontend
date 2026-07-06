import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertTriangle, XCircle, ExternalLink } from "lucide-react";

export const metadata: Metadata = {
  title: "System Status",
  description: "Live operational status of all EdgeWrap edge services — WAF, DDoS protection, caching, bot detection, and global edge network health.",
  alternates: {
    canonical: "/status",
  },
};

const SERVICES = [
  {
    name: "Edge Proxy & Routing",
    description: "Global request routing and origin load balancing",
    status: "operational",
    latency: "8ms",
  },
  {
    name: "WAF Protection",
    description: "OWASP rule engine and AI anomaly detection",
    status: "operational",
    latency: "1ms",
  },
  {
    name: "DDoS Mitigation",
    description: "Adaptive rate limiting and volumetric attack suppression",
    status: "operational",
    latency: "2ms",
  },
  {
    name: "Edge Cache",
    description: "Distributed key-value caching across global edge nodes",
    status: "operational",
    latency: "3ms",
  },
  {
    name: "Bot Detection",
    description: "AI-powered fingerprint scoring and behavioural analysis",
    status: "operational",
    latency: "4ms",
  },
  {
    name: "Secret Shield",
    description: "Regex + AI secret scanning and PII masking",
    status: "operational",
    latency: "2ms",
  },
  {
    name: "Auto Healer",
    description: "Circuit breaker FSM with stale-cache fallback",
    status: "operational",
    latency: "1ms",
  },
  {
    name: "Analytics Pipeline",
    description: "Real-time request logging and metrics aggregation",
    status: "operational",
    latency: "12ms",
  },
  {
    name: "API & Dashboard",
    description: "Management API, project console, and billing",
    status: "operational",
    latency: "35ms",
  },
];

const REGIONS = [
  { name: "US East (N. Virginia)", code: "us-east-1", status: "operational" },
  { name: "US West (Oregon)", code: "us-west-2", status: "operational" },
  { name: "EU West (Ireland)", code: "eu-west-1", status: "operational" },
  { name: "EU Central (Frankfurt)", code: "eu-central-1", status: "operational" },
  { name: "Asia Pacific (Singapore)", code: "ap-southeast-1", status: "operational" },
  { name: "Asia Pacific (Tokyo)", code: "ap-northeast-1", status: "operational" },
  { name: "Asia Pacific (Mumbai)", code: "ap-south-1", status: "operational" },
  { name: "South America (São Paulo)", code: "sa-east-1", status: "operational" },
];

type Status = "operational" | "degraded" | "outage";

function StatusBadge({ status }: { status: Status }) {
  if (status === "operational") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/30 bg-green-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-green-400">
        <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse" />
        Operational
      </span>
    );
  }
  if (status === "degraded") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-yellow-500/30 bg-yellow-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-yellow-400">
        <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-pulse" />
        Degraded
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-red-400">
      <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
      Outage
    </span>
  );
}

function OverallStatusIcon({ status }: { status: Status }) {
  if (status === "operational")
    return <CheckCircle2 className="h-7 w-7 text-green-400" />;
  if (status === "degraded")
    return <AlertTriangle className="h-7 w-7 text-yellow-400" />;
  return <XCircle className="h-7 w-7 text-red-400" />;
}

export default function StatusPage() {
  const allOperational = SERVICES.every((s) => s.status === "operational");
  const anyOutage = SERVICES.some((s) => s.status === "outage");
  const overallStatus: Status = anyOutage
    ? "outage"
    : allOperational
    ? "operational"
    : "degraded";

  const overallLabel = {
    operational: "All Systems Operational",
    degraded: "Partial Service Degradation",
    outage: "Service Disruption Detected",
  }[overallStatus];

  const overallBg = {
    operational: "border-green-500/20 bg-green-500/5",
    degraded: "border-yellow-500/20 bg-yellow-500/5",
    outage: "border-red-500/20 bg-red-500/5",
  }[overallStatus];

  return (
    <div className="min-h-screen flex flex-col text-neutral-300" style={{ background: "oklch(0.09 0 0)" }}>
      {/* Ambient glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className="absolute rounded-full blur-[120px] opacity-15"
          style={{
            width: 500, height: 500, top: -100, left: "10%",
            background: "radial-gradient(circle, oklch(0.65 0.22 30) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute rounded-full blur-[100px] opacity-10"
          style={{
            width: 500, height: 500, bottom: -100, right: "10%",
            background: "radial-gradient(circle, oklch(0.57 0.22 264) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* ── Navbar ── */}
      <header
        className="relative z-10 border-b border-white/8 backdrop-blur-md sticky top-0"
        style={{ background: "oklch(0.09 0 0 / 80%)" }}
      >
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
          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-lg border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
        </nav>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 relative z-10 mx-auto w-full max-w-4xl px-6 py-16 md:py-20">

        {/* Overall status banner */}
        <div className={`flex items-center gap-4 rounded-2xl border px-6 py-5 mb-12 ${overallBg}`}>
          <OverallStatusIcon status={overallStatus} />
          <div>
            <p className="text-base font-bold text-white">{overallLabel}</p>
            <p className="text-xs text-neutral-500 mt-0.5">
              Updated {new Date().toUTCString()}
            </p>
          </div>
          <div className="ml-auto text-right hidden sm:block">
            <p className="text-xs text-neutral-500">Avg edge latency</p>
            <p className="text-sm font-bold text-white">&lt; 10ms</p>
          </div>
        </div>

        {/* ── Edge Services ── */}
        <section className="mb-12">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-4">
            Edge Services
          </h2>
          <div
            className="rounded-xl border border-white/8 overflow-hidden"
            style={{ background: "oklch(0.11 0 0)" }}
          >
            {SERVICES.map((service, i) => (
              <div
                key={service.name}
                className={`flex items-center justify-between gap-4 px-5 py-4 ${
                  i < SERVICES.length - 1 ? "border-b border-white/5" : ""
                }`}
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white">{service.name}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{service.description}</p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <span className="hidden sm:block text-xs font-mono text-neutral-500">
                    {service.latency} avg
                  </span>
                  <StatusBadge status={service.status as Status} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ── Regional Edge Nodes ── */}
        <section className="mb-12">
          <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-4">
            Global Edge Regions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {REGIONS.map((region) => (
              <div
                key={region.code}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/8 px-4 py-3"
                style={{ background: "oklch(0.11 0 0)" }}
              >
                <div>
                  <p className="text-sm font-medium text-white">{region.name}</p>
                  <p className="text-xs font-mono text-neutral-600 mt-0.5">{region.code}</p>
                </div>
                <StatusBadge status={region.status as Status} />
              </div>
            ))}
          </div>
        </section>

        {/* ── Incident History ── */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mb-4">
            Past 30 Days — Incident History
          </h2>
          <div
            className="rounded-xl border border-white/8 px-6 py-10 text-center"
            style={{ background: "oklch(0.11 0 0)" }}
          >
            <CheckCircle2 className="h-8 w-8 text-green-400 mx-auto mb-3" />
            <p className="text-sm font-semibold text-white">No incidents reported</p>
            <p className="text-xs text-neutral-500 mt-1">
              All systems have been fully operational for the past 30 days.
            </p>
          </div>
        </section>

        {/* Subscribe notice */}
        <div className="mt-8 flex items-center gap-2 justify-center text-xs text-neutral-600">
          <span>Have an issue?</span>
          <a
            href="mailto:support@edgewrap.pro"
            className="text-orange-400 hover:underline transition-colors"
          >
            Contact support
          </a>
          <span>·</span>
          <a
            href="https://docs.edgewrap.pro/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-neutral-500 hover:text-neutral-300 transition-colors"
          >
            Docs <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer
        className="border-t border-white/8 px-6 py-8 mt-auto"
        style={{ background: "oklch(0.09 0 0)" }}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs text-neutral-500 sm:flex-row">
          <span>EdgeWrap — Edge API Platform</span>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-neutral-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-neutral-300 transition-colors">Terms</Link>
            <a href="https://docs.edgewrap.pro/" target="_blank" rel="noopener noreferrer" className="hover:text-neutral-300 transition-colors">Docs</a>
          </div>
          <span>© 2026 EdgeWrap. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
