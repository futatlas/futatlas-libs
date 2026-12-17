import z from 'zod';

export const uuidSchema = z.uuid('Must be a valid uuid');

export const slugSchema = z
  .string()
  .min(2, 'Slug must be at least 2 characters long')
  .max(120, 'Slug musg be at most 120 characters long')
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    'Slug must contain only lowercase letters, numbers, and hyphens',
  );

export const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be in #RRGGBB hexadecimal format');

export const localeSchema = z.enum(['en', 'pt-BR', 'es']);

export const booleanQueryParamSchema = z
  .union([z.boolean(), z.enum(['true', 'false'])])
  .transform((value) => (typeof value === 'boolean' ? value : value === 'true'));

export type Locale = z.infer<typeof localeSchema>;
