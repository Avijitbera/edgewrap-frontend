"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { getToken } from "@/lib/api";
import {
  usePlans,
  useSubscription,
  type Plan,
} from "@/lib/queries/billing";
import {
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Sparkles,
  Rocket,
  ArrowRight,
  Shield,
  Zap,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PricingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const { data: plansData, isLoading: plansLoading } = usePlans();
  const { data: subData } = useSubscription();

  // Customizer Modal State
  const [showCustomizerModal, setShowCustomizerModal] = useState(false);
  const [selectedPlanForCustomization, setSelectedPlanForCustomization] = useState<any | null>(null);
  const [customSpecs, setCustomSpecs] = useState({
    requestsPerMonthLimit: 1000000,
    aiCallsLimit: 10000,
    bandwidthGbLimit: 50,
    projectsLimit: 5,
    requestsPerSecondLimit: 100,
    aiWafEnabled: true,
    aiBotDetectionEnabled: true,
    secretShieldEnabled: true,
    payAsYouGoEnabled: true,
    paygPricePerRequest: 0.00002,
    paygPricePerGb: 0.09,
    paygPricePerAiCall: 0.001,
  });

  const openCustomizer = (plan: any) => {
    setSelectedPlanForCustomization(plan);
    setCustomSpecs({
      requestsPerMonthLimit: plan.requestsPerMonthLimit ?? 1000000,
      aiCallsLimit: 10000,
      bandwidthGbLimit: plan.bandwidthGbLimit ?? 50,
      projectsLimit: plan.projectsLimit ?? 5,
      requestsPerSecondLimit: plan.requestsPerSecondLimit ?? 100,
      aiWafEnabled: Boolean(plan.aiWafEnabled),
      aiBotDetectionEnabled: Boolean(plan.aiBotDetectionEnabled),
      secretShieldEnabled: Boolean(plan.secretShieldEnabled),
      payAsYouGoEnabled: Boolean(plan.payAsYouGoEnabled ?? true),
      paygPricePerRequest: plan.paygPricePerRequest ?? 0.00002,
      paygPricePerGb: plan.paygPricePerGb ?? 0.09,
      paygPricePerAiCall: plan.paygPricePerAiCall ?? 0.001,
    });
    setShowCustomizerModal(true);
  };

  // Calculate live estimated cost
  const calculateCustomPrice = () => {
    const apiUnits = Math.round((customSpecs.requestsPerMonthLimit || 0) / 10000);
    const aiUnits = Math.round((customSpecs.aiCallsLimit || 0) / 1000);
    const bwUnits = Math.round(customSpecs.bandwidthGbLimit || 0);

    const apiCost = apiUnits * 0.01;
    const aiCost = aiUnits * 1.00;
    const bwCost = bwUnits * 0.09;

    const rawTotal = apiCost + aiCost + bwCost;
    const monthlyTotal = Math.max(10, Math.round(rawTotal));
    const yearlyTotal = Math.round(monthlyTotal * 10);

    return billingCycle === "yearly" ? yearlyTotal : monthlyTotal;
  };

  const activePlans: Plan[] = (Array.isArray(plansData) ? plansData : (plansData as any)?.data ?? []).filter((p: any) => p.id !== "enterprise" && !p.id.startsWith("enterprise"));

  return (
    <div className="relative min-h-screen overflow-x-hidden flex flex-col justify-between" style={{ background: "oklch(0.09 0 0)" }}>
      {/* Grid background */}
      <div className="pointer-events-none fixed inset-0" style={{
        backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
      }} />

      {/* Navbar */}
      <header className="relative z-10 border-b border-white/8 backdrop-blur-md" style={{ background: "oklch(0.09 0 0 / 80%)" }}>
        <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <Image
              src="/logo.png"
              alt="EdgeWrap logo"
              width={28}
              height={28}
              className="rounded object-contain"
              priority
            />
            <span className="text-sm font-semibold text-white tracking-tight">EdgeWrap</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" className="text-xs text-neutral-400 hover:text-white h-8">
                <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                Home
              </Button>
            </Link>
            {!isLoggedIn ? (
              <Link href="/login">
                <Button className="text-xs h-8 bg-white/5 border border-white/10 hover:bg-white/10 text-white">
                  Log In
                </Button>
              </Link>
            ) : (
              <Link href="/dashboard">
                <Button className="text-xs h-8 bg-orange-500 hover:bg-orange-400 text-white font-bold">
                  Dashboard
                </Button>
              </Link>
            )}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-7xl px-6 py-12 flex-1 flex flex-col justify-start w-full space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-3.5 py-1 text-xs text-orange-400 font-semibold">
            Simple, Transparent Pricing
          </div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight leading-tight md:text-5xl">
            Predictable cost for any scale
          </h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            Start free with 20K requests per month. Upgrade anytime as your traffic grows.
          </p>

          {/* Billing Cycle Switcher */}
          <div className="pt-2 flex justify-center items-center gap-3">
            <div className="inline-flex items-center rounded-xl bg-white/5 p-1 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={cn(
                  "rounded-lg px-4 py-1.5 font-medium transition-all",
                  billingCycle === "monthly" ? "bg-orange-500 text-white shadow" : "text-neutral-400 hover:text-white"
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle("yearly")}
                className={cn(
                  "rounded-lg px-4 py-1.5 font-medium transition-all flex items-center gap-1.5",
                  billingCycle === "yearly" ? "bg-orange-500 text-white shadow" : "text-neutral-400 hover:text-white"
                )}
              >
                Yearly
                <span className="rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] px-1.5 py-0.2 font-bold">
                  Save 20%
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* ── Plans Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {activePlans.map((plan) => {
            const price = billingCycle === "yearly" && plan.priceYearlyUsd ? plan.priceYearlyUsd : plan.priceMonthlyUsd;
            const isEnterprise = plan.id.startsWith("enterprise") || plan.id === "enterprise";

            return (
              <div
                key={plan.id}
                className={cn(
                  "rounded-2xl border p-6 flex flex-col justify-between backdrop-blur-md relative transition-all duration-300",
                  plan.id === "pro"
                    ? "border-orange-500/40 bg-[#0c0c0e] shadow-2xl shadow-orange-500/10"
                    : "border-white/10 bg-[#0c0c0e]/60 hover:border-white/20"
                )}
              >
                {plan.id === "pro" && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-orange-500 px-3 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                    Most Popular
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white capitalize">{plan.name}</h3>
                    <p className="text-xs text-neutral-400 mt-1 leading-relaxed min-h-[36px]">{plan.description}</p>
                  </div>

                  <div className="pt-2">
                    {isEnterprise ? (
                      <div className="text-2xl font-extrabold text-white">Custom</div>
                    ) : (
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold text-white font-mono">{formatCurrency(price)}</span>
                        <span className="text-xs text-neutral-400">/{billingCycle === "yearly" ? "yr" : "mo"}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-4 border-t border-white/8 text-xs text-neutral-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-orange-400 shrink-0" />
                      <span>{plan.requestsPerMonthLimit ? `${(plan.requestsPerMonthLimit / 1000000).toFixed(1)}M requests/mo` : "Custom volume"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-orange-400 shrink-0" />
                      <span>{plan.bandwidthGbLimit} GB Bandwidth</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-orange-400 shrink-0" />
                      <span>{plan.projectsLimit} Projects</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-orange-400 shrink-0" />
                      <span>{plan.apiKeysPerProjectLimit} API Keys / project</span>
                    </div>
                    {plan.aiWafEnabled && (
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>AI Smart WAF Protection</span>
                      </div>
                    )}
                    {plan.aiBotDetectionEnabled && (
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        <span>AI Bot Detection & Mitigation</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-6 space-y-2">
                  <Button
                    onClick={() => openCustomizer(plan)}
                    variant="outline"
                    className="w-full rounded-xl border-orange-500/30 text-orange-400 hover:bg-orange-500/10 font-semibold text-xs py-2"
                  >
                    <Sparkles className="h-3.5 w-3.5 mr-1.5 text-orange-400" />
                    Customize & Details
                  </Button>

                  {isEnterprise ? (
                    <Link href={isLoggedIn ? "/dashboard/contact-sales" : "/contact-sales"}>
                      <Button className="w-full rounded-xl bg-orange-500 hover:bg-orange-400 font-bold text-white text-xs py-2.5">
                        Contact Sales
                      </Button>
                    </Link>
                  ) : (
                    <Link href={isLoggedIn ? "/dashboard/billing" : "/login"}>
                      <Button className="w-full rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs py-2.5">
                        {isLoggedIn ? "Upgrade Plan" : "Get Started"}
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* ── PLAN DETAILS & CUSTOMIZER MODAL ── */}
      {showCustomizerModal && selectedPlanForCustomization && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-3xl border border-white/15 bg-[#0c0c0e] p-6 sm:p-8 shadow-2xl space-y-6 my-auto text-left font-mono">
            {/* Close Button */}
            <button
              onClick={() => setShowCustomizerModal(false)}
              className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <XCircle className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2 capitalize">
                  Customize Plan Details: {selectedPlanForCustomization.name}
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Adjust metered quotas and entitlements to calculate live unit-based rates.
                </p>
              </div>
            </div>

            {/* Customizer Body */}
            <div className="space-y-6 text-xs text-neutral-200">
              {/* Section 1: Metered Resources */}
              <div className="space-y-3">
                <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                  1. Metered Usage Quotas (Monthly)
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* API Calls */}
                  <div className="bg-white/5 border border-white/10 p-3.5 rounded-xl space-y-2">
                    <label className="font-bold text-white block">Monthly API Requests</label>
                    <input
                      type="number"
                      step="100000"
                      min="10000"
                      value={customSpecs.requestsPerMonthLimit}
                      onChange={(e) => setCustomSpecs({ ...customSpecs, requestsPerMonthLimit: parseInt(e.target.value, 10) || 10000 })}
                      className="w-full bg-black/60 border border-white/15 rounded-lg px-2.5 py-1.5 text-orange-400 font-bold text-xs"
                    />
                    <div className="flex flex-wrap gap-1 text-[10px]">
                      {[100000, 1000000, 10000000, 50000000].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setCustomSpecs({ ...customSpecs, requestsPerMonthLimit: v })}
                          className="bg-white/5 border border-white/10 hover:bg-white/15 px-2 py-0.5 rounded text-neutral-300"
                        >
                          {(v / 1000000) >= 1 ? `${v / 1000000}M` : `${v / 1000}K`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* AI Calls */}
                  <div className="bg-white/5 border border-white/10 p-3.5 rounded-xl space-y-2">
                    <label className="font-bold text-white block">AI Calls / Inferences</label>
                    <input
                      type="number"
                      step="1000"
                      min="1000"
                      value={customSpecs.aiCallsLimit}
                      onChange={(e) => setCustomSpecs({ ...customSpecs, aiCallsLimit: parseInt(e.target.value, 10) || 1000 })}
                      className="w-full bg-black/60 border border-white/15 rounded-lg px-2.5 py-1.5 text-orange-400 font-bold text-xs"
                    />
                    <div className="flex flex-wrap gap-1 text-[10px]">
                      {[1000, 10000, 50000, 100000].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setCustomSpecs({ ...customSpecs, aiCallsLimit: v })}
                          className="bg-white/5 border border-white/10 hover:bg-white/15 px-2 py-0.5 rounded text-neutral-300"
                        >
                          {v >= 1000 ? `${v / 1000}K` : v}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Bandwidth GB */}
                  <div className="bg-white/5 border border-white/10 p-3.5 rounded-xl space-y-2">
                    <label className="font-bold text-white block">Bandwidth (GB)</label>
                    <input
                      type="number"
                      min="1"
                      value={customSpecs.bandwidthGbLimit}
                      onChange={(e) => setCustomSpecs({ ...customSpecs, bandwidthGbLimit: parseInt(e.target.value, 10) || 1 })}
                      className="w-full bg-black/60 border border-white/15 rounded-lg px-2.5 py-1.5 text-orange-400 font-bold text-xs"
                    />
                    <div className="flex flex-wrap gap-1 text-[10px]">
                      {[5, 50, 250, 1000].map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setCustomSpecs({ ...customSpecs, bandwidthGbLimit: v })}
                          className="bg-white/5 border border-white/10 hover:bg-white/15 px-2 py-0.5 rounded text-neutral-300"
                        >
                          {v} GB
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: PAYG Rates Information */}
              <div className="bg-orange-500/10 border border-orange-500/20 p-3.5 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-orange-400 uppercase text-[11px]">Pay-As-You-Go Overage Rates</span>
                  <span className="text-[10px] text-neutral-400">Billed automatically beyond plan quotas</span>
                </div>
                <div className="grid grid-cols-3 gap-3 text-[11px] text-neutral-300">
                  <div>⚡ API Rate: <span className="font-mono text-white font-bold">${((customSpecs.paygPricePerRequest ?? 0.00002) * 1000).toFixed(4)}</span> / 1K reqs</div>
                  <div>🧠 AI Rate: <span className="font-mono text-white font-bold">${((customSpecs.paygPricePerAiCall ?? 0.001) * 1000).toFixed(3)}</span> / 1K calls</div>
                  <div>📦 Bandwidth: <span className="font-mono text-white font-bold">${customSpecs.paygPricePerGb ?? 0.09}</span> / GB</div>
                </div>
              </div>

              {/* Section 3: Plan Features & Entitlements */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-neutral-300 uppercase tracking-wider block">
                  2. Plan Entitlements & Security Features
                </span>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white/5 border border-white/10 p-3.5 rounded-xl">
                  <div>
                    <span className="text-neutral-400 text-[10px] block">Projects</span>
                    <span className="font-bold text-white text-sm">{customSpecs.projectsLimit} Projects</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 text-[10px] block">Max RPS</span>
                    <span className="font-bold text-white text-sm">{customSpecs.requestsPerSecondLimit} RPS</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 text-[10px] block">AI WAF Gate</span>
                    <span className={customSpecs.aiWafEnabled ? "text-emerald-400 font-bold" : "text-neutral-500"}>
                      {customSpecs.aiWafEnabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-400 text-[10px] block">Bot Shield</span>
                    <span className={customSpecs.aiBotDetectionEnabled ? "text-emerald-400 font-bold" : "text-neutral-500"}>
                      {customSpecs.aiBotDetectionEnabled ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Live Price Calculator Result */}
              <div className="bg-gradient-to-r from-orange-500/20 to-amber-500/10 border border-orange-500/30 p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-neutral-400 uppercase font-bold tracking-wider block">Estimated Rate</span>
                  <div className="text-2xl font-extrabold text-orange-400 font-mono">
                    ${calculateCustomPrice()} <span className="text-xs text-neutral-400 font-normal">/{billingCycle === "yearly" ? "yr" : "mo"}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/contact-sales?plan=${selectedPlanForCustomization.id}&reqs=${customSpecs.requestsPerMonthLimit}&ai=${customSpecs.aiCallsLimit}&bw=${customSpecs.bandwidthGbLimit}`}
                  >
                    <Button className="bg-orange-500 hover:bg-orange-400 text-white font-bold text-xs px-5 py-2.5 rounded-xl">
                      Request Custom Quote
                    </Button>
                  </Link>
                  <Link href={isLoggedIn ? "/dashboard/billing" : "/login"}>
                    <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 font-bold text-xs py-2.5 rounded-xl">
                      {isLoggedIn ? "Subscribe Plan" : "Get Started"}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/8 px-6 py-6 relative z-10" style={{ background: "oklch(0.09 0 0)" }}>
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-xs text-neutral-500 sm:flex-row">
          <span>EdgeWrap — Edge API Platform</span>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-neutral-300 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-neutral-300 transition-colors">Terms</Link>
            <Link href="/contact-sales" className="hover:text-neutral-300 transition-colors">Contact Sales</Link>
          </div>
          <span>© 2026 EdgeWrap. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
