import { useSearchParams } from 'react-router';

export type ScheduleView = 'week' | 'team';

export interface ScheduleParams {
  // '' or null when the URL names none; the page then picks a default.
  divisionId: string;
  weekNo: number | null;
  view: ScheduleView;
  setDivisionId: (divisionId: string) => void;
  setWeekNo: (weekNo: number) => void;
  setView: (view: ScheduleView) => void;
}

const WEEK_PATTERN = /^[1-9]\d?$/;

// The open division, week and view live in the URL, so refresh, Back and a shared link keep
// them. A division is a new history entry; a week or view replaces the current one.
export const useScheduleParams = (): ScheduleParams => {
  const [searchParams, setSearchParams] = useSearchParams();
  const week = searchParams.get('week') ?? '';

  const setParam = (name: string, value: string) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.set(name, value);

        return next;
      },
      { replace: true },
    );
  };

  return {
    divisionId: searchParams.get('division') ?? '',
    weekNo: WEEK_PATTERN.test(week) ? Number(week) : null,
    view: searchParams.get('view') === 'team' ? 'team' : 'week',
    setDivisionId: (divisionId) => {
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        next.set('division', divisionId);
        next.delete('week');

        return next;
      });
    },
    setWeekNo: (weekNo) => {
      setParam('week', String(weekNo));
    },
    setView: (view) => {
      setParam('view', view);
    },
  };
};
