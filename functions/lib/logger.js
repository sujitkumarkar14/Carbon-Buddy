"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logStructured = void 0;
/** Structured Cloud Functions logging — only module allowed to call console directly. */
const logStructured = (payload) => {
    const entry = {
        timestamp: new Date().toISOString(),
        ...payload,
        errorMessage: payload.error?.message,
    };
    if (payload.level === 'error') {
        console.error(entry);
        return;
    }
    if (payload.level === 'warn') {
        console.warn(entry);
        return;
    }
    console.info(entry);
};
exports.logStructured = logStructured;
