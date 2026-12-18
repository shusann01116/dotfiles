import { z } from "zod";

export const askSchema = z.union([
  z.string(),
  z.object({
    text: z.string().trim().min(1),
    answers: z.array(z.string().trim().min(1)).max(4).optional(),
  }),
]);

export type BoardAsk = z.infer<typeof askSchema>;
