import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export interface EmailDeliverabilityConfig {
  id: string;
  projectId: string;
  domain: string;
  spfVerified: boolean;
  dkimVerified: boolean;
  dmarcVerified: boolean;
  mxVerified: boolean;
  bounceRate: number;
  complaintRate: number;
  deliveryRate: number;
  reputationScore: number;
  spamScore: number;
  aiRecommendations: string | null; // JSON string of recommendations
  lastDnsCheckAt: string | number | null;
  createdAt: string | number;
  updatedAt: string | number;
}

export interface EmailStatsDay {
  label: string;
  delivered: number;
  bounced: number;
}

export interface EmailStats {
  days: EmailStatsDay[];
}

export interface EmailLogEntry {
  id: string;
  type: string;
  recipient: string;
  status: string;
  size?: string;
  createdAt: string | number;
}

export interface EmailLogs {
  data: EmailLogEntry[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export function useEmailConfig(projectId: string | null | undefined) {
  return useQuery<EmailDeliverabilityConfig | null>({
    queryKey: ["email-config", projectId],
    queryFn: async () => {
      try {
        return await apiFetch<EmailDeliverabilityConfig | null>(
          `/projects/${projectId}/email/config`
        );
      } catch (err: any) {
        // Plan-gate 403 — rethrow so error is accessible via query.error
        throw err;
      }
    },
    enabled: !!projectId,
    retry: false,
  });
}

export function useEmailStats(projectId: string | null | undefined, enabled: boolean) {
  return useQuery<EmailStats>({
    queryKey: ["email-stats", projectId],
    queryFn: () => apiFetch<EmailStats>(`/projects/${projectId}/email/stats`),
    enabled: !!projectId && enabled,
    staleTime: 5 * 60 * 1000, // 5 min
    retry: false,
  });
}

export function useEmailLogs(projectId: string | null | undefined, enabled: boolean) {
  return useQuery<EmailLogs>({
    queryKey: ["email-logs", projectId],
    queryFn: () => apiFetch<EmailLogs>(`/projects/${projectId}/email/logs`),
    enabled: !!projectId && enabled,
    staleTime: 60 * 1000, // 1 min
    retry: false,
  });
}

export function useUpdateEmailConfig(projectId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      domain?: string;
      spfVerified?: boolean;
      dkimVerified?: boolean;
      dmarcVerified?: boolean;
      mxVerified?: boolean;
      bounceRate?: number;
      complaintRate?: number;
      deliveryRate?: number;
    }) =>
      apiFetch<EmailDeliverabilityConfig>(`/projects/${projectId}/email/config`, {
        method: "PATCH",
        body,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["email-config", projectId] });
      qc.invalidateQueries({ queryKey: ["email-stats", projectId] });
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useDeleteEmailConfig(projectId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch(`/projects/${projectId}/email/config`, { method: "DELETE" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["email-config", projectId] });
      qc.invalidateQueries({ queryKey: ["email-stats", projectId] });
      qc.invalidateQueries({ queryKey: ["email-logs", projectId] });
      qc.invalidateQueries({ queryKey: ["projects"] });
    },
  });
}

export function useCheckEmailDeliverability(projectId: string | null | undefined) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      apiFetch(`/projects/${projectId}/email/check`, { method: "POST" }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["email-config", projectId] });
      qc.invalidateQueries({ queryKey: ["email-stats", projectId] });
    },
  });
}
