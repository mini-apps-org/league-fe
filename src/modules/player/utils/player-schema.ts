import { z } from 'zod';

import { MAX_SKILL_LEVEL, MIN_SKILL_LEVEL } from '../services/player.type';

// The contract's full_name limit, the same as a team name's.
const MAX_PLAYER_NAME_LENGTH = 100;

// Zod messages are these ids; the form translates them as `players.form.errors.<id>`.
export const PLAYER_FORM_ERRORS = ['nameRequired', 'nameTooLong', 'skillLevel'] as const;

export type PlayerFormError = (typeof PLAYER_FORM_ERRORS)[number];

export const isPlayerFormError = (message: string | undefined): message is PlayerFormError => {
  return PLAYER_FORM_ERRORS.some((error) => error === message);
};

// The skill level travels as a Select's string value and is sent as a number.
const isSkillLevel = (value: string): boolean => {
  const level = Number(value);

  return Number.isInteger(level) && level >= MIN_SKILL_LEVEL && level <= MAX_SKILL_LEVEL;
};

export const playerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, { error: 'nameRequired' })
    .max(MAX_PLAYER_NAME_LENGTH, { error: 'nameTooLong' }),
  skill_level: z.string().refine(isSkillLevel, { error: 'skillLevel' }),
  // Edit only: stored on skill_level_history when the level changes.
  skill_level_reason: z.string().trim(),
  is_paid: z.boolean(),
  member_id: z.string().optional(),
});

export type PlayerFormValues = z.infer<typeof playerSchema>;
