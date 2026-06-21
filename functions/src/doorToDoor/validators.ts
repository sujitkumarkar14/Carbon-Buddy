import { z } from 'zod';

const latLngSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

const placeSchema = z
  .object({
    text: z.string().min(2).max(200).optional(),
    placeId: z.string().min(1).max(120).optional(),
    latLng: latLngSchema.optional(),
  })
  .refine((place) => Boolean(place.text || place.placeId || place.latLng), {
    message: 'Place requires text, placeId, or latLng',
  });

export const doorToDoorRequestSchema = z.object({
  origin: placeSchema,
  destination: placeSchema,
  originLabel: z.string().min(2).max(200),
  destinationLabel: z.string().min(2).max(200),
  dateTime: z.string().min(1).max(40),
  maxWalkingDistanceMeters: z.number().min(100).max(5000).optional(),
});

export type DoorToDoorRequest = z.infer<typeof doorToDoorRequestSchema>;

export const parseDoorToDoorRequest = (input: unknown) => doorToDoorRequestSchema.safeParse(input);
