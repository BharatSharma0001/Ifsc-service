import { IfscModel, IfscDoc } from '../models/ifscDoc';
import { redis } from '../cache/redisClient.js';
import { config } from '../config.js';
import { log } from '../utils/logger.js';
import { Provider } from '../providers/providers.js';
import { RazorpayProvider } from '../providers/razorpayProviders.js';

// Provider registry (easily add more)
function buildProviders(ids: string[]): Provider[] {
    const list: Provider[] = [];
    for (const id of ids) {
        if (id === 'razorpay') list.push(new RazorpayProvider());
        // else if (id === 'someOther') list.push(new SomeOtherProvider());
    }
    return list;
}

const providers = buildProviders(config.providers);

export type GetIfscOptions = {
    bypassCache?: boolean;
};

export async function getIfscDetails(codeRaw: string, opts: GetIfscOptions = {}){
    const code = codeRaw.toUpperCase();
    const cacheKey = `ifsc:${code}`;

// 1) Redis cache (short TTL)
if (!opts.bypassCache) {
    const cached = await redis.get(cacheKey);
    if (cached) {
        return { source: 'cache', data: JSON.parse(cached) } as const;
    }
}

// 2) DB lookup
let doc = await IfscModel.findOne({ ifsc: code });

const now = Date.now();
const maxAgeMs = config.maxAgeDays * 24 * 60 * 60 * 1000;
const isFresh = doc && doc.updatedAt && (now - new Date(doc.updatedAt).getTime()) < maxAgeMs;

if (doc && isFresh) {
    // Write to cache and return
    await redis.setex(cacheKey, config.cacheTtlSec, JSON.stringify(doc));
    return { source: 'database', data: doc } as const;
}

// 3) Fetch from external providers (in priority order)
let lastErr: unknown = null;
for (const p of providers) {
    try {
        const fetched = await p.fetchByIFSC(code);
        if (fetched) {
            // Upsert DB
            const updated = await IfscModel.findOneAndUpdate(
                { ifsc: code },
                { $set: fetched },
                { new: true, upsert: true }
            );
            // Cache & return
            await redis.setex(cacheKey, config.cacheTtlSec, JSON.stringify(updated));
            return { source: p.id, data: updated } as const;
        }
    } catch (e) {
        lastErr = e;
        log.warn(`Provider ${p.id} failed, trying next...`, (e as Error).message);
        continue;
    }
}

// If we got here: either invalid IFSC or providers down. If we have stale doc, return it as last resort.
if (doc) {
    await redis.setex(cacheKey, config.cacheTtlSec, JSON.stringify(doc));
    return { source: 'database-stale', data: doc } as const;
}

// No data anywhere
const message = 'IFSC not found or providers unavailable';
if (lastErr) log.error(message, lastErr);
const err = new Error(message);
// Attach a code for the router to map to 404
(err as any).status = 404;
throw err;
}