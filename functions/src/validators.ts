import { z } from 'zod';

export const lifestyleSchema = z.object({
  city: z.string().min(2),
  commuteDistanceKm: z.number().min(0).max(200).optional(),
  commuteMode: z.string().optional(),
  foodPattern: z.string().optional(),
});

export const parseLifestylePayload = (input: unknown) => lifestyleSchema.safeParse(input);
