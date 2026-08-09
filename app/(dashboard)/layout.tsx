"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getToken } from "@/lib/api";
import { Sidebar } from "@/components/layout/sidebar";
import { useMe } from "@/lib/queries/auth";
import { useProjects } from "@/lib/queries/projects";
import { Loader2 } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!getToken()) {
      router.replace("/login");
    }
  }, [router]);

  const hasToken = mounted && !!getToken();

  const { data: user, isLoading: userLoading } = useMe();
  const { data: projects, isLoading: projectsLoading } = useProjects({
    enabled: hasToken && user?.emailVerified !== false,
  });

  // Redirect if user email is not verified
  useEffect(() => {
    if (!hasToken || userLoading) return;

    if (user && user.emailVerified === false) {
      router.replace(`/verify-email${user.email ? `?email=${encodeURIComponent(user.email)}` : ""}`);
    }
  }, [user, userLoading, hasToken, router]);

  useEffect(() => {
    if (!hasToken || projectsLoading || userLoading || user?.emailVerified === false) return;

    const projectCount = projects?.length ?? 0;
    if (projectCount === 0 && pathname !== "/onboarding") {
      router.replace("/onboarding");
    }
  }, [projects, projectsLoading, userLoading, user, pathname, router, hasToken]);

  // If not mounted yet (SSR) or has no token, render a placeholder/loader to prevent hydration mismatch
  if (!mounted || !getToken()) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (userLoading || (user?.emailVerified !== false && projectsLoading)) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return <Sidebar>{children}</Sidebar>;
}


