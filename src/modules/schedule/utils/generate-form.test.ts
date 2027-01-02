import { describe, expect, it } from 'vitest';

import { type GenerateContext, getGeneratePlan } from './generate-form';

const UNTOUCHED = { firstPlayDate: null, nightCount: null };
const CONTEXT: GenerateContext = {
  schedule: { first_play_date: null, night_count: null },
  period: { startsOn: '2027-01-11', endsOn: '2027-02-09' },
  playDay: 2,
  today: '2026-12-20',
  closedDates: [],
};

describe('getGeneratePlan', () => {
  it('starts on the first play day and keeps the last night free', () => {
    expect(getGeneratePlan(UNTOUCHED, CONTEXT)).toMatchObject({
      firstPlayDate: '2027-01-12',
      nightCount: '4',
      firstNightError: null,
      nightCountError: null,
    });
  });

  it("starts from the draft's own settings", () => {
    const schedule = { first_play_date: '2027-01-19', night_count: 2 };

    expect(getGeneratePlan(UNTOUCHED, { ...CONTEXT, schedule })).toMatchObject({
      firstPlayDate: '2027-01-19',
      nightCount: '2',
    });
  });

  it('follows a new no-play night until the number is typed', () => {
    const context = { ...CONTEXT, closedDates: ['2027-01-26'] };

    expect(getGeneratePlan(UNTOUCHED, context).nightCount).toBe('3');
    expect(getGeneratePlan({ ...UNTOUCHED, nightCount: '5' }, context)).toMatchObject({
      nightCount: '5',
      nightCountError: 'tooManyNights',
    });
  });

  it.each([
    ['', 'firstNight'],
    ['2027-01-13', 'wrongDay'],
    ['2027-02-16', 'outsideSession'],
    ['2027-01-26', 'noPlayNight'],
  ])('refuses %s as the first night', (firstPlayDate, error) => {
    const context = { ...CONTEXT, closedDates: ['2027-01-26'] };

    expect(getGeneratePlan({ ...UNTOUCHED, firstPlayDate }, context).firstNightError).toBe(error);
  });

  it.each(['', '0', '2.5', 'abc'])('refuses "%s" nights', (nightCount) => {
    expect(getGeneratePlan({ ...UNTOUCHED, nightCount }, CONTEXT).nightCountError).toBe('nights');
  });
});
