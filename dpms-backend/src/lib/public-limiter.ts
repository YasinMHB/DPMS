import type { RequestHandler } from "express";
/** Single-process direct-socket limiter. Multi-worker deployments need a shared store. */
export function publicLimiter(max: number, windowMs: number): RequestHandler {
  const buckets = new Map<string, { count: number; until: number }>();
  return (req, res, next) => {
    const now = Date.now(),
      key = req.socket.remoteAddress ?? "unknown";
    if (buckets.size >= 10000)
      for (const [ip, v] of buckets) if (v.until <= now) buckets.delete(ip);
    let item = buckets.get(key);
    if (!item || item.until <= now) {
      if (buckets.size >= 10000 && !item) {
        res.status(503).json({ error: "PUBLIC_CAPACITY_LIMIT" });
        return;
      }
      item = { count: 0, until: now + windowMs };
      buckets.set(key, item);
    }
    if (++item.count > max) {
      res.setHeader(
        "Retry-After",
        String(Math.ceil((item.until - now) / 1000)),
      );
      res.status(429).json({ error: "RATE_LIMITED" });
      return;
    }
    next();
  };
}
