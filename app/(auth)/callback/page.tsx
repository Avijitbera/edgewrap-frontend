"use client";

import { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { setToken } from "@/lib/api";
import { Loader2 } from "lucide-react";

function CallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const qc = useQueryClient();

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    setToken(token);

    // Fetch projects to determine where to redirect (dashboard vs onboarding)
    qc.fetchQuery({
      queryKey: ["projects"],
      queryFn: async () => {
        const { apiFetch } = await import("@/lib/api");
        const res = await apiFetch<any>("/projects");
        return Array.isArray(res) ? res : res?.data ?? [];
      },
    })
      .then((projects) => {
        if (Array.isArray(projects) && projects.length > 0) {
          router.replace("/dashboard");
        } else {
          router.replace("/onboarding");
        }
      })
      .catch(() => {
        // Fallback in case of verification fetch error
        router.replace("/dashboard");
      });
  }, [router, searchParams, qc]);

  return (
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      <p className="text-sm text-muted-foreground">Completing sign in…</p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <div className="flex h-screen w-screen items-center justify-center bg-background">
      <Suspense fallback={
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading authentication…</p>
        </div>
      }>
        <CallbackHandler />
      </Suspense>
    </div>
  );
}
