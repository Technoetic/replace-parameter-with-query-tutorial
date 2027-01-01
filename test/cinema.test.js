import { test } from 'node:test';
import assert from 'node:assert/strict';
import { total as before } from '../src/js/before.js';
import { total as after } from '../src/js/after.js';
import { DEFAULT, HOURS, LIMIT, cases, clean, quote, time, opposite, won } from '../src/js/cinema.js';
import { questions } from '../src/js/quiz.js';
import { validCall } from '../src/js/draft.js';
import { route } from '../src/js/router.js';

test('the public signature loses only the duplicate hour', () => {
  assert.equal(before.length, 2);
  assert.equal(after.length, 1);
  const booking = Object.freeze({ hour: 9, count: 2 });
  assert.equal(before(booking, booking.hour), 16000);
  assert.equal(before(booking, 14), 24000);
  assert.equal(after(booking), 16000);
});

test('the two functions match the independent price oracle for 24 hours × 6 group sizes', () => {
  for (let hour = 0; hour < 24; hour++) {
    for (let count = 1; count <= 6; count++) {
      const booking = Object.freeze({ hour, count });
      const expected = count * (hour <= 10 ? 8000 : 12000);
      assert.equal(before(booking, hour), expected);
      assert.equal(after(booking), expected);
    }
  }
});

test('the on-screen comparison includes all 24 valid bookings, including the cutoff', () => {
  const rows = cases();
  assert.deepEqual(HOURS, [9, 10, 11, 14]);
  assert.equal(LIMIT, 6);
  assert.equal(rows.length, 24);
  assert.equal(new Set(rows.map(row => row.hour + '/' + row.count)).size, rows.length);
  assert.ok(rows.every(row => row.before === row.after));
  assert.deepEqual(rows.find(row => row.count === 3 && row.hour === 11),
    { hour: 11, count: 3, before: 36000, after: 36000 });
});

test('each deliberate mismatch changes the old price in the right direction only', () => {
  for (const { hour, count } of cases()) {
    const state = { hour, count, mismatch: true };
    const old = quote({ ...state, mode: 'before' });
    const modern = quote({ ...state, mode: 'after' });
    assert.equal(old.difference, (hour < 11 ? 4000 : -4000) * count);
    assert.equal(quote({ hour, count }).difference, 0);
    assert.equal(modern.difference, 0);
    assert.equal(old.expected, modern.received);
    assert.equal(old.argument, opposite(hour));
  }
});

test('an intentional discount has a different contract, so moving the lookup would change behavior', () => {
  const booking = Object.freeze({ hour: 14, count: 1 });
  assert.equal(before(booking, 9), 8000);
  assert.equal(after(booking), 12000);
});

test('session values are bounded and never interpreted as code', () => {
  for (const junk of [null, 'null', [], { hour: 20, count: 1.1, mismatch: 1, mode: '<img>' },
    { hour: '14', count: -1, mismatch: 'true' }, { count: Infinity }]) assert.deepEqual(clean(junk), DEFAULT);
  assert.equal(time(9), '09:00');
  assert.equal(won(16000), '16,000원');
});

test('practice accepts only the new call and harmless formatting', () => {
  for (const text of ['total(booking)', ' total ( booking ) ; ', 'total(booking);']) assert.equal(validCall(text), true);
  for (const text of ['total(booking, booking.hour)', 'total()', 'total(9)', 'total(book ing)', 'Total(booking)',
    'total(booking);alert(0)', '', {}, 'total(other)', '<script>', 'total(booking);;']) assert.equal(validCall(text), false);
  assert.equal(questions.length, 4);
  assert.ok(questions.every(q => q.reasons[q.correct]));
  assert.ok(questions.filter(q => q.options).every(q => q.options.length === q.reasons.length));
});

test('each view can be opened directly with validated parameters', () => {
  const select = suffix => route(new URL('https://example.org/lesson/' + suffix));
  assert.deepEqual(select(''), { view: 'lab', mode: null });
  assert.deepEqual(select('?mode=after'), { view: 'lab', mode: 'after' });
  assert.deepEqual(select('?view=guide'), { view: 'guide' });
  assert.deepEqual(select('?view=code'), { view: 'code' });
  assert.deepEqual(select('?view=quiz&q=4'), { view: 'quiz', index: 3 });
  for (const bad of ['?view=constructor', '?mode=bad', '?view=lab&q=4', '?view=guide&mode=after',
    '?view=quiz&q=0','?view=quiz&q=01', '?view=quiz&q=5', '?view=quiz&q=1&q=2','?view=code&view=guide']) {
    assert.equal(select(bad), null);
  }
});
