// 画面にもFirebaseにも依存しない小さな関数。Nodeで単体テストできる（test/）。

const pad2 = n => String(n).padStart(2, '0');

/** ISO文字列 -> "YYYY.MM.DD"（見ている人のタイムゾーン） */
export function fmtDate(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`;
}

/** 荷風異聞録のメイキング */
export const MAKING_URL = 'https://www.youtube.com/watch?v=7R0-qN19nSM';

/** データベースではなく、ここに直接書くニュース。データベースの記事と日付順に並ぶ（管理画面には出ない） */
export const SITE_NEWS = [
  {
    date: '2027-01-02T03:00:00.000Z',
    title: '『荷風異聞録』のメイキングを公開。',
    body: '短編アニメーション『荷風異聞録』ができるまでを見せるメイキング映像を、YouTubeで公開しました。\n灰色の形から組み上がる封じの森、荷風と寅之助、白い虎。約2分の映像です。',
    link: { href: '/kafu/#making', text: 'メイキングを見る' },
  },
  {
    date: '2027-01-01T03:00:00.000Z',
    title: '短編アニメーション『荷風異聞録』、YouTubeで公開。',
    body: 'オリジナル短編アニメーション『荷風異聞録』をYouTubeで公開しました。\n死者の都・峠美で暮らす森番の荷風と少年・寅之助、そして森に現れた白い虎の物語です。約6分、無料でご覧いただけます。',
    link: { href: '/kafu/#watch', text: '本編を見る' },
  },
];

/** 新しい順に並べる。元の配列は変えない */
export const newestFirst = posts => [...posts].sort((a, b) => new Date(b.date) - new Date(a.date));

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
