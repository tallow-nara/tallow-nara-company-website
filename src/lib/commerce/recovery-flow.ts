type CookieReader = { get(name: string): { value: string } | undefined };

const flowIdPattern = /^[\w-]{8,64}$/;

function readStoredValue(cookies: CookieReader, key: string): unknown {
  const raw = cookies.get(key)?.value;
  if (!raw) return null;
  try {
    const value = raw.startsWith("base64-") ? Buffer.from(raw.slice(7), "base64url").toString("utf8") : raw;
    return JSON.parse(value) as unknown;
  } catch {
    return null;
  }
}

export function findRecoveryFlow(cookies: CookieReader, callbackFlowId: string | null): { flowId?: string } | null {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!projectUrl) return null;
  const project = new URL(projectUrl).hostname.split(".")[0];
  const storageKey = "sb-" + project + "-auth-token";
  const isRecovery = (key: string) => {
    const value = readStoredValue(cookies, key);
    return typeof value === "string" && value.endsWith("/recovery");
  };
  const validSlot = (id: unknown): id is string => typeof id === "string" &&
    flowIdPattern.test(id) && isRecovery(storageKey + "-flow-" + id + "-code-verifier");

  if (callbackFlowId !== null) return validSlot(callbackFlowId) ? { flowId: callbackFlowId } : null;
  if (isRecovery(storageKey + "-code-verifier")) return {};
  const index = readStoredValue(cookies, storageKey + "-flows-code-verifier");
  // A rate-limited resend can clear the compatibility cookie while leaving older PKCE slots intact.
  const latestSlot = Array.isArray(index) ? index.findLast(validSlot) : undefined;
  return latestSlot ? { flowId: latestSlot } : null;
}
