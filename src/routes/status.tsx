import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";

/**
 * Public service health. Human-readable view over the machine endpoints
 * (`/health/live`, `/health/ready`, `/api/readiness`), which stay as JSON for
 * uptime monitors. Shows only public-safe service checks — business
 * configuration (owner, Stripe, email) stays on the owner console.
 */
export const Route = createFileRoute("/status")({
  head: () => ({ meta: [{ title: "Service health · VerityX" }] }),
  component: Status,
});

type Row = { label: string; detail: string; state: "ok" | "down" | "checking" };

async function getJson(path: string): Promise<{ ok: boolean; body: Record<string, unknown> | null }> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(path, { cache: "no-store", signal: ctrl.signal });
    const body = (await r.json().catch(() => null)) as Record<string, unknown> | null;
    return { ok: r.ok, body };
  } catch {
    return { ok: false, body: null };
  } finally {
    clearTimeout(t);
  }
}

async function loadHealth() {
  const [live, ready, readiness] = await Promise.all([
    getJson("/health/live"),
    getJson("/health/ready"),
    getJson("/api/readiness"),
  ]);
  const checks = (readiness.body?.checks ?? {}) as Record<string, { ok?: boolean; note?: string }>;
  const seal = checks.sealSigning;
  const rows: Row[] = [
    {
      label: "Website and API",
      detail: live.ok && live.body?.status === "ok" ? "Responding" : "Not responding",
      state: live.ok && live.body?.status === "ok" ? "ok" : "down",
    },
    {
      label: "Database",
      detail: ready.body?.db === true ? "Reachable" : "Unreachable",
      state: ready.body?.db === true ? "ok" : "down",
    },
    {
      label: "Seal signing",
      detail: seal?.ok ? "Signing receipts with the published key" : "Unavailable",
      state: seal?.ok ? "ok" : "down",
    },
  ];
  return {
    rows,
    commit: typeof readiness.body?.commit === "string" ? (readiness.body.commit as string) : null,
    at: new Date(),
  };
}

function Status() {
  const q = useQuery({
    queryKey: ["service-health"],
    queryFn: loadHealth,
    refetchInterval: 30_000,
    retry: 0,
    enabled: typeof window !== "undefined",
  });

  const rows: Row[] =
    q.data?.rows ??
    ["Website and API", "Database", "Seal signing"].map((label) => ({ label, detail: "Checking…", state: "checking" }));
  const allOk = q.data ? q.data.rows.every((r) => r.state === "ok") : null;

  return (
    <main className="min-h-dvh overflow-x-hidden bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        <SiteNav tone="ink" />
      </div>

      <section className="mx-auto max-w-3xl px-6 pb-16 pt-8">
        <h1 className="font-display text-4xl tracking-tight sm:text-5xl">Service health</h1>
        <p className="mt-4 text-sm text-mute">
          {allOk === null
            ? "Checking services…"
            : allOk
              ? "All services are operating normally."
              : "Some services are degraded. Passport verification may be affected."}
        </p>

        <ul className="mt-8 divide-y divide-line rounded-[8px] border border-line">
          {rows.map((r) => (
            <li key={r.label} className="flex items-center justify-between gap-4 px-4 py-4">
              <span className="text-sm">{r.label}</span>
              <span
                className={`inline-flex items-center gap-2 text-sm ${
                  r.state === "ok" ? "text-ok" : r.state === "down" ? "text-bad" : "text-mute"
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    r.state === "ok" ? "bg-ok" : r.state === "down" ? "bg-bad" : "bg-mute"
                  }`}
                />
                {r.detail}
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-4 text-xs text-mute">
          {q.data
            ? `Checked ${q.data.at.toLocaleTimeString()}${q.data.commit ? ` · build ${q.data.commit}` : ""} · refreshes every 30 seconds`
            : " "}
        </p>

        <div className="mt-10 space-y-2 border-t border-line pt-6 text-sm">
          <Link to="/core" className="block text-mute hover:text-paper">
            Ledger status
          </Link>
          <a href="/health/live" className="block text-mute hover:text-paper">
            Raw health endpoint (JSON, for uptime monitors)
          </a>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
