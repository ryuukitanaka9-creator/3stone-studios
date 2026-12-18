// Run with: npm test  (Node 20+, no dependencies)
// The date helpers use the viewer's local time zone. Pin it to JST so results
// are the same on every machine and in CI. Must be set before any Date is used.
process.env.TZ = 'Asia/Tokyo';

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { fmtDate, fmtDateTime, esc, escUrl, hashPass } from '../docs/assets/js/utils.js';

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

describe('fmtDateTime', () => {
  test('formats as YYYY.MM.DD HH:mm with zero padding', () => {
    assert.equal(fmtDateTime('2026-03-05T07:04:00+09:00'), '2026.03.05 07:04');
  });

  test('uses 24-hour time and drops seconds', () => {
    assert.equal(fmtDateTime('2026-11-20T23:59:59+09:00'), '2026.11.20 23:59');
    assert.equal(fmtDateTime('2026-11-20T00:00:30+09:00'), '2026.11.20 00:00');
  });

  test('converts UTC to JST across the year boundary', () => {
    assert.equal(fmtDateTime('2026-12-31T15:30:00.000Z'), '2027.01.01 00:30');
  });

  test('date part matches fmtDate', () => {
    const iso = '2026-08-15T21:10:00.000Z';
    assert.ok(fmtDateTime(iso).startsWith(fmtDate(iso) + ' '));
  });
});

describe('esc', () => {
  test('escapes all HTML-special characters', () => {
    assert.equal(esc(`<a href="x" title='y'>&</a>`),
      '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;');
  });

  test('escapes & first so entities are not double-escaped incorrectly', () => {
    assert.equal(esc('&lt;'), '&amp;lt;');
  });

  test('leaves plain and Japanese text unchanged', () => {
    assert.equal(esc(''), '');
    assert.equal(esc('3 Stone Studios の新作'), '3 Stone Studios の新作');
  });

  test('throws on non-string input (callers must pass strings)', () => {
    assert.throws(() => esc(undefined), TypeError);
  });
});

describe('escUrl', () => {
  test('allows http and https URLs (case-insensitive)', () => {
    assert.equal(escUrl('https://example.com/a.png'), 'https://example.com/a.png');
    assert.equal(escUrl('http://example.com'), 'http://example.com');
    assert.equal(escUrl('HTTPS://EXAMPLE.COM'), 'HTTPS://EXAMPLE.COM');
  });

  test('allows root-relative paths', () => {
    assert.equal(escUrl('/booth-ad.jpg'), '/booth-ad.jpg');
  });

  test('makes bare relative paths root-relative', () => {
    assert.equal(escUrl('product-cyber-sword.jpg'), '/product-cyber-sword.jpg');
  });

  test('escapes HTML inside allowed URLs', () => {
    assert.equal(escUrl('https://x.com/?a=1&b="2"'), 'https://x.com/?a=1&amp;b=&quot;2&quot;');
  });

  test('blocks dangerous or unknown schemes', () => {
    assert.equal(escUrl('javascript:alert(1)'), '');
    assert.equal(escUrl('JavaScript:alert(1)'), '');
    assert.equal(escUrl('data:text/html,<script>alert(1)</script>'), '');
    assert.equal(escUrl('vbscript:msgbox(1)'), '');
    assert.equal(escUrl('ftp://example.com/file'), '');
  });

  test('returns empty string for empty, null or undefined', () => {
    assert.equal(escUrl(''), '');
    assert.equal(escUrl(null), '');
    assert.equal(escUrl(undefined), '');
  });
});

describe('hashPass', () => {
  test('returns the SHA-256 hex digest', async () => {
    assert.equal(await hashPass(''),
      'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    assert.equal(await hashPass('abc'),
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  test('hashes UTF-8 (Japanese) input', async () => {
    const out = await hashPass('パスワード');
    assert.match(out, /^[0-9a-f]{64}$/);
    assert.notEqual(out, await hashPass('password'));
  });
});
