"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.callableOptions = void 0;
const enforceAppCheck = process.env.ENFORCE_APP_CHECK === 'true';
exports.callableOptions = {
    cors: true,
    region: 'us-central1',
    invoker: 'public',
    enforceAppCheck,
};
