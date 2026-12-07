import { z } from 'zod';

import type {
  CreateDivisionInput,
  Division,
  DivisionStatus,
  PlayDay,
  UpdateDivisionInput,
} from '../services/division.type';
import { DIVISION_FORMATS, DIVISION_STATUSES, PLAY_DAYS } from './division-filters';

// Zod messages are these ids; the form translates them as `divisions.form.errors.<id>`.
export const DIVISION_FORM_ERRORS = [
  'nameRequired',
  'duplicateName',
  'format',
  'playDay',
  'clash',
  'startTime',
  'maxTeams',
  'maxTeamsBelowTeamCount',
  'rosterMin',
  'rosterMax',
  'rosterMinAboveMax',
  'skillLevelCap',
] as const;

export type DivisionFormError = (typeof DIVISION_FORM_ERRORS)[number];

export const isDivisionFormError = (message: string | undefined): message is DivisionFormError => {
  return DIVISION_FORM_ERRORS.some((error) => error === message);
};

// "HH:MM", 24-hour, as `<input type="time">` gives it and league-be stores it.
const START_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;

// The canvas's New division defaults.
const DEFAULT_START_TIME = '19:30';
const DEFAULT_MAX_TEAMS = '8';
const DEFAULT_ROSTER_MIN = '5';
const DEFAULT_ROSTER_MAX = '8';
const DEFAULT_SKILL_LEVEL_CAP = '23';

const isPositiveInt = (value: string): boolean => {
  return POSITIVE_INT_PATTERN.test(value);
};

const getNameKey = (name: string): string => {
  return name.trim().toLocaleLowerCase();
};

const positiveInt = (error: DivisionFormError): z.ZodType<string, string> => {
  return z.string().trim().refine(isPositiveInt, { error });
};

const isPlayDay = (day: string): boolean => {
  return PLAY_DAYS.some((playDay) => String(playDay) === day);
};

const isStartTimeOrEmpty = (time: string): boolean => {
  return time === '' || START_TIME_PATTERN.test(time);
};

const isPositiveIntOrEmpty = (value: string): boolean => {
  return value === '' || isPositiveInt(value);
};

export interface DivisionSchemaContext {
  // Names of the session's other divisions: a name is unique within the session.
  takenNames: readonly string[];
  // The division's teams today, 0 for a new one: the team limit can't go below it.
  teamCount: number;
}

// Every number travels as the input's string and is converted by getDivisionFields, so a
// half-typed value is never coerced early.
export const getDivisionSchema = ({
  takenNames,
  teamCount,
}: DivisionSchemaContext): z.ZodType<DivisionFormValues, DivisionFormValues> => {
  const takenKeys = new Set(takenNames.map(getNameKey));
  const rosterSchema = z.object({
    roster_min_players: positiveInt('rosterMin'),
    roster_max_players: positiveInt('rosterMax'),
  });

  const isNameFree = (name: string): boolean => {
    return !takenKeys.has(getNameKey(name));
  };

  const isAtLeastTeamCount = (max: string): boolean => {
    return max === '' || Number(max) >= teamCount;
  };

  return z
    .object({
      name: z
        .string()
        .trim()
        .min(1, { error: 'nameRequired' })
        .refine(isNameFree, { error: 'duplicateName' }),
      format: z.enum(DIVISION_FORMATS, { error: 'format' }),
      play_day: z.string().refine(isPlayDay, { error: 'playDay' }),
      start_time: z.string().refine(isStartTimeOrEmpty, { error: 'startTime' }),
      max_teams: z
        .string()
        .trim()
        .refine(isPositiveIntOrEmpty, { error: 'maxTeams' })
        .refine(isAtLeastTeamCount, { error: 'maxTeamsBelowTeamCount' }),
      roster_min_players: positiveInt('rosterMin'),
      roster_max_players: positiveInt('rosterMax'),
      skill_level_cap: positiveInt('skillLevelCap'),
      status: z.enum(DIVISION_STATUSES),
    })
    .refine(
      (values) => {
        return Number(values.roster_min_players) <= Number(values.roster_max_players);
      },
      {
        path: ['roster_max_players'],
        error: 'rosterMinAboveMax',
        // Runs beside other fields' errors, so the summary counts every problem at once.
        when: (payload) => {
          return rosterSchema.safeParse(payload.value).success;
        },
      },
    );
};

export interface DivisionFormValues {
  name: string;
  format: string;
  play_day: string;
  start_time: string;
  max_teams: string;
  roster_min_players: string;
  roster_max_players: string;
  skill_level_cap: string;
  status: DivisionStatus;
}

export const NEW_DIVISION_VALUES: DivisionFormValues = {
  name: '',
  format: '8-ball',
  play_day: '',
  start_time: DEFAULT_START_TIME,
  max_teams: DEFAULT_MAX_TEAMS,
  roster_min_players: DEFAULT_ROSTER_MIN,
  roster_max_players: DEFAULT_ROSTER_MAX,
  skill_level_cap: DEFAULT_SKILL_LEVEL_CAP,
  status: 'DRAFT',
};

export const getDivisionFormValues = (division: Division): DivisionFormValues => {
  return {
    name: division.name,
    format: division.format,
    play_day: division.play_day === null ? '' : String(division.play_day),
    start_time: division.start_time ?? '',
    max_teams: division.max_teams === null ? '' : String(division.max_teams),
    roster_min_players: String(division.roster_min_players),
    roster_max_players: String(division.roster_max_players),
    skill_level_cap: String(division.skill_level_cap),
    status: division.status,
  };
};

export type DivisionFields = Omit<CreateDivisionInput, 'session_id'>;

// Only called on values the schema accepted, so play_day is one of PLAY_DAYS.
export const getDivisionFields = (values: DivisionFormValues): DivisionFields => {
  return {
    name: values.name.trim(),
    format: values.format,
    play_day: Number(values.play_day) as PlayDay,
    start_time: values.start_time === '' ? null : values.start_time,
    max_teams: values.max_teams.trim() === '' ? null : Number(values.max_teams),
    roster_min_players: Number(values.roster_min_players),
    roster_max_players: Number(values.roster_max_players),
    skill_level_cap: Number(values.skill_level_cap),
  };
};

// PATCH sends only what differs from the division as the server sent it, so an untouched
// night never triggers a clash check. Only called on values the schema accepted.
export const getDivisionPatch = (
  division: Division,
  values: DivisionFormValues,
): UpdateDivisionInput => {
  const fields = getDivisionFields(values);
  const patch: UpdateDivisionInput = {};
  const changedKeys = (Object.keys(fields) as (keyof DivisionFields)[]).filter(
    (key) => fields[key] !== division[key],
  );

  for (const key of changedKeys) {
    Object.assign(patch, { [key]: fields[key] });
  }

  if (values.status !== division.status) {
    patch.status = values.status;
  }

  return patch;
};
