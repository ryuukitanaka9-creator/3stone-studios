import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js';
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, setDoc, updateDoc } from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js';
import { app, db, linksDoc } from './firebase.js';
import { fmtDate, httpUrl, youtubeId } from './utils.js';

const $ = id => document.getElementById(id);
const auth = getAuth(app);
const news = collection(db, 'news');
const say = (id, text, bad = false) => { $(id).textContent = text; $(id).classList.toggle('bad', bad); };
const why = e => e.code === 'permission-denied' ? '権限がありません。ログインし直してください。' : `ネットワークを確認してください（${e.code || e.message}）。`;

/* ─── ログイン ───
 * 書きこめるかどうかは firebase/firestore.rules が決める。
 * admin/check は管理者だけが読めるので、読めたら管理者と判断できる。 */
onAuthStateChanged(auth, async user => {
  $('panel').hidden = true;
  $('login').hidden = false;
  if (!user) return;
  try {
    await getDoc(doc(db, 'admin', 'check'));
  } catch (e) {
    say('loginMsg', e.code === 'permission-denied'
      ? `${user.email} には管理者の権限がありません。`
      : `権限を確認できませんでした。${why(e)}`, true);
    await signOut(auth);
    return;
  }
  say('loginMsg', '');
  $('login').hidden = true;
  $('panel').hidden = false;
  loadPosts();
  loadLinkFields();
});
$('google').addEventListener('click', async () => {
  say('loginMsg', '');
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (e) {
    if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return;
    say('loginMsg', `ログインできませんでした（${e.code || e.message}）。`, true);
  }
});
$('logout').addEventListener('click', () => signOut(auth));

/* ─── リンク ─── */
const FIELDS = {
  youtubeFilm: { ok: v => youtubeId(v), msg: '本編のURLが、YouTubeの動画のURLではないようです。' },
  youtubeChannel: { ok: v => httpUrl(v), msg: 'チャンネルのURLは https:// から入れてください。' },
  scriptPdf: { ok: v => httpUrl(v), msg: '脚本PDFのURLは https:// から入れてください。' },
};
async function loadLinkFields() {
  $('saveLinks').disabled = true;
  try {
    const l = (await getDoc(linksDoc)).data() || {};
    for (const k in FIELDS) $(k).value = l[k] || '';
    $('saveLinks').disabled = false;
  } catch (e) { say('linksMsg', `リンクを読み込めませんでした。${why(e)}`, true); }
}
$('links').addEventListener('submit', async e => {
  e.preventDefault();
  const data = {};
  for (const [k, f] of Object.entries(FIELDS)) {
    data[k] = $(k).value.trim();
    if (data[k] && !f.ok(data[k])) { say('linksMsg', f.msg, true); $(k).focus(); return; }
  }
  $('saveLinks').disabled = true;
  try {
    await setDoc(linksDoc, data);
    say('linksMsg', '保存しました。サイトにすぐ反映されます。');
  } catch (err) { say('linksMsg', `保存できませんでした。${why(err)}`, true); }
  $('saveLinks').disabled = false;
});

/* ─── ニュース ─── */
let editing = null;
function resetPost() {
  editing = null;
  $('post').reset();
  $('postTitle').textContent = '新しいニュースを書く';
  $('savePost').textContent = '投稿する';
  $('cancel').hidden = true;
}
$('cancel').addEventListener('click', resetPost);

async function loadPosts() {
  try {
    const snap = await getDocs(query(news, orderBy('date', 'desc')));
    $('posts').replaceChildren(...snap.docs.map(row));
  } catch (e) { say('postMsg', `ニュースを読み込めませんでした。${why(e)}`, true); }
}
function row(d) {
  const p = d.data();
  const li = document.createElement('li');
  const text = document.createElement('span');
  text.textContent = `${fmtDate(p.date)}　${p.title}`;
  const edit = document.createElement('button');
  edit.textContent = '編集';
  edit.addEventListener('click', () => {
    editing = d.id;
    $('title').value = p.title;
    $('body').value = p.body;
    $('postTitle').textContent = 'ニュースを編集';
    $('savePost').textContent = '保存する';
    $('cancel').hidden = false;
    $('title').focus();
  });
  const del = document.createElement('button');
  del.textContent = '削除';
  del.addEventListener('click', async () => {
    if (!confirm(`「${p.title}」を削除しますか？元には戻せません。`)) return;
    try {
      await deleteDoc(doc(db, 'news', d.id));
      if (editing === d.id) resetPost();
      say('postMsg', '削除しました。');
      loadPosts();
    } catch (e) { say('postMsg', `削除できませんでした。${why(e)}`, true); }
  });
  li.append(text, edit, del);
  return li;
}
$('post').addEventListener('submit', async e => {
  e.preventDefault();
  const title = $('title').value.trim();
  const body = $('body').value.trim();
  if (!title || !body) { say('postMsg', '題名と本文を入れてください。', true); return; }
  $('savePost').disabled = true;
  try {
    if (editing) await updateDoc(doc(db, 'news', editing), { title, body });
    else await addDoc(news, { title, body, cat: 'other', date: new Date().toISOString() });
    say('postMsg', editing ? '保存しました。' : '投稿しました。');
    resetPost();
    loadPosts();
  } catch (err) { say('postMsg', `保存できませんでした。${why(err)}`, true); }
  $('savePost').disabled = false;
});
