"use client";

import { useState, useMemo } from "react";
import { AreaChart as RechartsAreaChart, Area, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Mail,
  Check,
  Copy,
  Sparkles,
  Cpu,
  Trash2,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  BarChart2,
  Lock,
  ChevronLeft,
  ChevronRight,
  ShieldOff,
  InboxIcon,
  Pencil,
  X,
} from "lucide-react";
import { useSidebarProject } from "@/components/layout/sidebar";
import {
  useEmailConfig,
  useUpdateEmailConfig,
  useDeleteEmailConfig,
  useCheckEmailDeliverability,
  useEmailStats,
  useEmailLogs,
} from "@/lib/queries/email";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ApiError } from "@/lib/api";

// ─── Clipboard Copy Helper ──────────────────────────────────────────────────

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-6 w-6 text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
      onClick={handleCopy}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
    </Button>
  );
}

// ─── DNS Record Row ──────────────────────────────────────────────────────────

interface DnsRecord {
  type: "TXT" | "MX";
  host: string;
  value: string;
  priority?: number; // MX only
  status: boolean;
}

function DnsRecordRow({ record, domain }: { record: DnsRecord; domain: string }) {
  const hostVal = record.host === "@" ? domain : `${record.host}.${domain}`;
  return (
    <tr className="border-b border-border/40 text-xs hover:bg-muted/10 transition-colors">
      {/* Type */}
      <td className="py-2.5 px-3 font-mono font-bold text-indigo-400 w-16">{record.type}</td>

      {/* Host / Name */}
      <td className="py-2.5 px-3 font-mono text-muted-foreground max-w-[150px] truncate">
        <div className="flex items-center justify-between gap-1">
          <span className="truncate">{record.host}</span>
          <CopyButton text={hostVal} />
        </div>
      </td>

      {/* Value / Target */}
      <td className="py-2.5 px-3 font-mono text-muted-foreground max-w-[300px]">
        {record.type === "MX" && record.priority !== undefined ? (
          <div className="flex items-center gap-2">
            {/* Priority badge */}
            <div className="flex flex-col items-center shrink-0">
              <span className="text-[9px] uppercase tracking-wider text-muted-foreground/50 font-semibold leading-none mb-0.5">Priority</span>
              <span className="inline-flex items-center justify-center rounded border border-indigo-500/30 bg-indigo-500/10 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-indigo-400">
                {record.priority}
              </span>
            </div>
            {/* Server hostname */}
            <div className="flex items-center gap-1 min-w-0 flex-1">
              <span className="truncate">{record.value}</span>
              <CopyButton text={record.value} />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-1">
            <span className="truncate">{record.value}</span>
            <CopyButton text={record.value} />
          </div>
        )}
      </td>

      {/* Status */}
      <td className="py-2.5 px-3 text-right">
        {record.status ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-green-500/30 bg-green-500/15 px-2 py-0.5 text-[10px] font-medium text-green-400">
            <CheckCircle2 className="h-2.5 w-2.5" /> Verified
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-yellow-500/30 bg-yellow-500/15 px-2 py-0.5 text-[10px] font-medium text-yellow-400">
            <AlertTriangle className="h-2.5 w-2.5" /> Pending
          </span>
        )}
      </td>
    </tr>
  );
}

// ─── Deliverability Trend Chart ──────────────────────────────────────────────

