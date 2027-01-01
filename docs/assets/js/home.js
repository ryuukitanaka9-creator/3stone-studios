import { collection, getDocs, orderBy, query } from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js';
import { db } from './firebase.js';
import { startOpening } from './opening.js';
import { links } from './site.js';
import { fmtDate, HIDDEN_NEWS, newestFirst, SITE_NEWS, youtubeId } from './utils.js';

// 以前の管理画面の場所（/#admin）から来たら、新しい場所へ
if (location.hash === '#admin') location.replace('/admin/');

/* ─── オープニング映像 ─── */
const header = document.querySelector('header');
new IntersectionObserver(([e]) => header.classList.toggle('over', e.isIntersecting), { rootMargin: '-72px 0px 0px' })
  .observe(document.querySelector('.opening'));

startOpening(document.getElementById('opening'), document.getElementById('openingPlay'));

/* ─── 作品のボタン ─── */
links.then(l => {
  if (!youtubeId(l.youtubeFilm)) return;
  const a = document.getElementById('filmLink');
  a.textContent = '本編を見る';
  a.href = '/kafu/#watch';
});

/* ─── ニュース ─── */
const FIRST = 3;
const list = document.getElementById('newsList');
const more = document.getElementById('newsMore');

function item(post) {
  const li = document.createElement('li');
  const time = document.createElement('time');
  time.dateTime = post.date;
  time.textContent = fmtDate(post.date);
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = post.title;
  const body = document.createElement('p');
  body.textContent = post.body;
  details.append(summary, body);
  if (post.link) {
    const a = document.createElement('a');
    a.href = post.link.href;
    a.textContent = post.link.text;
    details.append(a);
  }
  li.append(time, details);
  return li;
}

async function loadNews() {
  try {
    const snap = await getDocs(query(collection(db, 'news'), orderBy('date', 'desc')));
    const saved = snap.docs.filter(d => !HIDDEN_NEWS.has(d.id)).map(d => d.data());
    const posts = newestFirst([...SITE_NEWS, ...saved]);
    list.replaceChildren(...posts.slice(0, FIRST).map(item));
    more.hidden = posts.length <= FIRST;
    more.addEventListener('click', () => {
      list.append(...posts.slice(FIRST).map(item));
      list.children[FIRST].querySelector('summary').focus();
      more.hidden = true;
    }, { once: true });
  } catch (e) {
    console.warn('news load failed', e);
    list.innerHTML = '<li>ニュースを読み込めませんでした。時間をおいて、もう一度開いてください。</li>';
  }
}
loadNews();

/* ─── お問い合わせ（メールアプリを開く） ─── */
const MAIL = 'ryukitanaka3@gmail.com';
const topic = document.getElementById('topic');
document.querySelectorAll('[data-topic]').forEach(a => a.addEventListener('click', () => { topic.value = a.dataset.topic; }));
document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const subject = `【3SS お問い合わせ】${topic.value} — ${v('name')}`;
  const body = `お名前：${v('name')}\nメール：${v('email')}\nご用件：${topic.value}\n\n${v('message')}`;
  location.href = `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.getElementById('sent').textContent =
    `メールアプリが開きます。内容を確認して、そのまま送信してください。開かないときは ${MAIL} に直接お送りください。`;
});
