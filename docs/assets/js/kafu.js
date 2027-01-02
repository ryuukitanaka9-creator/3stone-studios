import { links } from './site.js';
import { FILM_URL } from './firebase.js';
import { MAKING_URL, youtubeId } from './utils.js';

/* ─── 本編 ─── */
// 押されるまでYouTubeは読み込まない
function player(button, box, title, getUrl) {
  document.getElementById(button).addEventListener('click', async () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${youtubeId(await getUrl())}?autoplay=1&rel=0`;
    f.title = title;
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    document.getElementById(box).replaceChildren(f);
    f.focus();
  });
}
player('play', 'player', '荷風異聞録 本編', async () => {
  const { youtubeFilm } = await links;
  return youtubeId(youtubeFilm) ? youtubeFilm : FILM_URL;
});
player('makingPlay', 'makingPlayer', '荷風異聞録 メイキング', () => MAKING_URL);

/* ─── 場面 ─── */
const gallery = document.getElementById('gallery');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const go = dir => gallery.scrollBy({
  left: dir * (gallery.firstElementChild.offsetWidth + 16),
  behavior: calm.matches ? 'auto' : 'smooth',
});
document.getElementById('prev').addEventListener('click', () => go(-1));
document.getElementById('next').addEventListener('click', () => go(1));
gallery.addEventListener('keydown', e => {
  const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (dir) { e.preventDefault(); go(dir); }
});