function DeliveryChart({ data }: { data: { label: string; delivered: number; bounced: number }[] }) {
  const chartConfig = {
    delivered: {
      label: "Delivered",
      color: "hsl(142.1 76.2% 36.3%)",
    },
    bounced: {
      label: "Bounced",
      color: "hsl(346.8 77.2% 49.8%)",
    },
  } satisfies ChartConfig;

  return (
    <div className="h-[280px] w-full mt-2">
      <ChartContainer config={chartConfig} className="h-full w-full aspect-auto">
        <RechartsAreaChart
          data={data}
          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
        >
          <defs>
            <linearGradient id="deliveredGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-delivered)" stopOpacity={0.2} />
              <stop offset="95%" stopColor="var(--color-delivered)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="bouncedGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--color-bounced)" stopOpacity={0.2} />
              <stop offset="95%" stopColor="var(--color-bounced)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" className="stroke-muted/20" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            className="text-[10px] fill-muted-foreground font-medium"
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            allowDecimals={false}
            className="text-[10px] fill-muted-foreground font-mono"
          />
          <ChartTooltip
            cursor={{ stroke: "rgba(255,255,255,0.1)", strokeWidth: 1 }}
            content={<ChartTooltipContent />}
          />
          <Area
            type="monotone"
            dataKey="delivered"
            stroke="var(--color-delivered)"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#deliveredGlow)"
            stackId="1"
          />
          <Area
            type="monotone"
            dataKey="bounced"
            stroke="var(--color-bounced)"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#bouncedGlow)"
            stackId="2"
          />
        </RechartsAreaChart>
      </ChartContainer>
    </div>
  );
}

// ─── Plan Gate Card ───────────────────────────────────────────────────────────

