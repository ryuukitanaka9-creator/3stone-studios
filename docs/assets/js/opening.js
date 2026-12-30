// オープニング映像。ふだんは音なしで自動再生する。
// iPhoneの省電力モードなどで止められたとき、読み込めないときは、
// ロゴの絵と再生ボタンを出す（押せば再生できる）。
export function startOpening(video, button) {
  const box = video.parentElement;
  const stopped = on => { box.classList.toggle('stopped', on); button.hidden = !on; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // autoplay属性で、このスクリプトより先に始まっていることもある
  const started = () => video.currentTime > 0;
  let timer;

  video.muted = true; // 属性だけでは音なしと見なさないブラウザがある
  video.addEventListener('playing', () => { clearTimeout(timer); stopped(false); });

  const play = () => {
    if (video.error || video.networkState === 3 /* NO_SOURCE */) video.load();
    const p = video.play();
    if (p) p.catch(() => { if (!started()) stopped(true); });
  };
  button.addEventListener('click', play);

  if (calm) { video.removeAttribute('autoplay'); video.pause(); stopped(true); return; }
  timer = setTimeout(() => { if (!started()) stopped(true); }, 5000);
  play();
}
