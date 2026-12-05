import { createServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "./client";

/**
 * Which "Continue with …" buttons actually work on this deployment.
 *
 * - Google: VerityX's own Google OAuth client (GOOGLE_CLIENT_ID/SECRET).
 * - Broker (Grok Google / X): only with a per-app GROK_AUTH_CLIENT_ID, or inside
 *   the Grok live preview (*.grok-sandbox.com), where the shared preview client
 *   is accepted. Anywhere else those buttons dead-end, so they are not shown.
 */
const fetchSignInMethods = createServerFn({ method: "GET" }).handler(async () => {
  const { googleSignInConfigured, brokerSignInConfigured } = await import("./server");
  return { google: googleSignInConfigured, broker: brokerSignInConfigured };
});

export type SignInMethod = { key: string; label: string };

function inGrokPreview(): boolean {
  return typeof window !== "undefined" && window.location.hostname.endsWith(".grok-sandbox.com");
}

/** Sign-in buttons to render. Empty while loading or when none are available. */
export function useSignInMethods(): SignInMethod[] {
  const q = useQuery({
    queryKey: ["auth", "sign-in-methods"],
    queryFn: () => fetchSignInMethods(),
    staleTime: Infinity,
    retry: 1,
    enabled: authEnabled && typeof window !== "undefined",
  });
  if (!authEnabled || !q.data) return [];
  const methods: SignInMethod[] = [];
  if (q.data.google) methods.push({ key: "google", label: "Google" });
  if (q.data.broker || inGrokPreview()) {
    for (const p of GROK_PROVIDERS) {
      // Own Google client wins; don't show two Google buttons.
      if (q.data.google && p.idp === "google") continue;
      methods.push({ key: p.providerId, label: p.label });
    }
  }
  return methods;
}

/** Start sign-in with a method from `useSignInMethods()`. Redirects on success. */
export async function startSignIn(
  key: string,
  opts: { callbackURL: string; errorCallbackURL: string },
): Promise<void> {
  if (key === "google") {
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: opts.callbackURL,
      errorCallbackURL: opts.errorCallbackURL,
    });
    if (error) throw new Error(error.message ?? "Google sign-in failed");
    return;
  }
  await signIn(key, opts);
}
