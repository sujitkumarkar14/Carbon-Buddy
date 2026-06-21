"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseJsonSafely = exports.requireStringArray = exports.requireBoundedNumber = exports.requireString = exports.sanitizePromptText = exports.requireAuth = void 0;
const https_1 = require("firebase-functions/v2/https");
const promptInjectionPatterns_1 = require("./shared/promptInjectionPatterns");
const requireAuth = (request) => {
    const uid = request.auth?.uid;
    if (!uid) {
        throw new https_1.HttpsError('unauthenticated', 'Sign-in required. Enable Anonymous Auth in Firebase Console.');
    }
    return uid;
};
exports.requireAuth = requireAuth;
const sanitizePromptText = (value, maxLength) => {
    const cleaned = value
        // eslint-disable-next-line no-control-regex -- strip ASCII control chars from user prompts
        .replace(/[\u0000-\u001F\u007F]/g, '')
        .trim()
        .slice(0, maxLength);
    for (const pattern of promptInjectionPatterns_1.INJECTION_PATTERNS) {
        if (pattern.test(cleaned)) {
            throw new https_1.HttpsError('invalid-argument', 'Input contains disallowed instruction patterns.');
        }
    }
    return cleaned;
};
exports.sanitizePromptText = sanitizePromptText;
const requireString = (value, field, maxLength, options) => {
    if (typeof value !== 'string') {
        throw new https_1.HttpsError('invalid-argument', `${field} must be a string.`);
    }
    const trimmed = value.trim();
    if (trimmed.length === 0) {
        throw new https_1.HttpsError('invalid-argument', `${field} is required.`);
    }
    if (options?.sanitizePrompt) {
        return (0, exports.sanitizePromptText)(trimmed, maxLength);
    }
    if (trimmed.length > maxLength) {
        throw new https_1.HttpsError('invalid-argument', `${field} is too long.`);
    }
    return trimmed;
};
exports.requireString = requireString;
const requireBoundedNumber = (value, field, min, max) => {
    const num = Number(value);
    if (!Number.isFinite(num) || num < min || num > max) {
        throw new https_1.HttpsError('invalid-argument', `${field} must be between ${min} and ${max}.`);
    }
    return num;
};
exports.requireBoundedNumber = requireBoundedNumber;
const requireStringArray = (value, field, maxItems, maxItemLength) => {
    if (!Array.isArray(value))
        return [];
    return value
        .filter((item) => typeof item === 'string')
        .slice(0, maxItems)
        .map((item) => (0, exports.sanitizePromptText)(item, maxItemLength));
};
exports.requireStringArray = requireStringArray;
const parseJsonSafely = (raw) => {
    try {
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
};
exports.parseJsonSafely = parseJsonSafely;
