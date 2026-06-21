"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDoorToDoorRequest = exports.doorToDoorRequestSchema = void 0;
const zod_1 = require("zod");
const latLngSchema = zod_1.z.object({
    lat: zod_1.z.number().min(-90).max(90),
    lng: zod_1.z.number().min(-180).max(180),
});
const placeSchema = zod_1.z
    .object({
    text: zod_1.z.string().min(2).max(200).optional(),
    placeId: zod_1.z.string().min(1).max(120).optional(),
    latLng: latLngSchema.optional(),
})
    .refine((place) => Boolean(place.text || place.placeId || place.latLng), {
    message: 'Place requires text, placeId, or latLng',
});
exports.doorToDoorRequestSchema = zod_1.z.object({
    origin: placeSchema,
    destination: placeSchema,
    originLabel: zod_1.z.string().min(2).max(200),
    destinationLabel: zod_1.z.string().min(2).max(200),
    dateTime: zod_1.z.string().min(1).max(40),
    maxWalkingDistanceMeters: zod_1.z.number().min(100).max(5000).optional(),
});
const parseDoorToDoorRequest = (input) => exports.doorToDoorRequestSchema.safeParse(input);
exports.parseDoorToDoorRequest = parseDoorToDoorRequest;
