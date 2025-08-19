"use client";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { env } from "@/lib/env";

async function checkHealth(): Promise<boolean> {
  const res = await fetch(`${env.apiUrl}/healthz`, { cache: "no-store" });
  if (!res.ok) throw new Error("down");
  const data = await res.json();
  return data?.status === "ok";
}

export default function BackendHealth() {
  const { data, isLoading, isError, dataUpdatedAt } = useQuery({
    queryKey: ["healthz"],
    queryFn: checkHealth,
    refetchInterval: 15000,
  });

  return (
    <div className="flex items-center gap-2">
      {isLoading ? (
        <Badge variant="secondary">Backend: …</Badge>
      ) : isError || data !== true ? (
        <Badge variant="destructive">Backend: Down</Badge>
      ) : (
        <Badge>Backend: OK</Badge>
      )}
      {dataUpdatedAt ? (
        <span className="text-xs text-muted-foreground">
          · checked {Math.round((Date.now() - dataUpdatedAt) / 1000)}s ago
        </span>
      ) : null}
    </div>
  );
}
