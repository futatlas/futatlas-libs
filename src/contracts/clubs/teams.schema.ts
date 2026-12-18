import { z } from 'zod';
import { teamCategorySchema, uuidSchema } from '../common/index.js';

export const youthCategorySchema = z.enum(['U20', 'U17']);
export const extraTeamCategorySchema = teamCategorySchema.exclude(['MAIN']);

const teamEditableFields = {
  customName: z.string().trim().min(2).max(160).nullable(),
  baseRating: z.number().int().min(1).max(100),
  isActive: z.boolean(),
};

export const createClubTeamSchema = z.object({
  category: extraTeamCategorySchema,
  customName: teamEditableFields.customName.optional(),
  baseRating: teamEditableFields.baseRating.default(50),
  isActive: teamEditableFields.isActive.default(true),
});

export const updateClubTeamSchema = z.object(teamEditableFields).partial();

export const clubTeamResponseSchema = z.object({
  id: uuidSchema,
  clubId: uuidSchema,
  category: teamCategorySchema,
  customName: z.string().nullable(),
  baseRating: z.number().int(),
  isActive: z.boolean(),
});

export type YouthCategory = z.infer<typeof youthCategorySchema>;
export type ExtraTeamCategory = z.infer<typeof extraTeamCategorySchema>;
export type CreateClubTeamInput = z.input<typeof createClubTeamSchema>;
export type CreateClubTeamPayload = z.infer<typeof createClubTeamSchema>;
export type UpdateClubTeamPayload = z.infer<typeof updateClubTeamSchema>;
export type ClubTeamResponse = z.infer<typeof clubTeamResponseSchema>;
