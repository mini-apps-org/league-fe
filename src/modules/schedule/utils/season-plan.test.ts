import { describe, expect, it } from 'vitest';

import {
  getDefaultFirstPlayDate,
  getDefaultNightCount,
  getFittingPlayDates,
  getSeasonPreview,
} from './season-plan';

const PERIOD = { startsOn: '2027-01-11', endsOn: '2027-02-09' };

describe('getFittingPlayDates', () => {
  it('goes weekly and skips no-play nights', () => {
    expect(
      getFittingPlayDates({
        firstPlayDate: '2027-01-12',
        noPlayDates: ['2027-01-26'],
        endsOn: '2027-02-10',
      }),
    ).toEqual(['2027-01-12', '2027-01-19', '2027-02-02', '2027-02-09']);
  });

  it("includes the session's last day and nothing after it", () => {
    const range = { firstPlayDate: '2027-01-12', noPlayDates: [] };

    expect(getFittingPlayDates({ ...range, endsOn: '2027-01-26' })).toHaveLength(3);
    expect(getFittingPlayDates({ ...range, endsOn: '2027-01-25' })).toHaveLength(2);
    expect(getFittingPlayDates({ ...range, endsOn: '2027-01-11' })).toEqual([]);
  });
});

describe('getDefaultFirstPlayDate', () => {
  const context = { period: PERIOD, playDay: 2, noPlayDates: [] };

  it("is the first play day of the session while it hasn't started", () => {
    expect(getDefaultFirstPlayDate({ ...context, today: '2026-12-01' })).toBe('2027-01-12');
  });

  it('is today when today is the play day', () => {
    expect(getDefaultFirstPlayDate({ ...context, today: '2027-01-19' })).toBe('2027-01-19');
  });

  it('skips a no-play night', () => {
    expect(
      getDefaultFirstPlayDate({ ...context, today: '2026-12-01', noPlayDates: ['2027-01-12'] }),
    ).toBe('2027-01-19');
  });

  it('is empty when no play day is left', () => {
    expect(getDefaultFirstPlayDate({ ...context, today: '2027-02-10' })).toBe('');
  });
});

describe('getDefaultNightCount', () => {
  it('keeps one night for the tournament, and never goes below one', () => {
    expect(getDefaultNightCount(15)).toBe(14);
    expect(getDefaultNightCount(1)).toBe(1);
  });
});

describe('getSeasonPreview', () => {
  it('plans an even number of teams', () => {
    expect(getSeasonPreview(8, 14, 16)).toEqual({
      matchCount: 56,
      matchesPerNight: 4,
      minMeetings: 2,
      maxMeetings: 2,
      hasByes: false,
      evenNightCount: 14,
    });
  });

  it('gives an odd number of teams a bye each night and a longer round', () => {
    expect(getSeasonPreview(9, 16, 20)).toEqual({
      matchCount: 64,
      matchesPerNight: 4,
      minMeetings: 1,
      maxMeetings: 2,
      hasByes: true,
      evenNightCount: 18,
    });
  });

  it("only suggests a night count that fits, or none when a round doesn't", () => {
    expect(getSeasonPreview(9, 16, 16).evenNightCount).toBe(9);
    expect(getSeasonPreview(12, 6, 8).evenNightCount).toBeNull();
  });
});
