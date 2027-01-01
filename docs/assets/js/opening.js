// オープニング映像。ふだんは音なしの動画を自動再生する。
// iPhoneの低電力モードなどで動画が止められたとき、読み込めないときは、
// 同じ映像の「動く画像」（WebP）に替えて、押さなくても流れるようにする。
// それも使えないときと、動きを減らす設定のときだけ、ロゴの絵と再生ボタンを出す。
export function startOpening(video, button) {
  const box = video.parentElement;
  const stopped = on => { box.classList.toggle('stopped', on); button.hidden = !on; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // autoplay属性で、このスクリプトより先に始まっていることもある
  const started = () => video.currentTime > 0;
  let timer, replaced = false;

  video.muted = true; // 属性だけでは音なしと見なさないブラウザがある
  video.addEventListener('playing', () => { clearTimeout(timer); if (!replaced) stopped(false); });

  const play = () => {
    if (video.error || video.networkState === 3 /* NO_SOURCE */) video.load();
    return video.play();
  };
  button.addEventListener('click', () => play().catch(() => stopped(true)));

  function useImage() {
    if (replaced || started()) return;
    replaced = true;
    clearTimeout(timer);
    video.pause();
    const img = new Image();
    img.className = 'anim';
    img.alt = video.getAttribute('aria-label');
    img.onload = () => video.replaceWith(img);
    img.onerror = () => { replaced = false; stopped(true); };
    img.src = matchMedia('(max-aspect-ratio: 13/10)').matches ? video.dataset.animTall : video.dataset.anim;
  }

  if (calm) { video.removeAttribute('autoplay'); video.pause(); stopped(true); return; }
  timer = setTimeout(useImage, 5000);
  play().catch(useImage);
}
