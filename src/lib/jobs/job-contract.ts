import { z } from "zod";

export const jobEnvelopeSchema = z.object({
  type: z.string().min(1),
  schemaVersion: z.number().int().positive(),
  idempotencyKey: z.string().min(1),
  attempt: z.number().int().nonnegative(),
  nextAttemptAt: z.iso.datetime(),
  traceId: z.string().min(1),
  payload: z.record(z.string(), z.unknown()),
});

export type JobEnvelope = z.infer<typeof jobEnvelopeSchema>;
