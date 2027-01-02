import { useState } from 'react';

import type { DivisionSchedule } from '../services/schedule.type';
import { getLeagueDate } from '../utils/league-time';
import { getCurrentWeekNo, getScheduleWeeks, type ScheduleWeek } from '../utils/season-grid';

export interface OpenWeek {
  weeks: ScheduleWeek[];
  // Undefined only when the schedule has no weeks.
  week: ScheduleWeek | undefined;
  // Null in a draft: nobody is playing it yet.
  currentWeekNo: number | null;
  today: string;
}

// The week the URL names, else the one being played, or a draft's first.
export const useOpenWeek = (
  schedule: DivisionSchedule,
  requestedWeekNo: number | null,
): OpenWeek => {
  const [now] = useState(() => new Date());
  const today = getLeagueDate(now, schedule.timezone);
  const weeks = getScheduleWeeks(schedule);
  const currentWeekNo =
    schedule.state === 'PUBLISHED' ? getCurrentWeekNo(schedule.calendar, today) : null;

  const findWeek = (weekNo: number | null): ScheduleWeek | undefined => {
    return weeks.find((week) => week.weekNo === weekNo);
  };

  return {
    weeks,
    week: findWeek(requestedWeekNo) ?? findWeek(currentWeekNo) ?? weeks[0],
    currentWeekNo,
    today,
  };
};