function PlanGateCard() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center py-16">
      <Card className="max-w-md w-full relative overflow-hidden border-yellow-500/20">
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent pointer-events-none" />
        <CardHeader className="text-center pb-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-500/15 mb-4">
            <ShieldOff className="h-6 w-6 text-yellow-400" />
          </div>
          <CardTitle className="text-xl">Plan Upgrade Required</CardTitle>
          <CardDescription className="text-sm">
            Email Deliverability is available on Starter and above plans. Upgrade to configure custom
            email domains, monitor DNS records, and get AI-powered optimization recommendations.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 text-center">
          <Button
            className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-medium"
            onClick={() => (window.location.href = "/dashboard/billing")}
          >
            <Sparkles className="h-4 w-4 mr-1.5" />
            View Plans & Upgrade
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function EmailDeliverabilityPage() {
  const { currentProject } = useSidebarProject();
  const projectId = currentProject?.id ?? null;

  const { data: config, isLoading: configLoading, error: configError } = useEmailConfig(projectId);

  // Plan gate: backend returns 403 when aiEmailOptEnabled = false
  const isPlanGated = configError instanceof ApiError && configError.status === 403;

  const updateConfig = useUpdateEmailConfig(projectId);
  const deleteConfig = useDeleteEmailConfig(projectId);
  const checkDeliverability = useCheckEmailDeliverability(projectId);

  // Stats and logs — only fetch when config exists
  const configExists = !!config;
  const { data: statsData, isLoading: statsLoading } = useEmailStats(projectId, configExists);
  const { data: logsData, isLoading: logsLoading } = useEmailLogs(projectId, configExists);

  const [inputDomain, setInputDomain] = useState("");
  const [logsPage, setLogsPage] = useState(1);

  // Remove / change-domain UI state
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [changingDomain, setChangingDomain] = useState(false);
  const [newDomain, setNewDomain] = useState("");

  const handleDelete = async () => {
    setDeleteError(null);
    if (!confirm("Are you sure you want to remove this sending domain? All settings will be deleted.")) return;
    try {
      await deleteConfig.mutateAsync();
    } catch (err: any) {
      setDeleteError(err?.message ?? "Failed to remove domain. Please try again.");
    }
  };

  const handleChangeDomain = async () => {
    if (!newDomain.trim()) return;
    setDeleteError(null);
    try {
      await updateConfig.mutateAsync({ domain: newDomain.trim() });
      setChangingDomain(false);
      setNewDomain("");
    } catch (err: any) {
      setDeleteError(err?.message ?? "Failed to update domain. Please try again.");
    }
  };

  // Simulation fields state
  const [simFields, setSimFields] = useState({
    spfVerified: false,
    dkimVerified: false,
    dmarcVerified: false,
    mxVerified: false,
    deliveryRate: "98.8",
    bounceRate: "1.2",
    complaintRate: "0.01",
  });

  const [lastConfigId, setLastConfigId] = useState<string | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<any>(null);

  if (config && (config.id !== lastConfigId || config.updatedAt !== lastUpdatedAt)) {
    setLastConfigId(config.id);
    setLastUpdatedAt(config.updatedAt);
    setSimFields({
      spfVerified: !!config.spfVerified,
      dkimVerified: !!config.dkimVerified,
      dmarcVerified: !!config.dmarcVerified,
      mxVerified: !!config.mxVerified,
      deliveryRate: ((config.deliveryRate ?? 0.988) * 100).toFixed(1),
      bounceRate: ((config.bounceRate ?? 0.012) * 100).toFixed(1),
      complaintRate: ((config.complaintRate ?? 0.0001) * 100).toFixed(2),
    });
  }

  const handleSaveSimulation = async () => {
    try {
      await updateConfig.mutateAsync({
        spfVerified: simFields.spfVerified,
        dkimVerified: simFields.dkimVerified,
        dmarcVerified: simFields.dmarcVerified,
        mxVerified: simFields.mxVerified,
        deliveryRate: parseFloat(simFields.deliveryRate) / 100,
        bounceRate: parseFloat(simFields.bounceRate) / 100,
        complaintRate: parseFloat(simFields.complaintRate) / 100,
      });
    } catch (err) {
      console.error("Failed to save simulation settings:", err);
    }
  };

  // Parse AI recommendations
  const recommendations = useMemo(() => {
    if (!config?.aiRecommendations) return [
      "Configure DMARC reporting to monitor unauthorized usage of your domain.",
      "Ensure bounce rates remain below 2.0% to maintain high mailbox provider trust.",
      "Remove old/invalid recipient addresses proactively to optimize delivery rates.",
      "Ensure sending IP and domain match TLS certificates (automatic on Edge Platform).",
    ];
    try {
      return JSON.parse(config.aiRecommendations) as string[];
    } catch {
      return [config.aiRecommendations];
    }
  }, [config?.aiRecommendations]);

  // DNS records checklist values
  const dnsRecords: DnsRecord[] = useMemo(() => {
    if (!config) return [];
    return [
      {
        type: "TXT",
        host: "@",
        value: "v=spf1 include:edgewrap.pro ~all",
        status: config.spfVerified,
      },
      {
        type: "TXT",
        host: "ep._domainkey",
        value: "k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAv1r6T9g6fB4vM6bK5Y3Dp9e2Z3kX4c5v6B7n8M9q0P1r2s3t4u5v6w7x8y9z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X4Y5Z6a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6u7v8w9x0y1z2A3B4C5D6E7F8G9H0I1J2K3L4M5N6O7P8Q9R0S1T2U3V4W5X6Y7Z8a9b0c1d2e3f4g5h6i7j8k9l0m1n2o3p4q5r6s7t8u9v0w1x2y3z4A5B6C7D8E9F0G1H2I3",
        status: config.dkimVerified,
      },
      {
        type: "TXT",
        host: "_dmarc",
        value: `v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@${config.domain}`,
        status: config.dmarcVerified,
      },
      {
        type: "MX",
        host: "@",
        value: "server.edgewrap.pro",
        priority: 10,
        status: config.mxVerified,
      },
    ];
  }, [config]);

  // Chart data from backend stats (real, no Math.random)
  const chartData = useMemo(() => statsData?.days ?? [], [statsData]);

  // Real dispatch logs from backend
  const logs = useMemo(() => logsData?.data ?? [], [logsData]);
  const totalLogsPages = Math.max(1, Math.ceil((logsData?.meta?.total ?? 0) / 5));
  const currentLogs = useMemo(() => {
    const offset = (logsPage - 1) * 5;
    return logs.slice(offset, offset + 5);
  }, [logs, logsPage]);

  // Verified status
  const isVerified = config
    ? config.spfVerified && config.dkimVerified && config.dmarcVerified && config.mxVerified
    : false;

  if (!projectId) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground p-6">
        <Mail className="h-12 w-12 opacity-20" />
        <p className="text-sm">Select a project to view email deliverability settings.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/80 px-6 py-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10">
            <Mail className="h-5 w-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">Email Deliverability</h1>
            <p className="text-xs text-muted-foreground">Domain credentials, SPF/DKIM verification &amp; reputation insights</p>
          </div>
        </div>
        {config && (
          <div className={cn("flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
            isVerified
              ? "border-green-500/30 bg-green-500/10 text-green-400"
              : "border-yellow-500/30 bg-yellow-500/10 text-yellow-400"
          )}>
            <span className={cn("h-1.5 w-1.5 rounded-full", isVerified ? "bg-green-400 animate-pulse" : "bg-yellow-400")} />
            {isVerified ? "Verified" : "Verification Pending"}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-6 p-6">
        {configLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20 w-full" />)}
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Skeleton className="h-[400px] w-full" />
              <Skeleton className="h-[400px] w-full" />
            </div>
          </div>
        ) : isPlanGated ? (
          <PlanGateCard />
        ) : !config ? (
          /* Domain Setup Required state */
          <div className="flex flex-1 flex-col items-center justify-center py-16">
            <Card className="max-w-md w-full relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
              <CardHeader className="text-center pb-2">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/15 mb-4 text-indigo-400">
                  <Mail className="h-6 w-6" />
                </div>
                <CardTitle className="text-xl">Configure Custom Email Domain</CardTitle>
                <CardDescription className="text-sm">
                  Send transaction-related alerts &amp; platform notifications from your own custom subdomain.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-1.5">
                  <Label htmlFor="domain-input">Sending Domain / Subdomain</Label>
                  <Input
                    id="domain-input"
                    placeholder="e.g. mail.yourcompany.com"
                    value={inputDomain}
                    onChange={(e) => setInputDomain(e.target.value)}
                    disabled={updateConfig.isPending}
                    className="h-10 text-sm"
                  />
                  <p className="text-[10px] text-muted-foreground leading-normal">
                    We support custom subdomains. You will need DNS access to configure SPF, DKIM, and DMARC text records.
                  </p>
                </div>
                <Button
                  id="email-setup-domain"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium h-10 transition-all gap-1.5"
                  disabled={!inputDomain.trim() || updateConfig.isPending}
                  onClick={() => updateConfig.mutate({ domain: inputDomain.trim() })}
                >
                  {updateConfig.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                  Set Up Custom Domain
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          /* Active Dashboard state */
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Card className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" /> Deliverability Score
                  </div>
                  <div className="text-3xl font-bold tabular-nums">
                    {config.reputationScore ?? 100}
                    <span className="text-xs text-muted-foreground font-normal ml-0.5">/100</span>
                  </div>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent pointer-events-none" />
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-400" /> Delivery Rate
                  </div>
                  <div className="text-3xl font-bold tabular-nums text-green-400">
                    {((config.deliveryRate ?? 0) * 100).toFixed(2)}%
                  </div>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent pointer-events-none" />
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <XCircle className="h-3.5 w-3.5 text-red-400" /> Bounce Rate
                  </div>
                  <div className="text-3xl font-bold tabular-nums text-red-400">
                    {((config.bounceRate ?? 0) * 100).toFixed(2)}%
                  </div>
                </CardContent>
              </Card>

              <Card className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/5 to-transparent pointer-events-none" />
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                    <AlertTriangle className="h-3.5 w-3.5 text-yellow-400" /> Spam Score
                  </div>
                  <div className="text-3xl font-bold tabular-nums text-yellow-400">
                    {(config.spamScore ?? 0).toFixed(1)}
                    <span className="text-xs text-muted-foreground font-normal ml-0.5">/10</span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Config & DNS Setup + AI Recommendations Side-by-side */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

              {/* DNS Verification Panel */}
              <Card className="flex flex-col">
                <CardHeader className="border-b pb-3 space-y-0">
                  <div className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2 text-sm">
                      <Cpu className="h-4 w-4 text-indigo-400" /> DNS Configuration Checklist
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button
                        id="email-check-records"
                        variant="outline" size="sm"
                        className="gap-1 text-xs h-7"
                        disabled={checkDeliverability.isPending}
                        onClick={() => checkDeliverability.mutate()}
                      >
                        {checkDeliverability.isPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RefreshCw className="h-3.5 w-3.5" />
                        )}
                        Verify Records
                      </Button>
                      <Button
                        id="email-delete-config"
                        variant="ghost" size="sm"
                        className="gap-1 text-xs text-red-400 hover:text-red-300 hover:bg-red-500/10 h-7"
                        disabled={deleteConfig.isPending}
                        onClick={handleDelete}
                      >
                        {deleteConfig.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        Remove
                      </Button>
                    </div>
                  </div>

                  {/* Domain row — view or edit inline */}
                  {changingDomain ? (
                    <div className="flex items-center gap-2 mt-2">
                      <Input
                        id="change-domain-input"
                        autoFocus
                        placeholder="e.g. mail.yourcompany.com"
                        value={newDomain}
                        onChange={(e) => setNewDomain(e.target.value)}
                        className="h-7 text-xs flex-1"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleChangeDomain();
                          if (e.key === "Escape") { setChangingDomain(false); setNewDomain(""); }
                        }}
                      />
                      <Button
                        size="sm" className="h-7 text-xs px-3 bg-indigo-600 hover:bg-indigo-500 text-white"
                        disabled={!newDomain.trim() || updateConfig.isPending}
                        onClick={handleChangeDomain}
                      >
                        {updateConfig.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
                      </Button>
                      <Button
                        size="sm" variant="ghost" className="h-7 w-7 p-0 text-muted-foreground"
                        onClick={() => { setChangingDomain(false); setNewDomain(""); }}
                      >
                        <X className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-xs text-muted-foreground">Sending domain:</span>
                      <strong className="text-xs text-foreground">{config.domain || <span className="text-yellow-400 italic">not set</span>}</strong>
                      <button
                        className="ml-0.5 text-muted-foreground hover:text-indigo-400 transition-colors"
                        title="Change domain"
                        onClick={() => { setNewDomain(config.domain ?? ""); setChangingDomain(true); setDeleteError(null); }}
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                    </div>
                  )}

                  {/* Error banner */}
                  {deleteError && (
                    <div className="mt-2 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400 flex items-center justify-between gap-2">
                      <span>{deleteError}</span>
                      <button onClick={() => setDeleteError(null)} className="shrink-0 text-red-400/60 hover:text-red-400">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </CardHeader>
                <CardContent className="p-0 overflow-x-auto flex-1">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border/60 bg-muted/30 text-[10px] text-muted-foreground uppercase font-bold text-left">
                        <th className="py-2 px-3 font-semibold">Type</th>
                        <th className="py-2 px-3 font-semibold">Host / Name</th>
                        <th className="py-2 px-3 font-semibold">Value / Target</th>
                        <th className="py-2 px-3 font-semibold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dnsRecords.map((r, idx) => (
                        <DnsRecordRow key={idx} record={r} domain={config.domain} />
                      ))}
                    </tbody>
                  </table>
                  {config.lastDnsCheckAt && (
                    <div className="px-4 py-2.5 bg-muted/20 border-t text-[10px] text-muted-foreground flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Last checked: {new Date(config.lastDnsCheckAt).toLocaleString()}
                      </span>
                      {!isVerified && (
                        <span className="text-yellow-400 font-medium">Please add missing values in your DNS manager.</span>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* AI Recommendations panel */}
              <Card className="flex flex-col">
                <CardHeader className="border-b pb-3">
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <Sparkles className="h-4 w-4 text-indigo-400" /> AI Optimization Feed
                  </CardTitle>
                  <CardDescription className="text-xs">Actionable advice to improve sender trust scores</CardDescription>
                </CardHeader>
                <CardContent className="pt-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    {recommendations.map((rec, i) => (
                      <div key={i} className="flex gap-2.5 items-start text-xs leading-normal">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-indigo-500/10 mt-0.5">
                          <Sparkles className="h-3 w-3 text-indigo-400" />
                        </div>
                        <div className="flex-1">
                          <p className="text-muted-foreground">{rec}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4 mt-6 text-[10px] text-muted-foreground leading-normal flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-indigo-400" />
                    Deliverability recommendations are continuously analyzed using domain feedback loop telemetry.
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Simulation Controls Panel */}
            <Card className="relative overflow-hidden border-indigo-500/20 bg-background/50 backdrop-blur-md">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none" />
              <CardHeader className="border-b pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Sparkles className="h-4 w-4 text-indigo-400" /> Simulation &amp; Testing Controls
                </CardTitle>
                <CardDescription className="text-xs">
                  Manually adjust DNS record statuses and email delivery rates to test AI reputation scoring and optimization recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* DNS record switches */}
                  <div className="space-y-3">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">DNS Verification Toggles</Label>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { key: "spfVerified", label: "SPF Record" },
                        { key: "dkimVerified", label: "DKIM Record" },
                        { key: "dmarcVerified", label: "DMARC Record" },
                        { key: "mxVerified", label: "MX Record" }
                      ].map((item) => (
                        <label
                          key={item.key}
                          className={cn(
                            "flex items-center justify-between p-3 rounded-lg border text-xs cursor-pointer transition-all duration-200 hover:bg-muted/10",
                            simFields[item.key as keyof typeof simFields]
                              ? "border-green-500/30 bg-green-500/5 text-green-400 font-medium"
                              : "border-border/60 bg-muted/5 text-muted-foreground"
                          )}
                        >
                          <span>{item.label}</span>
                          <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-border bg-background text-indigo-600 focus:ring-indigo-500 transition-all duration-200"
                            checked={!!simFields[item.key as keyof typeof simFields]}
                            onChange={(e) => setSimFields((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                          />
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Sending stats inputs */}
                  <div className="space-y-3">
                    <Label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Simulated Traffic Statistics</Label>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="delivery-rate-input" className="text-[11px] text-muted-foreground">Delivery Rate (%)</Label>
                        <Input
                          id="delivery-rate-input"
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          className="h-9 text-xs transition-all duration-200 focus:border-indigo-500 focus:ring-indigo-500"
                          value={simFields.deliveryRate}
                          onChange={(e) => setSimFields((prev) => ({ ...prev, deliveryRate: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="bounce-rate-input" className="text-[11px] text-muted-foreground">Bounce Rate (%)</Label>
                        <Input
                          id="bounce-rate-input"
                          type="number"
                          step="0.1"
                          min="0"
                          max="100"
                          className="h-9 text-xs transition-all duration-200 focus:border-indigo-500 focus:ring-indigo-500"
                          value={simFields.bounceRate}
                          onChange={(e) => setSimFields((prev) => ({ ...prev, bounceRate: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="complaint-rate-input" className="text-[11px] text-muted-foreground">Complaint Rate (%)</Label>
                        <Input
                          id="complaint-rate-input"
                          type="number"
                          step="0.01"
                          min="0"
                          max="100"
                          className="h-9 text-xs transition-all duration-200 focus:border-indigo-500 focus:ring-indigo-500"
                          value={simFields.complaintRate}
                          onChange={(e) => setSimFields((prev) => ({ ...prev, complaintRate: e.target.value }))}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    id="save-simulation-settings"
                    className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)] hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] active:scale-98 transition-all duration-300 font-medium h-9 text-xs gap-1.5 px-5 rounded-md"
                    disabled={updateConfig.isPending || checkDeliverability.isPending}
                    onClick={handleSaveSimulation}
                  >
                    {updateConfig.isPending || checkDeliverability.isPending ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Running AI Check...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" /> Apply &amp; Analyze Configuration
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Trend Chart — real data from /email/stats */}
            <Card className="flex flex-col">
              <CardHeader className="border-b pb-3 flex flex-row items-center justify-between space-y-0">
                <div>
                  <CardTitle className="flex items-center gap-2 text-sm">
                    <BarChart2 className="h-4 w-4 text-indigo-400" /> Deliverability Trend
                  </CardTitle>
                  <CardDescription className="text-xs">14-day delivery rate projection based on current configuration</CardDescription>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-green-500" /> Delivered
                  </div>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-red-500" /> Bounced
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {statsLoading ? (
                  <Skeleton className="h-[280px] w-full" />
                ) : chartData.length > 0 ? (
                  <DeliveryChart data={chartData} />
                ) : (
                  <div className="flex flex-col items-center justify-center h-[280px] gap-2 text-muted-foreground">
                    <BarChart2 className="h-8 w-8 opacity-20" />
                    <p className="text-xs">No trend data available yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Email Dispatch Logs — real data from /email/logs */}
            <Card>
              <CardHeader className="border-b pb-3">
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Clock className="h-4 w-4 text-indigo-400" /> Transactional Dispatches
                </CardTitle>
                <CardDescription className="text-xs">Recent dispatches sent through the global proxy layer</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {logsLoading ? (
                  <div className="divide-y divide-border/40">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="px-4 py-3">
                        <Skeleton className="h-4 w-full" />
                      </div>
                    ))}
                  </div>
                ) : currentLogs.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-14 gap-3 text-muted-foreground">
                    <InboxIcon className="h-8 w-8 opacity-20" />
                    <p className="text-xs text-center max-w-xs">
                      No dispatch log history available yet. Logs will appear here once your domain is verified and transactional emails begin routing through the platform.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="divide-y divide-border/40">
                      {currentLogs.map((log) => (
                        <div key={log.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3 text-xs hover:bg-muted/30 transition-colors">
                          <span className="font-mono text-muted-foreground w-20 shrink-0">
                            {new Date(log.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                          </span>
                          <span className="font-medium text-foreground w-36 shrink-0 truncate">
                            {log.type}
                          </span>
                          <span className="font-mono text-muted-foreground truncate flex-1 min-w-[120px]">
                            {log.recipient}
                          </span>
                          {log.size && (
                            <span className="font-mono text-muted-foreground/60 w-16 text-right">
                              {log.size}
                            </span>
                          )}
                          <span className="w-24 text-right">
                            {log.status === "delivered" ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-green-500/20 bg-green-500/10 px-2 py-0.5 text-[10px] font-medium text-green-400">
                                Delivered
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-400">
                                Bounced
                              </span>
                            )}
                          </span>
                        </div>
                      ))}
                    </div>
                    {totalLogsPages > 1 && (
                      <div className="flex items-center justify-between border-t px-4 py-3">
                        <span className="text-xs text-muted-foreground">Page {logsPage} of {totalLogsPages}</span>
                        <div className="flex items-center gap-1">
                          <Button id="email-logs-prev" variant="outline" size="sm" className="h-7 gap-1 text-xs"
                            onClick={() => setLogsPage((p) => Math.max(1, p - 1))} disabled={logsPage === 1}>
                            <ChevronLeft className="h-3 w-3" /> Prev
                          </Button>
                          <Button id="email-logs-next" variant="outline" size="sm" className="h-7 gap-1 text-xs"
                            onClick={() => setLogsPage((p) => Math.min(totalLogsPages, p + 1))} disabled={logsPage === totalLogsPages}>
                            Next <ChevronRight className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}
