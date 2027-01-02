import { afterEach, describe, expect, it, vi } from 'vitest';

import { addDays, getIsoWeekday, getLeagueClock, getLeagueDate, isPlayDate } from './league-time';
import { TIMEZONE } from './schedule-fixtures';

describe('league time', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each(['America/Los_Angeles', 'UTC', 'Pacific/Auckland'])(
    'reads a league night on a device in %s',
    (deviceZone) => {
      vi.stubEnv('TZ', deviceZone);
      const lastMinute = new Date('2027-01-12T16:59:00Z');
      const midnight = new Date('2027-01-12T17:00:00Z');

      expect(getLeagueDate(lastMinute, TIMEZONE)).toBe('2027-01-12');
      expect(getLeagueClock(lastMinute, TIMEZONE)).toBe('23:59');
      expect(getLeagueDate(midnight, TIMEZONE)).toBe('2027-01-13');
      expect(getLeagueClock(midnight, TIMEZONE)).toBe('00:00');
      expect(getIsoWeekday('2027-01-12')).toBe(2);
      expect(addDays('2027-02-26', 7)).toBe('2027-03-05');
    },
  );

  it('counts Sunday as 7', () => {
    expect(getIsoWeekday('2027-01-17')).toBe(7);
  });

  it('accepts only a full date', () => {
    expect(isPlayDate('2027-01-12')).toBe(true);
    expect(isPlayDate('2027-13-12')).toBe(false);
    expect(isPlayDate('')).toBe(false);
  });
});
