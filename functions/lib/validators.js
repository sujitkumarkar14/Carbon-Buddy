"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseLifestylePayload = exports.lifestyleSchema = void 0;
const zod_1 = require("zod");
exports.lifestyleSchema = zod_1.z.object({
    city: zod_1.z.string().min(2),
    commuteDistanceKm: zod_1.z.number().min(0).max(200).optional(),
    commuteMode: zod_1.z.string().optional(),
    foodPattern: zod_1.z.string().optional(),
});
const parseLifestylePayload = (input) => exports.lifestyleSchema.safeParse(input);
exports.parseLifestylePayload = parseLifestylePayload;
