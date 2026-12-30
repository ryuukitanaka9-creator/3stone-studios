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

// 管理画面で入れるリンク。空のときの表示は各ページで決める。
export const linksDoc = doc(db, 'config', 'links');
export async function loadLinks() {
  try {
    return (await getDoc(linksDoc)).data() || {};
  } catch (e) {
    console.warn('links load failed', e);
    return {};
  }
}
