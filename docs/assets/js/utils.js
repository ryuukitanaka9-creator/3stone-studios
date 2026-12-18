// Pure helper functions shared by main.js.
// No DOM or Firebase dependencies, so they can be unit tested in Node (see test/).

const pad2 = n => String(n).padStart(2, '0');

/** ISO string -> "YYYY.MM.DD" in the viewer's local time zone. */
export function fmtDate(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
}

/** ISO string -> "YYYY.MM.DD HH:mm" in the viewer's local time zone. */
export function fmtDateTime(iso) {
  const d = new Date(iso);
  return `${fmtDate(iso)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}

/** Escape a string for safe use in HTML text and attribute values. */
export function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/**
 * Allow only http(s) URLs and site paths; return '' for anything else
 * (e.g. javascript:, data:). Bare relative paths are made root-relative.
 */
export function escUrl(s) {
  s = s || '';
  if (/^(https?:\/\/|\/)/i.test(s)) return esc(s);
  if (s && !s.includes(':')) return esc('/' + s);
  return '';
}

/** SHA-256 hex digest of a string (Web Crypto; also available in Node 20+). */
export async function hashPass(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}
