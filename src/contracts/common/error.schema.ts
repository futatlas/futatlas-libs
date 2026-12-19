import z from 'zod';

export const apiErrorDetailSchema = z.object({
  field: z.string().min(1),
  message: z.string().min(1),
});

export const apiErrorSchema = z.object({
  statusCode: z.number().int().min(400).max(599),
  code: z.string().min(1),
  message: z.string().min(1),
  params: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
  details: z.array(apiErrorDetailSchema).optional(),
  timestamp: z.iso.datetime(),
  path: z.string().min(1),
});

export type ApiErrorDetail = z.infer<typeof apiErrorDetailSchema>;
export type ApiErrorResponse = z.infer<typeof apiErrorSchema>;
