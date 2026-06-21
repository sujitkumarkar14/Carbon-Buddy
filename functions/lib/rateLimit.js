"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkRateLimit = void 0;
const firebaseAdmin_1 = require("./firebaseAdmin");
const memoryBuckets = new Map();
const checkMemoryRateLimit = (key, max, windowMs) => {
    const now = Date.now();
    const entry = memoryBuckets.get(key);
    if (!entry || entry.resetAt < now) {
        memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
        return true;
    }
    if (entry.count >= max)
        return false;
    entry.count += 1;
    return true;
};
const docIdFromKey = (key) => key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 150);
const checkRateLimit = async (key, max = 30, windowMs = 60_000) => {
    const docId = docIdFromKey(key);
    try {
        const ref = firebaseAdmin_1.adminDb.collection('rateLimits').doc(docId);
        return await firebaseAdmin_1.adminDb.runTransaction(async (tx) => {
            const snap = await tx.get(ref);
            const now = Date.now();
            if (!snap.exists) {
                tx.set(ref, { count: 1, resetAt: now + windowMs });
                return true;
            }
            const data = snap.data();
            const resetAt = data.resetAt ?? 0;
            const count = data.count ?? 0;
            if (resetAt < now) {
                tx.set(ref, { count: 1, resetAt: now + windowMs });
                return true;
            }
            if (count >= max)
                return false;
            tx.update(ref, { count: count + 1 });
            return true;
        });
    }
    catch {
        // Firestore unavailable — degrade to in-memory limiter so callables still rate-limit.
        return checkMemoryRateLimit(key, max, windowMs);
    }
};
exports.checkRateLimit = checkRateLimit;
