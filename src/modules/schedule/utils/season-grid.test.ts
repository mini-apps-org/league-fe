import { describe, expect, it } from 'vitest';

import { buildMatch, buildSchedule, buildTeam, TIMEZONE } from './schedule-fixtures';
import {
  getCurrentWeekNo,
  getMovedStart,
  getScheduleWeeks,
  getSeasonGrid,
  getShortCodeStart,
  isNotPlayed,
} from './season-grid';

describe('getShortCodeStart', () => {
  it('drops the region the teams share', () => {
    expect(getShortCodeStart([buildTeam('41525'), buildTeam('41527')])).toBe(2);
  });

  it('keeps full codes when the regions differ', () => {
    expect(getShortCodeStart([buildTeam('41525'), buildTeam('42525')])).toBe(0);
  });
});

describe('getSeasonGrid', () => {
  it('gives each team its opponent, side and totals', () => {
    const schedule = buildSchedule({
      matches: [buildMatch('01', '02'), buildMatch('03', '01', { week_no: 2 })],
      byes: [
        { id: 'bye-1', week_no: 1, team: buildTeam('03') },
        { id: 'bye-2', week_no: 2, team: buildTeam('02') },
      ],
    });
    const [first, second, third] = getSeasonGrid(schedule);

    expect(first?.cells.map((cell) => [cell.kind, cell.opponent?.code])).toEqual([
      ['HOME', '02'],
      ['AWAY', '03'],
    ]);
    expect([first?.homeCount, first?.awayCount]).toEqual([1, 1]);
    expect(second?.cells.map((cell) => cell.kind)).toEqual(['AWAY', 'BYE']);
    expect(third?.cells.map((cell) => cell.kind)).toEqual(['BYE', 'HOME']);
  });

  it('marks a team that plays twice and one that has no match', () => {
    const schedule = buildSchedule({
      matches: [
        buildMatch('01', '02'),
        buildMatch('03', '01'),
        buildMatch('01', '04', { week_no: 2 }),
      ],
    });
    const rows = getSeasonGrid(schedule);

    expect(rows[0]?.cells[0]?.kind).toBe('MULTIPLE');
    expect(rows[3]?.cells[0]?.kind).toBe('NONE');
  });
});

describe('weeks', () => {
  it('leaves no-play nights out', () => {
    expect(getScheduleWeeks(buildSchedule()).map((week) => week.playDate)).toEqual([
      '2027-01-12',
      '2027-01-26',
    ]);
  });

  it('opens on the next night, or the last one after the season', () => {
    const { calendar } = buildSchedule();

    expect(getCurrentWeekNo(calendar, '2027-01-12')).toBe(1);
    expect(getCurrentWeekNo(calendar, '2027-01-13')).toBe(2);
    expect(getCurrentWeekNo(calendar, '2027-03-01')).toBe(2);
    expect(getCurrentWeekNo([], '2027-01-12')).toBeNull();
  });
});

describe('isNotPlayed', () => {
  it('is only a scheduled match of an earlier league day', () => {
    const match = buildMatch('01', '02', { status: 'SCHEDULED' });

    expect(isNotPlayed(match, '2027-01-12', TIMEZONE)).toBe(false);
    expect(isNotPlayed(match, '2027-01-13', TIMEZONE)).toBe(true);
    expect(isNotPlayed({ ...match, status: 'PUBLISHED' }, '2027-01-13', TIMEZONE)).toBe(false);
  });
});

describe('getMovedStart', () => {
  const night = { playDate: '2027-01-12', startTime: '19:30' };

  it("is null on the week's own night and time", () => {
    expect(getMovedStart(buildMatch('01', '02'), night, TIMEZONE)).toBeNull();
  });

  it('gives the league date and time of a moved match', () => {
    const moved = buildMatch('01', '02', { scheduled_at: '2027-01-14T17:30:00Z' });

    expect(getMovedStart(moved, night, TIMEZONE)).toEqual({
      playDate: '2027-01-15',
      clock: '00:30',
    });
  });
});
