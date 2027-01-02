import { useState } from 'react';

import type { PlayDay } from '@/modules/division';
import type { Session } from '@/modules/session';
import type { ApiRequestError } from '@/shared/utils/errors';

import { useGenerateSchedule, useReplaceDivisionNoPlayDates } from '../services/schedule.hook';
import type {
  DivisionNoPlayDate,
  DivisionSchedule,
  SessionNoPlayDate,
} from '../services/schedule.type';
import {
  type GenerateFormEdits,
  type GeneratePlan,
  getGeneratePlan,
  getNewSeed,
} from '../utils/generate-form';
import { getLeagueDate } from '../utils/league-time';
import { getClosedDates, getDivisionOwnDates, sortByPlayDate } from '../utils/no-play-dates';
import type { SeasonPeriod } from '../utils/season-plan';
import { type NoPlayDateDraft, useNoPlayDateDraft } from './useNoPlayDateDraft';

interface GenerateFormInput {
  session: Session;
  playDay: PlayDay;
  schedule: DivisionSchedule;
  storedDates: DivisionNoPlayDate[];
  onSuccess: (schedule: DivisionSchedule) => void;
}

export interface GenerateForm {
  plan: GeneratePlan;
  dates: DivisionNoPlayDate[];
  period: SeasonPeriod;
  dateDraft: NoPlayDateDraft;
  isPending: boolean;
  noPlayError: ApiRequestError | null;
  isNoPlaySaved: boolean;
  generateError: ApiRequestError | null;
  setFirstPlayDate: (firstPlayDate: string) => void;
  setNightCount: (nightCount: string) => void;
  setDates: (dates: DivisionNoPlayDate[]) => void;
  addTypedDate: () => void;
  submit: () => Promise<void>;
  submitNewArrangement: () => Promise<void>;
}

export const useGenerateForm = ({
  session,
  playDay,
  schedule,
  storedDates,
  onSuccess,
}: GenerateFormInput): GenerateForm => {
  const replaceDates = useReplaceDivisionNoPlayDates(schedule.division_id);
  const generate = useGenerateSchedule(schedule.division_id);
  const [now] = useState(() => new Date());
  const [edits, setEdits] = useState<GenerateFormEdits>({ firstPlayDate: null, nightCount: null });
  // Null while untouched, or once saved, so a failed generate doesn't save them again.
  const [editedDates, setEditedDates] = useState<DivisionNoPlayDate[] | null>(null);
  const dates = editedDates ?? storedDates;
  const period = { startsOn: session.starts_on, endsOn: session.ends_on };
  const today = getLeagueDate(now, schedule.timezone);
  const dateDraft = useNoPlayDateDraft({
    takenDates: dates.map((date) => date.play_date),
    period,
    playDay,
  });

  const getPlan = (nextDates: DivisionNoPlayDate[]): GeneratePlan => {
    const closedDates = getClosedDates(nextDates);

    return getGeneratePlan(edits, { schedule, period, playDay, today, closedDates });
  };

  const withDate = (date: SessionNoPlayDate): DivisionNoPlayDate[] => {
    return sortByPlayDate([...dates, { ...date, source: 'DIVISION', is_play_allowed: false }]);
  };

  const addTypedDate = (): DivisionNoPlayDate[] | null => {
    const date = dateDraft.takeDate();

    if (!date) {
      return null;
    }

    const nextDates = withDate(date);
    setEditedDates(nextDates);

    return nextDates;
  };

  const submit = async (seed: number): Promise<void> => {
    const nextDates = dateDraft.isEmpty ? dates : addTypedDate();

    if (!nextDates) {
      return;
    }

    const plan = getPlan(nextDates);

    if (plan.firstNightError !== null || plan.nightCountError !== null) {
      return;
    }

    try {
      if (nextDates !== storedDates) {
        await replaceDates.mutateAsync(getDivisionOwnDates(nextDates));
        setEditedDates(null);
      }

      onSuccess(
        await generate.mutateAsync({
          version: schedule.version,
          first_play_date: plan.firstPlayDate,
          night_count: Number(plan.nightCount),
          seed,
        }),
      );
    } catch {
      // Both mutations keep their error for the form to show.
    }
  };

  return {
    plan: getPlan(dates),
    dates,
    period,
    dateDraft,
    isPending: replaceDates.isPending || generate.isPending,
    noPlayError: replaceDates.error,
    isNoPlaySaved: replaceDates.isSuccess,
    generateError: generate.error,
    setFirstPlayDate: (firstPlayDate: string) => {
      setEdits({ ...edits, firstPlayDate });
    },
    setNightCount: (nightCount: string) => {
      setEdits({ ...edits, nightCount });
    },
    setDates: setEditedDates,
    addTypedDate,
    // The draft's own seed gives the same arrangement again for the same settings.
    submit: async () => {
      await submit(schedule.seed ?? getNewSeed());
    },
    submitNewArrangement: async () => {
      await submit(getNewSeed());
    },
  };
};
