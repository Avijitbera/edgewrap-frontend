"use client";
// HMR recompile trigger comment

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CreditCard,
  Zap,
  Activity,
  Database,
  Cpu,
  Shield,
  Check,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  FileText,
  ExternalLink,
  ArrowUpRight,
  RefreshCw,
  Info,
  Layers,
  KeyRound,
  Globe,
  Sparkles,
  Crown,
  Rocket,
  Building2,
  TrendingUp,
  X,
  Send,
  MessageSquare,
  Lock,
  Edit3,
  Clock,
} from "lucide-react";
import {
  useSubscription,
  useUsage,
  useInvoices,
  useCheckout,
  useBillingPortal,
  useCancelSubscription,
  usePlans,
  useConfirmCheckout,
  type Invoice,
  type Plan,
} from "@/lib/queries/billing";
import { useSidebarProject } from "@/components/layout/sidebar";
import { useProjects } from "@/lib/queries/projects";
import { useApiKeys } from "@/lib/queries/api-keys";
import { useOrigins } from "@/lib/queries/origins";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch } from "@/lib/api";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

function formatCurrency(usd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(usd);
}

function formatPaygRate(pricePerRequest: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(pricePerRequest * 10000);
}

function formatDate(str: string | null | undefined): string {
  if (!str) return "—";
  return new Date(str).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function UsageBar({
  used,
  limit,
  color = "primary",
  suffix = "",
}: {
  used: number;
  limit: number | null;
  color?: string;
  suffix?: string;
}) {
  const pct = limit ? Math.min((used / limit) * 100, 100) : 0;
  const danger = pct >= 90;
  const warning = pct >= 70;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-mono text-foreground font-semibold">
          {typeof used === "number" && used % 1 !== 0 ? used.toFixed(2) : formatNumber(used)}
          {suffix}
        </span>
        <span className="text-muted-foreground font-medium">
          {limit === 0
            ? "Disabled"
            : limit !== null && limit !== undefined
              ? `of ${formatNumber(limit)}${suffix}`
              : "Unlimited"}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted/50">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-700",
            danger ? "bg-red-500" : warning ? "bg-amber-500" : "bg-primary"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function InvoiceStatusBadge({ status }: { status: Invoice["status"] }) {
  const meta: Record<Invoice["status"], { label: string; className: string }> = {
    paid: { label: "Paid", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" },
    open: { label: "Open", className: "bg-amber-500/10 text-amber-400 border-amber-500/30" },
    draft: { label: "Draft", className: "bg-muted text-muted-foreground border-border" },
    uncollectible: { label: "Uncollectible", className: "bg-red-500/10 text-red-400 border-red-500/30" },
    void: { label: "Void", className: "bg-muted text-muted-foreground border-border" },
  };
  const m = meta[status] ?? meta.draft;
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium", m.className)}>
      {m.label}
    </span>
  );
}

const PLAN_ICONS: Record<string, React.ElementType> = {
  starter: Rocket,
  pro: Sparkles,
  team: Crown,
  enterprise: Building2,
};

const PLAN_COLORS: Record<string, { gradient: string; border: string; badge: string; text: string; glow: string }> = {
  starter: {
    gradient: "from-blue-500/8 to-transparent",
    border: "border-blue-500/20",
    badge: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    text: "text-blue-400",
    glow: "shadow-blue-500/10",
  },
  pro: {
    gradient: "from-orange-500/10 to-transparent",
    border: "border-orange-500/30",
    badge: "bg-orange-500/15 text-orange-300 border-orange-500/30",
    text: "text-orange-400",
    glow: "shadow-orange-500/15",
  },
  team: {
    gradient: "from-emerald-500/8 to-transparent",
    border: "border-emerald-500/25",
    badge: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    text: "text-emerald-400",
    glow: "shadow-emerald-500/10",
  },
  enterprise: {
    gradient: "from-amber-500/8 to-transparent",
    border: "border-amber-500/20",
    badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    text: "text-amber-400",
    glow: "shadow-amber-500/10",
  },
};

export default function BillingPage() {
  const { data: subData, isLoading: subLoading, refetch: refetchSub } = useSubscription();
  const { data: usage, isLoading: usageLoading, refetch: refetchUsage } = useUsage();
  const { data: invoices, isLoading: invoicesLoading, refetch: refetchInvoices } = useInvoices();
  const { data: plansData, isLoading: plansLoading } = usePlans();

  const { currentProject } = useSidebarProject();
  const projectId = currentProject?.id ?? null;

  const { data: projectsList, isLoading: projectsLoading } = useProjects();
  const { data: apiKeysList, isLoading: apiKeysLoading } = useApiKeys(projectId);
  const { data: originsList, isLoading: originsLoading } = useOrigins(projectId);

  const projectsCount = projectsList?.length ?? 0;
  const apiKeysCount = apiKeysList?.filter((k) => k.status === "active").length ?? 0;
  const originsCount = originsList?.length ?? 0;
  const resourcesLoading = projectsLoading || apiKeysLoading || originsLoading || usageLoading;

  const checkout = useCheckout();
  const portal = useBillingPortal();
  const cancelMutation = useCancelSubscription();
  const confirmCheckout = useConfirmCheckout();
  const searchParams = useSearchParams();

  // Auto-confirm subscription when Polar redirects back
  // Polar returns: ?success=true&customer_session_token=polar_cst_...
  // We store the sessionId in sessionStorage before redirecting to Polar,
  // then read it back here when the user lands on this page after payment.
  useEffect(() => {
    const isSuccess = searchParams.get("success") === "true" || !!searchParams.get("customer_session_token");
    const pendingCheckoutId = sessionStorage.getItem("polar_pending_checkout_id");

    if (!isSuccess || !pendingCheckoutId) {
      // If success param exists but no pending checkout (e.g. user refreshed),
      // still refetch in case webhook already activated the plan
      if (isSuccess) {
        refetchSub();
        refetchUsage();
      }
      return;
    }

    // Clear stored ID immediately to prevent re-runs on refresh
    sessionStorage.removeItem("polar_pending_checkout_id");
    // Clean up URL params so they don't trigger on refresh
    const url = new URL(window.location.href);
    url.searchParams.delete("success");
    url.searchParams.delete("customer_session_token");
    window.history.replaceState({}, "", url.toString());

    (async () => {
      try {
        const result = await confirmCheckout.mutateAsync({ checkoutId: pendingCheckoutId });
        if (result.activated) {
          const planName = result.planId.charAt(0).toUpperCase() + result.planId.slice(1);
          setSuccessMessage(`🎉 You're now on the ${planName} plan! Your usage has been reset for the new billing period.`);
          await refetchSub();
          await refetchUsage();
        }
      } catch (err: any) {
        // The confirm API failed — this could mean:
        // 1. The checkout status isn't "confirmed" yet (still processing)
        // 2. Metadata was missing
        // Do NOT show fake success. Show real error and let user retry.
        console.error("[checkout/confirm] Activation failed:", err.message);
        // Wait 2s and refetch in case webhook already processed it
        await new Promise(r => setTimeout(r, 2000));
        const refreshed = await refetchSub();
        await refetchUsage();
        // Check if plan changed anyway (webhook activated it)
        const newPlan = (refreshed.data as any)?.plan;
        if (newPlan && newPlan.id !== "free") {
          setSuccessMessage(`🎉 Payment successful! You're now on the ${newPlan.name} plan.`);
        } else {
          setErrorMessage(`Payment received but plan activation failed: ${err.message}. Please contact support if this persists.`);
        }
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [showPlansModal, setShowPlansModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const [upgradeTargetPlan, setUpgradeTargetPlan] = useState<Plan | null>(null);
  const [isUpgrading, setIsUpgrading] = useState(false);

  const handlePlanSelection = async (plan: Plan) => {
    // 1. Enterprise plan active check
    if (currentPlan && (currentPlan.id === "enterprise" || currentPlan.id.startsWith("enterprise_"))) {
      setErrorMessage("Enterprise plans cannot be modified online. Please contact sales.");
      return;
    }

    // 2. Active plan checks
    const isSubscriptionActive = subscription && ["active", "trialing", "past_due", "unpaid", "paused"].includes(subscription.status);
    const hasPaidActivePlan = isSubscriptionActive && currentPlan && currentPlan.id !== "free";

    if (hasPaidActivePlan) {
      // Check if it's a downgrade
      if (plan.priceMonthlyUsd < currentPlan.priceMonthlyUsd) {
        setErrorMessage("Downgrades are not allowed on active subscriptions. You can purchase this plan after your current plan expires.");
        return;
      }
      
      // It's an upgrade! Show warning modal
      setUpgradeTargetPlan(plan);
    } else {
      // Free or expired plan -> direct checkout
      await handleCheckout(plan.id);
    }
  };

  const handleConfirmUpgrade = async () => {
    if (!upgradeTargetPlan) return;
    setIsUpgrading(true);
    setUpgradeTargetPlan(null);
    try {
      // DO NOT cancel the current plan here — cancellation is handled
      // atomically by the Stripe/Polar webhook after the new payment
      // is confirmed. Cancelling here would drop the user's plan if
      // they abandon or fail the checkout.
      const result = await checkout.mutateAsync({
        planId: upgradeTargetPlan.id,
        billingCycle,
        successUrl: window.location.origin + "/dashboard/billing?success=true",
        cancelUrl: window.location.origin + "/dashboard/billing?canceled=true",
      });
      // Store sessionId before redirect (same pattern as handleCheckout)
      sessionStorage.setItem("polar_pending_checkout_id", result.sessionId);
      window.location.href = result.checkoutUrl;
    } catch (err: any) {
      setErrorMessage(err.message ?? "Plan upgrade failed.");
    } finally {
      setIsUpgrading(false);
    }
  };




  const subscription = subData?.subscription ?? null;
  const queuedSubscription = subData?.queuedSubscription ?? null;
  const queuedPlan = subData?.queuedPlan ?? null;
  const activePlans = plansData?.filter((p) => p.isActive) ?? [];
  const currentPlan = subData?.plan || activePlans.find((p) => p.id === (subscription?.planId || "free")) || activePlans.find((p) => p.id === "free") || null;
  const activePlanPrice = subscription && currentPlan
    ? (subscription.billingCycle === "yearly"
        ? (currentPlan.priceYearlyUsd || currentPlan.priceMonthlyUsd * 12)
        : currentPlan.priceMonthlyUsd)
    : 0;
  const totals = usage?.totals;
  const periodStart = usage?.periodStart;
  const periodEnd = usage?.periodEnd;
  const freeUsed = usage?.freeRequestsUsed ?? 0;
  const freeLimit = usage?.freeRequestsLimit ?? 20_000;

  const handleCheckout = async (planId: string) => {
    try {
      const result = await checkout.mutateAsync({
        planId,
        billingCycle,
        successUrl: window.location.origin + "/dashboard/billing?success=true",
        cancelUrl: window.location.origin + "/dashboard/billing?canceled=true",
      });
      // Store sessionId in sessionStorage BEFORE redirecting
      // Polar won't echo back the checkoutId in the redirect URL,
      // but sessionStorage persists within the same tab session
      sessionStorage.setItem("polar_pending_checkout_id", result.sessionId);
      window.location.href = result.checkoutUrl;
    } catch (err: any) {
      setErrorMessage(err.message ?? "Checkout failed.");
    }
  };

  const handleManageBilling = async () => {
    try {
      const { portalUrl } = await portal.mutateAsync(window.location.origin + "/dashboard/billing");
      window.open(portalUrl, "_blank");
    } catch (err: any) {
      setErrorMessage(err.message ?? "Portal redirect failed.");
    }
  };

  const handleCancelSubscription = async (force: boolean) => {
    try {
      const res = await cancelMutation.mutateAsync({ force });
      setSuccessMessage(res.message || "Subscription cancelled successfully.");
      setShowCancelModal(false);
      refetchSub();
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to cancel subscription.");
    }
  };


  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      {/* ── Page Header ─────────────────────────────────────── */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/80 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/10">
            <CreditCard className="h-4.5 w-4.5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight tracking-tight">Billing & Subscriptions</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Manage your plan, view usage metrics, and update payment details.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {periodEnd && (
            <span className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/40 border border-border/60 rounded-lg px-3 py-1.5">
              <TrendingUp className="h-3 w-3" />
              Cycle: <span className="font-semibold text-foreground">{formatDate(periodStart)}</span> – <span className="font-semibold text-foreground">{formatDate(periodEnd)}</span>
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={() => {
              refetchSub();
              refetchUsage();
              refetchInvoices();
            }}
          >
            <RefreshCw className="h-3 w-3" />
            Sync
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-6 p-6">



        {/* ── Current Plan + PAYG Row ── */}

        <div className={cn("grid gap-6", subscription ? "md:grid-cols-3" : "grid-cols-1")}>

          {/* Current Subscription Card */}
          <div className={cn(subscription ? "md:col-span-2" : "col-span-1")}>
            {subLoading ? (
              <Card className="border-border/60 bg-card/50">
                <CardContent className="p-6 space-y-4">
                  <Skeleton className="h-8 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-12 w-full" />
                </CardContent>
              </Card>
            ) : currentPlan ? (
              /* ── Subscribed State ── */
              <Card className="border-border/60 bg-card/50 overflow-hidden">
                <div className="px-6 pt-6 pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {(() => {
                        const planId = currentPlan.id?.toLowerCase() ?? "";
                        const colors = PLAN_COLORS[planId] ?? PLAN_COLORS.starter;
                        const Icon = PLAN_ICONS[planId] ?? Crown;
                        return (
                          <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl border", colors.border, `bg-gradient-to-br ${colors.gradient}`)}>
                            <Icon className={cn("h-5 w-5", colors.text)} />
                          </div>
                        );
                      })()}
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Current Plan</p>
                        <h2 className="text-xl font-bold tracking-tight">{currentPlan.name}</h2>
                      </div>
                    </div>
                    <span className={cn(
                      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider",
                      subscription?.status === "active" || subscription?.status === "trialing"
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-red-500/10 text-red-400 border-red-500/20"
                    )}>
                      {subscription?.status}
                    </span>
                  </div>
                </div>

                <Separator className="opacity-40" />

                <CardContent className="p-6 space-y-5">
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-extrabold tracking-tight font-mono">
                      {formatCurrency(
                        subscription?.billingCycle === "yearly"
                          ? (currentPlan.priceYearlyUsd ?? currentPlan.priceMonthlyUsd * 12) / 12
                          : currentPlan.priceMonthlyUsd
                      )}
                    </span>
                    <div className="mb-1 flex items-center gap-1.5">
                      <span className="text-sm text-muted-foreground">/month</span>
                      <span className="text-[10px] text-muted-foreground bg-muted/50 border border-border/60 px-2 py-0.5 rounded-full capitalize">
                        Billed {subscription?.billingCycle}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border bg-muted/20 p-4">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-semibold">{currentPlan.name} Plan</p>
                      {subscription?.cancelAtPeriodEnd && (
                        <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full">
                          Cancels {formatDate(subscription.currentPeriodEnd)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {currentPlan.description ?? "Access to premium edge caching, proxy routing, and AI rules."}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-lg bg-muted/30 border border-border/50 px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Monthly</p>
                      <p className="text-sm font-bold">{formatCurrency(currentPlan.priceMonthlyUsd)}</p>
                    </div>
                    {currentPlan.priceYearlyUsd && (
                      <div className="rounded-lg bg-muted/30 border border-border/50 px-3 py-2.5">
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Yearly</p>
                        <p className="text-sm font-bold">{formatCurrency(currentPlan.priceYearlyUsd)}/yr</p>
                      </div>
                    )}
                    <div className="rounded-lg bg-muted/30 border border-border/50 px-3 py-2.5">
                      <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium mb-1">Renews</p>
                      <p className="text-sm font-bold">{subscription ? formatDate(subscription.currentPeriodEnd) : "—"}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      onClick={handleManageBilling}
                      disabled={portal.isPending}
                      variant="outline"
                      size="sm"
                      className="h-9 gap-1.5 text-xs"
                    >
                      {portal.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <ExternalLink className="h-3.5 w-3.5" />
                      )}
                      Manage Payment
                    </Button>
                    <Button
                      onClick={() => setShowPlansModal(true)}
                      variant="outline"
                      size="sm"
                      className="h-9 gap-1.5 text-xs border-primary/20 text-primary hover:bg-primary/5 hover:border-primary/40 font-semibold"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                      Change Plan
                    </Button>
                    {subscription && subscription.status === "active" && !subscription.cancelAtPeriodEnd && (
                      <Button
                        onClick={() => setShowCancelModal(true)}
                        variant="outline"
                        size="sm"
                        className="h-9 gap-1.5 text-xs border-red-500/20 text-red-400 hover:bg-red-500/5 hover:border-red-500/40"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Cancel
                      </Button>
                    )}
                  </div>

                  {queuedSubscription && (
                    <div className="mt-4 p-4 rounded-xl border border-blue-500/30 bg-blue-500/10 text-blue-300 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-blue-400 shrink-0" />
                        <div>
                          <span className="font-bold text-white">Queued Plan: {queuedPlan?.name || queuedSubscription.planId}</span>
                          <p className="text-[11px] text-blue-200 mt-0.5">
                            Scheduled to activate on {formatDate(queuedSubscription.currentPeriodStart)} (Billed {queuedSubscription.billingCycle})
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-blue-500/20 text-blue-300 border-blue-500/40">
                        Queued Plan (Paid)
                      </span>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              /* ── Free Tier State ── */
              <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card">
                {/* Background gradient accent */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-transparent" />
                <div className="pointer-events-none absolute top-0 right-0 h-64 w-64 rounded-full bg-orange-500/5 blur-3xl" />

                <div className="relative p-6 space-y-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border/60 bg-muted/30">
                        <Zap className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Current Plan</p>
                        <h2 className="text-xl font-bold tracking-tight">Free Tier</h2>
                      </div>
                    </div>
                    <span className="inline-flex items-center rounded-full border border-border/60 bg-muted/40 px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                      Active
                    </span>
                  </div>

                  {/* Free quota visual */}
                  <div className="rounded-xl border border-border/50 bg-muted/20 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-blue-400" />
                        Free Monthly Requests
                      </p>
                      <span className="text-xs font-mono text-muted-foreground">{formatNumber(freeUsed)} / {formatNumber(freeLimit)}</span>
                    </div>
                    <UsageBar used={freeUsed} limit={freeLimit} />
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      You're on the free tier. Once exhausted, traffic is blocked until the next billing cycle.
                    </p>
                  </div>

                  {/* Upgrade CTA */}
                  <div className="space-y-3">
                    <Button
                      onClick={() => setShowPlansModal(true)}
                      size="default"
                      className="w-full h-11 gap-2 font-bold bg-gradient-to-r from-orange-500 to-orange-400 hover:from-orange-400 hover:to-orange-300 text-white border-0 shadow-lg shadow-orange-500/20"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                      Upgrade Plan Options
                    </Button>
                    <p className="text-center text-[11px] text-muted-foreground">
                      Unlock PAYG scaling, AI WAF, circuit breakers & more ↑
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* PAYG Cost Meter Card */}
          {subscription && (
            <Card className="border-border/60 bg-card/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Pay-As-You-Go
                </CardTitle>
                <CardDescription className="text-xs">
                  Over-quota usage cost this billing period
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {usageLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-10 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-3xl font-extrabold tracking-tight font-mono text-primary">
                        {formatCurrency(totals?.paygCostUsd ?? 0)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">Accumulated charges this cycle</span>
                    </div>

                    <Separator className="opacity-50" />

                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground">Billed Requests</span>
                        <span className="font-mono font-bold">{formatNumber(totals?.paygRequests ?? 0)}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground">Spend Cap</span>
                        <span className="font-semibold">
                          {subscription?.paygSpendCapUsd ? formatCurrency(subscription.paygSpendCapUsd) : "No Cap"}
                        </span>
                      </div>
                    </div>

                    {currentPlan?.payAsYouGoEnabled ? (
                      <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3.5 py-3 text-[11px] text-emerald-400 flex items-start gap-2 leading-relaxed">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>PAYG active — {formatPaygRate(currentPlan.paygPricePerRequest ?? 0)} per 10K requests over quota.</span>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/20 px-3.5 py-3 text-[11px] text-yellow-500 flex items-start gap-2 leading-relaxed">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>PAYG disabled — Traffic blocked after quota.</span>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        {/* ── Usage & Limits Card ── */}
        <Card className="border-border/60 bg-card/50">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold">Resource Usage & Quotas</CardTitle>
            </div>
            <CardDescription className="text-xs">
              Real-time consumption for traffic, compute, and configuration resources
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Traffic metrics */}
            <div>
              <h4 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70 mb-4">Traffic & Execution</h4>
              {resourcesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2 p-3 rounded-xl border border-border/40 bg-muted/10">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <Activity className="h-3.5 w-3.5 text-blue-400" />
                      {subscription ? "Total Requests" : "Free Requests"}
                    </div>
                    <UsageBar
                      used={subscription ? (totals?.totalRequests ?? 0) : freeUsed}
                      limit={subscription ? (currentPlan?.requestsPerMonthLimit ?? null) : freeLimit}
                    />
                  </div>

                  <div className="space-y-2 p-3 rounded-xl border border-border/40 bg-muted/10">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <Database className="h-3.5 w-3.5 text-cyan-400" />
                      Bandwidth
                    </div>
                    <UsageBar
                      used={(totals?.totalBandwidthBytes ?? 0) / (1024 * 1024 * 1024)}
                      limit={currentPlan?.bandwidthGbLimit ?? 1}
                      suffix=" GB"
                    />
                  </div>

                  <div className="space-y-2 p-3 rounded-xl border border-border/40 bg-muted/10">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <Cpu className="h-3.5 w-3.5 text-purple-400" />
                      AI Calls
                    </div>
                    <UsageBar
                      used={totals?.aiTotalCalls ?? 0}
                      limit={
                        currentPlan?.aiWafEnabled
                          ? (currentPlan.requestsPerMonthLimit ? Math.floor(currentPlan.requestsPerMonthLimit * 0.1) : 50000)
                          : 0
                      }
                    />
                  </div>
                </div>
              )}
            </div>

            <Separator className="opacity-30" />

            {/* Configuration limits */}
            <div>
              <h4 className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70 mb-4">Resource Configuration</h4>
              {resourcesLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                  <Skeleton className="h-14 w-full" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2 p-3 rounded-xl border border-border/40 bg-muted/10">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <Layers className="h-3.5 w-3.5 text-orange-400" />
                      Projects
                    </div>
                    <UsageBar used={projectsCount} limit={currentPlan?.projectsLimit ?? 3} />
                  </div>

                  <div className="space-y-2 p-3 rounded-xl border border-border/40 bg-muted/10">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <KeyRound className="h-3.5 w-3.5 text-yellow-400" />
                      API Keys
                    </div>
                    <UsageBar used={apiKeysCount} limit={currentPlan?.apiKeysPerProjectLimit ?? 3} />
                  </div>

                  <div className="space-y-2 p-3 rounded-xl border border-border/40 bg-muted/10">
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      <Globe className="h-3.5 w-3.5 text-green-400" />
                      Origins
                    </div>
                    <UsageBar used={originsCount} limit={currentPlan?.originsPerProjectLimit ?? 2} />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* ── Invoice History ── */}
        {subscription && (
          <Card className="border-border/60 bg-card/50">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">Billing History</CardTitle>
              </div>
              <CardDescription className="text-xs">Review past payments and download PDF invoices</CardDescription>
            </CardHeader>
            <CardContent>
              {invoicesLoading ? (
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : invoices && invoices.length > 0 ? (
                <div className="overflow-x-auto rounded-xl border border-border/40">
                  <table className="w-full border-collapse text-left text-xs text-muted-foreground">
                    <thead className="bg-muted/20">
                      <tr>
                        <th className="px-4 py-3 font-semibold text-foreground text-[10px] uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3 font-semibold text-foreground text-[10px] uppercase tracking-wider">Invoice ID</th>
                        <th className="px-4 py-3 font-semibold text-foreground text-[10px] uppercase tracking-wider">Amount</th>
                        <th className="px-4 py-3 font-semibold text-foreground text-[10px] uppercase tracking-wider">Status</th>
                        <th className="px-4 py-3 font-semibold text-foreground text-[10px] uppercase tracking-wider text-right">Invoice</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {invoices.map((inv) => (
                        <tr key={inv.id} className="hover:bg-muted/10 transition-colors">
                          <td className="px-4 py-3 font-medium text-foreground">{formatDate(inv.createdAt)}</td>
                          <td className="px-4 py-3 font-mono text-muted-foreground">{inv.stripeInvoiceId ?? inv.polarOrderId ?? inv.id.slice(0, 12)}</td>
                          <td className="px-4 py-3 font-mono font-bold text-foreground">{formatCurrency(inv.amountDueUsd)}</td>
                          <td className="px-4 py-3">
                            <InvoiceStatusBadge status={inv.status} />
                          </td>
                          <td className="px-4 py-3 text-right">
                            {inv.invoiceUrl ? (
                              <a
                                href={inv.invoiceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(
                                  "inline-flex items-center gap-1.5 hover:underline font-semibold transition-colors",
                                  inv.status === "open" ? "text-amber-400 hover:text-amber-300" : "text-primary hover:text-primary/80"
                                )}
                              >
                                {inv.status === "open" ? (
                                  <>
                                    <CreditCard className="h-3.5 w-3.5" />
                                    Pay Now
                                    <ExternalLink className="h-3 w-3" />
                                  </>
                                ) : (
                                  <>
                                    <FileText className="h-3.5 w-3.5" />
                                    PDF
                                    <ExternalLink className="h-3 w-3" />
                                  </>
                                )}
                              </a>
                            ) : (
                              <span className="text-muted-foreground/40">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-10 text-sm text-muted-foreground">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
                  No invoices yet
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* ── Upgrade Plans Dialog / Modal ── */}
        <AnimatePresence>
          {showPlansModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-md overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="relative w-full max-w-5xl rounded-3xl border border-border/80 bg-card p-6 sm:p-8 shadow-2xl space-y-6 my-auto"
              >
                {/* Close Button */}
                <button
                  onClick={() => setShowPlansModal(false)}
                  className="absolute top-5 right-5 flex h-8 w-8 items-center justify-center rounded-full border border-border/60 bg-muted/30 text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>

                {/* Dialog Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pr-8 border-b border-border/40 pb-4">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground bg-clip-text text-transparent flex items-center gap-2">
                      <Sparkles className="h-5.5 w-5.5 text-orange-400 animate-pulse" />
                      Choose Your Plan
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                      Upgrade or switch plans instantly. Downgrades are permitted after your active period ends.
                    </p>
                  </div>

                  {/* Billing cycle toggle */}
                  <div className="inline-flex items-center gap-1 rounded-xl border border-border/40 bg-muted/40 p-1 shrink-0 backdrop-blur-sm shadow-inner">
                    <button
                      onClick={() => setBillingCycle("monthly")}
                      className={cn(
                        "rounded-lg px-4 py-1.5 text-xs font-semibold transition-all",
                        billingCycle === "monthly"
                          ? "bg-foreground text-background shadow-md shadow-foreground/5"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Monthly
                    </button>
                    <button
                      onClick={() => setBillingCycle("yearly")}
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold transition-all",
                        billingCycle === "yearly"
                          ? "bg-foreground text-background shadow-md shadow-foreground/5"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      Yearly
                      <span className="rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 text-[9px] font-bold">
                        Save 20%
                      </span>
                    </button>
                  </div>
                </div>

                {/* Enterprise Alert Banner */}
                {currentPlan && (currentPlan.id === "enterprise" || currentPlan.id.startsWith("enterprise_")) && (
                  <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-300 flex items-center gap-3 text-xs">
                    <Shield className="h-5 w-5 text-amber-400 shrink-0" />
                    <div>
                      <span className="font-bold text-white">Enterprise Plan Active</span>
                      <p className="text-[11px] text-amber-200 mt-0.5">
                        Your account is on a custom Enterprise contract. Online plan modifications are disabled. Please contact your Customer Success Manager or our sales team.
                      </p>
                    </div>
                  </div>
                )}

                {plansLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-4">
                    <Skeleton className="h-96 w-full rounded-2xl" />
                    <Skeleton className="h-96 w-full rounded-2xl" />
                    <Skeleton className="h-96 w-full rounded-2xl" />
                    <Skeleton className="h-96 w-full rounded-2xl" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch py-2">
                    {activePlans
                      .filter((p) => p.id !== "free" && p.id !== "enterprise" && !p.id.startsWith("enterprise_"))
                      .map((plan) => {
                        const isCurrent = currentPlan?.id === plan.id;
                        const planId = plan.id?.toLowerCase() ?? "";
                        const colors = PLAN_COLORS[planId] ?? PLAN_COLORS.starter;
                        const PlanIcon = PLAN_ICONS[planId] ?? Sparkles;
                        const price = billingCycle === "yearly" ? plan.priceYearlyUsd : plan.priceMonthlyUsd;
                        const monthlyDisplay = price ? (billingCycle === "yearly" ? price / 12 : price) : 0;
                        const isPopular = plan.id === "pro";

                        const isEnterprise = currentPlan && (currentPlan.id === "enterprise" || currentPlan.id.startsWith("enterprise_"));
                        const isSubscriptionActive = subscription && ["active", "trialing", "past_due", "unpaid", "paused"].includes(subscription.status);
                        const hasPaidActivePlan = isSubscriptionActive && currentPlan && currentPlan.id !== "free";
                        const isDowngrade = hasPaidActivePlan && plan.priceMonthlyUsd < currentPlan.priceMonthlyUsd;
                        const isUpgrade = hasPaidActivePlan && plan.priceMonthlyUsd > currentPlan.priceMonthlyUsd;

                        // Button state helpers
                        const btnDisabled = isCurrent || isEnterprise || isDowngrade || checkout.isPending;
                        
                        let btnText = `Get ${plan.name}`;
                        if (isCurrent) btnText = "Current Plan";
                        else if (isEnterprise) btnText = "Locked (Enterprise)";
                        else if (isDowngrade) btnText = "Downgrade Locked";
                        else if (isUpgrade) btnText = `Upgrade to ${plan.name}`;

                        return (
                          <div
                            key={plan.id}
                            className={cn(
                              "relative flex flex-col rounded-2xl border transition-all duration-500 overflow-hidden",
                              isPopular
                                ? "border-orange-500/40 bg-orange-500/5 shadow-lg shadow-orange-500/5"
                                : "border-border/40 bg-card/40 backdrop-blur-md",
                              isCurrent ? "ring-2 ring-primary/30 border-primary/40 bg-primary/5" : "",
                              isDowngrade ? "opacity-90 border-border/20 bg-muted/10 animate-fade-in" : "hover:shadow-2xl hover:-translate-y-0.5"
                            )}
                          >
                            {isPopular && (
                              <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
                                <span className={cn(
                                  "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
                                  colors.badge
                                )}>
                                  <Sparkles className="h-2.5 w-2.5" />
                                  Most Popular
                                </span>
                              </div>
                            )}
                            {isCurrent && (
                              <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
                                <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 text-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                                  <CheckCircle2 className="h-2.5 w-2.5" />
                                  Active Plan
                                </span>
                              </div>
                            )}
                            {isDowngrade && (
                              <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
                                <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 text-red-400 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                                  <Lock className="h-2.5 w-2.5" />
                                  Downgrade Locked
                                </span>
                              </div>
                            )}

                            {/* Card background gradient */}
                            <div className={cn("pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-b opacity-50", colors.gradient)} />

                            <div className="relative flex flex-col flex-1 p-5">
                              {/* Plan header */}
                              <div className="flex items-center gap-2.5 mb-4">
                                <div className={cn(
                                  "flex h-9 w-9 items-center justify-center rounded-xl border",
                                  colors.border,
                                  `bg-gradient-to-br ${colors.gradient}`
                                )}>
                                  <PlanIcon className={cn("h-4.5 w-4.5", colors.text)} />
                                </div>
                                <div>
                                  <h3 className="text-sm font-bold capitalize">{plan.name}</h3>
                                  <p className="text-[10px] text-muted-foreground leading-tight">
                                    {plan.description ?? "Standard proxy options."}
                                  </p>
                                </div>
                              </div>

                              {/* Pricing */}
                              <div className="mb-1">
                                <div className="flex items-end gap-1">
                                  <span className="text-3xl font-extrabold tracking-tight">
                                    ${monthlyDisplay.toFixed(0)}
                                  </span>
                                  <span className="mb-1 text-xs text-muted-foreground">/mo</span>
                                </div>
                                {billingCycle === "yearly" && price && (
                                  <p className="text-[10px] text-emerald-400 mt-0.5">
                                    Billed ${price}/year
                                  </p>
                                )}
                              </div>

                              <Separator className="my-4 opacity-40" />

                              {/* Features */}
                              <ul className="space-y-2.5 flex-1 mb-5">
                                <li className="flex items-center gap-2 text-xs">
                                  <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                  <span className="font-medium">{formatNumber(plan.requestsPerMonthLimit)} requests/mo</span>
                                </li>
                                <li className="flex items-center gap-2 text-xs">
                                  <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                  <span>{plan.bandwidthGbLimit} GB bandwidth</span>
                                </li>
                                <li className="flex items-center gap-2 text-xs">
                                  <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                  <span>{plan.projectsLimit} projects</span>
                                </li>
                                <li className="flex items-center gap-2 text-xs">
                                  <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                  <span>{plan.requestsPerSecondLimit} RPS limit</span>
                                </li>
                                {plan.aiWafEnabled ? (
                                  <li className={cn("flex items-center gap-2 text-xs font-semibold", colors.text)}>
                                    <Zap className="h-3.5 w-3.5 shrink-0" />
                                    <span>AI security enabled</span>
                                  </li>
                                ) : (
                                  <li className="flex items-center gap-2 text-xs text-muted-foreground/50 line-through">
                                    <Check className="h-3.5 w-3.5 shrink-0" />
                                    <span>AI security</span>
                                  </li>
                                )}
                                {plan.payAsYouGoEnabled && (
                                  <li className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                                    <span>Pay-as-you-go scaling</span>
                                  </li>
                                )}
                              </ul>

                              {/* CTA */}
                              <Button
                                onClick={() => handlePlanSelection(plan)}
                                disabled={btnDisabled}
                                size="sm"
                                className={cn(
                                  "w-full h-10 text-xs font-bold transition-all duration-300",
                                  isPopular && !btnDisabled
                                    ? "bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white border-0 shadow-md shadow-orange-500/20 hover:shadow-orange-500/30"
                                    : "",
                                  isCurrent ? "bg-secondary text-secondary-foreground" : "",
                                  isDowngrade ? "border-red-500/15 text-red-400/80 bg-red-500/5 hover:bg-red-500/5 hover:text-red-400 cursor-not-allowed" : ""
                                )}
                                variant={isPopular && !btnDisabled ? "default" : isCurrent ? "secondary" : "outline"}
                              >
                                {checkout.isPending && checkout.variables?.planId === plan.id ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                                ) : null}
                                {btnText}
                              </Button>

                              {isDowngrade && (
                                <p className="text-[9px] text-red-400/80 text-center mt-2 font-medium flex items-center justify-center gap-1 animate-pulse">
                                  <Info className="h-3 w-3 shrink-0" />
                                  Unlocked after current period ends
                                </p>
                              )}

                              {isEnterprise && (
                                <p className="text-[9px] text-amber-400/80 text-center mt-2 font-medium flex items-center justify-center gap-1">
                                  <Info className="h-3 w-3 shrink-0" />
                                  Negotiated Enterprise terms active
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}

                    {/* Enterprise Card */}
                    <div className="relative flex flex-col rounded-2xl border border-border/40 bg-card/40 backdrop-blur-md overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent" />
                      <div className="pointer-events-none absolute top-0 right-0 h-32 w-32 rounded-full bg-amber-500/10 blur-3xl" />

                      <div className="relative flex flex-col flex-1 p-5">
                        <div className="flex items-center gap-2.5 mb-4">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-transparent">
                            <Building2 className="h-4.5 w-4.5 text-amber-400" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold">Enterprise</h3>
                            <p className="text-[10px] text-muted-foreground">Custom SLAs & contracts</p>
                          </div>
                        </div>

                        <div className="mb-1">
                          <div className="flex items-end gap-1">
                            <span className="text-3xl font-extrabold tracking-tight">Custom</span>
                          </div>
                          <p className="text-[10px] text-muted-foreground mt-0.5">Negotiated pricing</p>
                        </div>

                        <Separator className="my-4 opacity-40" />

                        <ul className="space-y-2.5 flex-1 mb-5">
                          <li className="flex items-center gap-2 text-xs font-medium">
                            <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            Unlimited request scaling
                          </li>
                          <li className="flex items-center gap-2 text-xs">
                            <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            Custom bandwidth limits
                          </li>
                          <li className="flex items-center gap-2 text-xs">
                            <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            Unlimited projects
                          </li>
                          <li className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                            <Zap className="h-3.5 w-3.5 shrink-0" />
                            Dedicated CSM + Slack
                          </li>
                          <li className="flex items-center gap-2 text-xs">
                            <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                            Custom SLA uptime
                          </li>
                          <li className="flex items-center gap-2 text-xs">
                            <Shield className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                            <span className="text-amber-400 font-medium">SOC 2 / HIPAA ready</span>
                          </li>
                        </ul>

                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="w-full h-10 text-xs font-bold border-amber-500/30 text-amber-400 hover:bg-amber-500/10 hover:border-amber-500/50"
                        >
                          <Link href="/dashboard/contact-sales">
                            Contact Sales →
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── Upgrade Confirmation Dialog ── */}
        <AnimatePresence>
          {upgradeTargetPlan && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-background/80 backdrop-blur-lg">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border/60 bg-card p-6 shadow-2xl space-y-5"
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-orange-500/5 to-transparent" />
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/10 border border-orange-500/20 shadow-inner">
                    <AlertTriangle className="h-5.5 w-5.5 text-orange-400 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold tracking-tight">Confirm Plan Upgrade</h3>
                    <p className="text-xs text-muted-foreground">Action required to update your subscription</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground leading-relaxed bg-muted/40 rounded-2xl p-4 border border-border/30 text-left">
                    You are upgrading from the <span className="font-semibold text-foreground uppercase">{currentPlan?.name}</span> plan to the <span className="font-semibold text-orange-400 uppercase">{upgradeTargetPlan.name}</span> plan.
                    <br /><br />
                    Your current plan remains active while you complete checkout. <span className="font-semibold text-foreground">Once payment is confirmed</span>, your old subscription is automatically canceled and the new plan activates — no interruption to service.
                  </p>
                </div>

                <div className="flex flex-col gap-2.5">
                  <Button
                    onClick={handleConfirmUpgrade}
                    className="w-full text-xs font-bold h-11 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white border-0 shadow-lg shadow-orange-500/20"
                  >
                    Confirm & Upgrade
                  </Button>
                  <Button
                    onClick={() => setUpgradeTargetPlan(null)}
                    variant="ghost"
                    className="w-full text-xs font-semibold h-10 text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </Button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── Upgrading Loading Dialog ── */}
        <AnimatePresence>
          {isUpgrading && (
            <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 bg-background/80 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-xs rounded-2xl border border-border/50 bg-card p-6 shadow-2xl flex flex-col items-center justify-center space-y-4"
              >
                <Loader2 className="h-8 w-8 text-primary animate-spin" />
                <p className="text-xs font-semibold text-muted-foreground text-center">Preparing checkout for your new plan...</p>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── Cancellation Modal ── */}
        <AnimatePresence>
          {showCancelModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/70 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-2xl"
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-red-500/5 to-transparent" />
                <div className="relative p-6 space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/20">
                      <AlertTriangle className="h-5 w-5 text-red-400" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold">Cancel Subscription</h3>
                      <p className="text-xs text-muted-foreground">This action will affect your account benefits</p>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground leading-relaxed bg-muted/30 rounded-xl p-4 border border-border/40">
                    Standard cancellation preserves access to premium benefits until the end of your billing cycle.
                    Immediate cancellation terminates access right now.
                  </p>

                  <div className="flex flex-col gap-2.5">
                    <Button
                      onClick={() => handleCancelSubscription(false)}
                      disabled={cancelMutation.isPending}
                      variant="outline"
                      className="w-full text-xs font-semibold justify-start h-11"
                    >
                      {cancelMutation.isPending && !cancelMutation.variables?.force && (
                        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                      )}
                      <CheckCircle2 className="h-4 w-4 mr-2 text-muted-foreground" />
                      Cancel at end of billing cycle
                    </Button>
                    <Button
                      onClick={() => handleCancelSubscription(true)}
                      disabled={cancelMutation.isPending}
                      variant="destructive"
                      className="w-full text-xs font-semibold justify-start h-11"
                    >
                      {cancelMutation.isPending && cancelMutation.variables?.force && (
                        <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                      )}
                      <XCircle className="h-4 w-4 mr-2" />
                      Terminate immediately
                    </Button>
                    <Button
                      onClick={() => setShowCancelModal(false)}
                      disabled={cancelMutation.isPending}
                      variant="ghost"
                      className="w-full text-xs font-semibold h-10 text-muted-foreground hover:text-foreground"
                    >
                      Keep my subscription
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── Success Dialog ── */}
        <AnimatePresence>
          {successMessage && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/70 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-2xl p-6 space-y-4 font-sans"
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent" />
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Success</h3>
                    <p className="text-xs text-muted-foreground">Action completed successfully</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed bg-muted/30 rounded-xl p-4 border border-border/40">
                  {successMessage}
                </p>
                <Button
                  onClick={() => setSuccessMessage(null)}
                  className="w-full text-xs font-semibold h-10 bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Close
                </Button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── Error Dialog ── */}
        <AnimatePresence>
          {errorMessage && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/70 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                className="relative w-full max-w-md overflow-hidden rounded-2xl border bg-card shadow-2xl p-6 space-y-4 font-sans"
              >
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-red-500/5 to-transparent" />
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/20">
                    <AlertTriangle className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Error</h3>
                    <p className="text-xs text-muted-foreground">An error occurred</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed bg-muted/30 rounded-xl p-4 border border-border/40">
                  {errorMessage}
                </p>
                <Button
                  onClick={() => setErrorMessage(null)}
                  className="w-full text-xs font-semibold h-10 bg-red-600 hover:bg-red-500 text-white"
                >
                  Close
                </Button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}


