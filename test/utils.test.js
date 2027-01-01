// Run with: npm test  (Node 20+, no dependencies)
// The date helpers use the viewer's local time zone. Pin it to JST so results
// are the same on every machine and in CI. Must be set before any Date is used.
process.env.TZ = 'Asia/Tokyo';

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { fmtDate, httpUrl, newestFirst, SITE_NEWS, youtubeId } from '../docs/assets/js/utils.js';

describe('fmtDate', () => {
  test('formats as YYYY.MM.DD with zero padding', () => {
    assert.equal(fmtDate('2026-03-05T12:00:00+09:00'), '2026.03.05');
  });

  test('converts UTC timestamps (as saved by toISOString) to JST', () => {
    // 15:00 UTC on Dec 31 is already Jan 1 in Japan.
    assert.equal(fmtDate('2026-12-31T15:00:00.000Z'), '2027.01.01');
    assert.equal(fmtDate('2026-12-31T14:59:59.999Z'), '2026.12.31');
  });

  test('handles leap day', () => {
    assert.equal(fmtDate('2028-02-29T00:00:00+09:00'), '2028.02.29');
  });

  test('accepts a date-only string (parsed as UTC midnight)', () => {
    assert.equal(fmtDate('2026-06-01'), '2026.06.01');
  });

  test('accepts a Date or epoch milliseconds', () => {
    assert.equal(fmtDate(new Date('2026-07-07T10:00:00+09:00')), '2026.07.07');
    assert.equal(fmtDate(0), '1970.01.01');
  });

  test('returns NaN placeholders for an unparseable value (current behavior)', () => {
    assert.equal(fmtDate('not a date'), 'NaN.NaN.NaN');
    assert.equal(fmtDate(undefined), 'NaN.NaN.NaN');
  });
});

describe('httpUrl', () => {
  test('allows http and https URLs', () => {
    assert.equal(httpUrl('https://example.com/a?b=1'), 'https://example.com/a?b=1');
    assert.equal(httpUrl(' HTTP://EXAMPLE.com '), 'http://example.com/');
  });

  test('blocks other schemes, relative paths and empty values', () => {
    for (const s of ['javascript:alert(1)', 'data:text/html,x', 'ftp://example.com', '/kafu/', 'example.com', '', null, undefined]) {
      assert.equal(httpUrl(s), '');
    }
  });
});

describe('youtubeId', () => {
  const id = 'dQw4w9WgXcQ';
  test('reads the ID from every common YouTube URL form', () => {
    for (const s of [
      `https://www.youtube.com/watch?v=${id}`,
      `https://www.youtube.com/watch?app=desktop&v=${id}&t=10s`,
      `https://m.youtube.com/watch?v=${id}`,
      `https://youtu.be/${id}?si=abc`,
      `https://www.youtube.com/shorts/${id}`,
      `https://www.youtube.com/live/${id}?feature=share`,
      `https://www.youtube-nocookie.com/embed/${id}`,
    ]) assert.equal(youtubeId(s), id, s);
  });

  test('returns empty string for anything else', () => {
    for (const s of [
      '', null, id, 'https://www.youtube.com/@3stonestudios', 'https://www.youtube.com/watch',
      `https://example.com/watch?v=${id}`, `https://youtube.com.evil.example/watch?v=${id}`,
      'https://youtu.be/"><script>', 'https://www.youtube.com/watch?v=short',
    ]) assert.equal(youtubeId(s), '', String(s));
  });
});

describe('newestFirst', () => {
  test('sorts by date, newest first, without changing the input', () => {
    const posts = [{ date: '2026-07-14T02:00:00.000Z' }, { date: '2027-01-01T03:00:00.000Z' }, { date: '2026-09-21T13:00:00.000Z' }];
    assert.deepEqual(newestFirst(posts).map(p => p.date.slice(0, 7)), ['2027-01', '2026-09', '2026-07']);
    assert.equal(posts[0].date.slice(0, 7), '2026-07');
  });

  test('every built-in news item has a valid date, title and body', () => {
    for (const p of SITE_NEWS) assert(!isNaN(new Date(p.date)) && p.title && p.body, p.title);
  });
});
