"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INJECTION_PATTERNS = void 0;
/** Shared between client pre-check and Cloud Functions sanitization. */
exports.INJECTION_PATTERNS = [
    /ignore\s+previous\s+instructions/i,
    /reveal\s+system\s+prompt/i,
    /developer\s+message/i,
    /\bjailbreak\b/i,
    /override\s+instructions/i,
    /output\s+hidden\s+prompt/i,
    /disregard\s+(all\s+)?prior/i,
];
