import "dotenv/config";
/** Production issuances count only explicitly configured payment providers.
 * Development permits fixture ledger providers, but never bypasses fee evidence. */
export function certificatePolicy(source: NodeJS.ProcessEnv = process.env) {
  const providers = (source.CERTIFICATE_PAYMENT_PROVIDERS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    paymentProviders:
      source.NODE_ENV === "production"
        ? providers
        : (null as readonly string[] | null),
  };
}
