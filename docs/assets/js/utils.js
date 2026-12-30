// 画面にもFirebaseにも依存しない小さな関数。Nodeで単体テストできる（test/）。

const pad2 = n => String(n).padStart(2, '0');

/** ISO文字列 -> "YYYY.MM.DD"（見ている人のタイムゾーン） */
export function fmtDate(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
}

/** データベースには残し、サイトには出さないニュース（城戸賞の3件）。管理画面には「非表示」と出る */
export const HIDDEN_NEWS = new Set([
  '5xGHcnFEc5InRbYN9sQ9', // 2026-08-06
  'wuWSBh7Hiwr04BEe9Eb3', // 2026-06-24
  'g0Q7BRHIqrBX9l09M1Jn', // 2026-05-21
]);

/** http(s) のURLだけを通す。それ以外（javascript: など）は '' */
export function httpUrl(s) {
  try {
    const u = new URL(String(s || '').trim());
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
}

/** YouTubeのURLから動画IDを取り出す。YouTubeでない、IDがない場合は '' */
export function youtubeId(s) {
  const href = httpUrl(s);
  if (!href) return '';
  const u = new URL(href);
  const host = u.hostname.replace(/^(www|m)\./, '');
  let id = '';
  if (host === 'youtu.be') id = u.pathname.split('/')[1];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.pathname === '/watch'
      ? u.searchParams.get('v')
      : (u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/) || [])[1];
  }
  return /^[\w-]{11}$/.test(id || '') ? id : '';
}
