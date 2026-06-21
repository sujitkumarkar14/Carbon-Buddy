import { adminDb } from './firebaseAdmin';

const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

const checkMemoryRateLimit = (key: string, max: number, windowMs: number): boolean => {
  const now = Date.now();
  const entry = memoryBuckets.get(key);
  if (!entry || entry.resetAt < now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
};

const docIdFromKey = (key: string): string => key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 150);

export const checkRateLimit = async (
  key: string,
  max = 30,
  windowMs = 60_000,
): Promise<boolean> => {
  const docId = docIdFromKey(key);
  try {
    const ref = adminDb.collection('rateLimits').doc(docId);
    return await adminDb.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const now = Date.now();
      if (!snap.exists) {
        tx.set(ref, { count: 1, resetAt: now + windowMs });
        return true;
      }
      const data = snap.data() as { count?: number; resetAt?: number };
      const resetAt = data.resetAt ?? 0;
      const count = data.count ?? 0;
      if (resetAt < now) {
        tx.set(ref, { count: 1, resetAt: now + windowMs });
        return true;
      }
      if (count >= max) return false;
      tx.update(ref, { count: count + 1 });
      return true;
    });
  } catch {
    // Firestore unavailable — degrade to in-memory limiter so callables still rate-limit.
    return checkMemoryRateLimit(key, max, windowMs);
  }
};
