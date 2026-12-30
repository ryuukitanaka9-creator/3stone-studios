// 全ページ共通：スマホのメニューと、フッターのYouTubeリンク
import { loadLinks } from './firebase.js';
import { httpUrl } from './utils.js';

const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
const setOpen = open => {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
};
menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

export const links = loadLinks();
links.then(l => {
  const url = httpUrl(l.youtubeChannel);
  if (!url) return;
  const a = document.getElementById('youtube');
  a.href = url;
  a.hidden = false;
});
