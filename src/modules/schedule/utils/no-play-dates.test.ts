import { describe, expect, it } from 'vitest';

import type { DivisionNoPlayDate } from '../services/schedule.type';
import { getClosedDates, getDivisionOwnDates, getNoPlayDateError } from './no-play-dates';

const RULES = {
  takenDates: ['2027-02-09'],
  period: { startsOn: '2027-01-11', endsOn: '2027-04-25' },
  playDay: null,
};

describe('getNoPlayDateError', () => {
  it('accepts the first and last day of the session', () => {
    expect(getNoPlayDateError({ play_date: '2027-01-11', reason: 'Tết' }, RULES)).toBeNull();
    expect(getNoPlayDateError({ play_date: '2027-04-25', reason: 'Tết' }, RULES)).toBeNull();
  });

  it.each([
    ['', 'Tết', 'date'],
    ['2027-04-26', 'Tết', 'outsideSession'],
    ['2027-02-09', 'Tết', 'duplicate'],
    ['2027-02-16', ' ', 'reason'],
  ])('refuses %s with reason "%s"', (playDate, reason, error) => {
    expect(getNoPlayDateError({ play_date: playDate, reason }, RULES)).toBe(error);
  });

  it("refuses a day a division doesn't play", () => {
    const candidate = { play_date: '2027-02-17', reason: 'Tết' };

    expect(getNoPlayDateError(candidate, { ...RULES, playDay: 2 })).toBe('wrongDay');
    expect(getNoPlayDateError(candidate, { ...RULES, playDay: 3 })).toBeNull();
  });
});

describe('division dates', () => {
  const dates: DivisionNoPlayDate[] = [
    { play_date: '2027-02-02', reason: 'Tết', source: 'SESSION', is_play_allowed: false },
    { play_date: '2027-02-09', reason: 'Tết', source: 'SESSION', is_play_allowed: true },
    { play_date: '2027-03-02', reason: 'Venue closed', source: 'DIVISION', is_play_allowed: false },
  ];

  it('closes every date the division did not opt out of', () => {
    expect(getClosedDates(dates)).toEqual(['2027-02-02', '2027-03-02']);
  });

  it("stores opt-outs and own dates, not the session's", () => {
    expect(getDivisionOwnDates(dates).map((date) => date.play_date)).toEqual([
      '2027-02-09',
      '2027-03-02',
    ]);
  });
});
