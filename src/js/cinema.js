import { total as before } from './before.js';
import { total as after } from './after.js';

export const HOURS = Object.freeze([9, 10, 11, 14]);
export const LIMIT = 6;
export const DEFAULT = Object.freeze({ hour: 9, count: 2, mismatch: false, mode: 'before' });
export const time = hour => String(hour).padStart(2, '0') + ':00';
export const won = value => value.toLocaleString('ko-KR') + '원';
export const opposite = hour => hour < 11 ? 14 : 9;
export const validCount = n => Number.isInteger(n) && n >= 1 && n <= LIMIT;

export function clean(value) {
  return {
    hour: HOURS.includes(value?.hour) ? value.hour : DEFAULT.hour,
    count: validCount(value?.count) ? value.count : DEFAULT.count,
    mismatch: value?.mismatch === true,
    mode: value?.mode === 'after' ? 'after' : 'before'
  };
}

export function quote(state) {
  const { hour, count, mismatch, mode } = clean(state);
  const booking = { hour, count };
  const argument = mismatch ? opposite(hour) : hour;
  const expected = after(booking);
  const received = mode === 'before' ? before(booking, argument) : expected;
  return { booking, argument, received, expected, difference: received - expected };
}

export function cases() {
  return HOURS.flatMap(hour => Array.from({ length: LIMIT }, (_, i) => {
    const booking = { hour, count: i + 1 };
    return { ...booking, before: before(booking, booking.hour), after: after(booking) };
  }));
}
