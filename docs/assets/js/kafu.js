import { links } from './site.js';
import { httpUrl, youtubeId } from './utils.js';

/* ─── 本編 ─── */
links.then(l => {
  const pdf = httpUrl(l.scriptPdf);
  if (pdf) document.getElementById('script').href = pdf;

  const id = youtubeId(l.youtubeFilm);
  if (!id) return;
  document.getElementById('soon').hidden = true;
  document.getElementById('watchLink').hidden = false;
  const watch = document.getElementById('watch');
  watch.hidden = false;
  // 押されるまでYouTubeは読み込まない
  document.getElementById('play').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
    f.title = '荷風異聞録 本編';
    f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    document.getElementById('player').replaceChildren(f);
    f.focus();
  });
  if (location.hash === '#watch') watch.scrollIntoView();
});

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
