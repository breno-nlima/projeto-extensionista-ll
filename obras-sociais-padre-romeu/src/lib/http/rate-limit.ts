type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

// true = pode seguir; false = excedeu o limite.
export function allowRequest(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
        buckets.set(key, { count: 1, resetAt: now + windowMs });
        if (buckets.size > 10_000) {
            for (const [k, b] of buckets) if (b.resetAt <= now) buckets.delete(k);
        }
        return true;
    }
    bucket.count += 1;
    return bucket.count <= limit;
}

export function clientIp(request: Request): string {
    return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "desconhecido";
}