"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCreateProject, useProjects } from "@/lib/queries/projects";
import { useSubscription, usePlans } from "@/lib/queries/billing";
import { useMe } from "@/lib/queries/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Loader2, FolderPlus, AlertTriangle, Sparkles, ArrowLeft } from "lucide-react";

export default function OnboardingPage() {
  const router = useRouter();
  const createProject = useCreateProject();
  const { data: user } = useMe();
  const { data: projects } = useProjects();
  const { data: plansData } = usePlans();
  const { data: subData } = useSubscription();

  const [name, setName] = useState("");
  const [originUrl, setOriginUrl] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Active plan & projects limit check
  const activePlanList = Array.isArray(plansData) ? plansData : (plansData as any)?.data ?? [];
  const userPlanId = subData?.plan?.id || subData?.subscription?.planId || (user as any)?.planId || "free";
  const activePlan = activePlanList.find((p: any) => p.id === userPlanId) ||
                     activePlanList.find((p: any) => p.id === "free") ||
                     { projectsLimit: 3, name: "Free" };

  const maxProjectsLimit = activePlan?.projectsLimit ?? 3;
  const currentProjectCount = projects?.length ?? 0;
  const isLimitReached = currentProjectCount >= maxProjectsLimit;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (isLimitReached) {
      setError(`Your current plan allows up to ${maxProjectsLimit} active projects. Please upgrade your plan.`);
      return;
    }

    try {
      await createProject.mutateAsync({
        name,
        originUrl: originUrl || undefined,
        description: description || undefined,
      });
      router.push("/dashboard");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center bg-background px-4 py-12 relative">
      {currentProjectCount > 0 && (
        <div className="absolute top-6 left-6">
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="text-xs flex items-center gap-1.5">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      )}

      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-card">
          <FolderPlus className="h-6 w-6 text-foreground" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {currentProjectCount === 0 ? "Create your first project" : "Create a new project"}
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          A project represents an API or service you want to protect and accelerate at the edge.
        </p>
      </div>

      <Card className="w-full max-w-md border-border">
        <CardContent className="pt-6">
          {/* Project limit reached alert card */}
          {isLimitReached && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3 mb-5">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs">
                  <h4 className="font-bold text-amber-300 text-sm">Project Limit Reached</h4>
                  <p className="text-amber-200/90 leading-relaxed">
                    Your current plan (<strong className="text-white font-semibold">{activePlan?.name || "Free"}</strong>) allows up to{" "}
                    <strong className="text-white font-semibold">{maxProjectsLimit} active projects</strong>. You currently have{" "}
                    <strong className="text-white font-semibold">{currentProjectCount}</strong> project{currentProjectCount === 1 ? "" : "s"}.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1 border-t border-amber-500/20">
                <Link href="/pricing" className="w-full">
                  <Button
                    type="button"
                    size="sm"
                    className="w-full bg-orange-500 hover:bg-orange-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Upgrade Plan to Create More Projects
                  </Button>
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="project-name">Project name *</Label>
              <Input
                id="project-name"
                type="text"
                placeholder="my-api"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLimitReached}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="origin-url">Origin URL</Label>
              <Input
                id="origin-url"
                type="url"
                placeholder="https://api.example.com"
                value={originUrl}
                onChange={(e) => setOriginUrl(e.target.value)}
                disabled={isLimitReached}
              />
              <p className="text-xs text-muted-foreground">
                The upstream API server requests will be forwarded to.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                type="text"
                placeholder="Optional description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isLimitReached}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={createProject.isPending || !name || isLimitReached}
            >
              {createProject.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating…
                </>
              ) : isLimitReached ? (
                "Project Limit Reached — Upgrade Plan"
              ) : (
                "Create project"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
