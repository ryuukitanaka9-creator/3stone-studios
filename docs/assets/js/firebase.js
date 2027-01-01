import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js';
import { getFirestore, doc, getDoc } from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js';
import { initializeAppCheck, ReCaptchaV3Provider } from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-app-check.js';

export const app = initializeApp({
  apiKey: 'AIzaSyBjWngd-IsV2j0zTMUtbl51p3QrCq3t17s',
  authDomain: 'stone-studios-ae674.firebaseapp.com',
  projectId: 'stone-studios-ae674',
  storageBucket: 'stone-studios-ae674.firebasestorage.app',
  messagingSenderId: '344944705980',
  appId: '1:344944705980:web:d4bd35a87191d1ee1cabb9',
});
export const db = getFirestore(app);
initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider('6LcS_yEtAAAAAAYuXubpbOnl2loyTLFmBEkS2xVE'),
  isTokenAutoRefreshEnabled: true,
});

// 荷風異聞録の本編のURL。公開が決まったらここに入れる（空の間は「近日公開」）。
// 管理画面で別のURLを入れると、そちらが優先される。
export const FILM_URL = 'https://www.youtube.com/watch?v=TO_6wQedd48';

// 管理画面で入れるリンク。空のときの表示は各ページで決める。
export const linksDoc = doc(db, 'config', 'links');
export async function loadLinks() {
  try {
    const saved = (await getDoc(linksDoc)).data() || {};
    return { ...saved, youtubeFilm: saved.youtubeFilm || FILM_URL };
  } catch (e) {
    console.warn('links load failed', e);
    return { youtubeFilm: FILM_URL };
  }
}
