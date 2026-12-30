const pages = document.querySelectorAll('.page');
const heartsOverlay = document.getElementById('heartsOverlay');
const audio = document.getElementById('ourSong');
const audioVideo = document.getElementById('ourSongVideo');
const musicToggle = document.getElementById('musicToggle');
const musicLabel = document.getElementById('musicLabel');

/* ===== 1. PAGE BACKGROUND SYNC ===== */
function syncPageBg(pageEl) {
  if (!pageEl) return;
  const bg = getComputedStyle(pageEl).getPropertyValue('--page-bg').trim();
  if (bg) document.body.style.setProperty('--page-bg', bg);
}
syncPageBg(document.querySelector('.page.active'));

/* ===== 2. TEXT LINE-BY-LINE STAGGER REVEAL ===== */
const STAGGER_SELECTOR = [
  '.eyebrow', '.section-kicker', 'h1', 'h2',
  '.hero-copy', '.section-lead', '.tiny-note', '.gold-line',
  '.urdu-line', '.page-inner > p', '.wish-list > p', '.dua',
  '.apology-sign', '.final-sub', '.final-quote', '.inshallah',
  '.love-badge-wrap', '.heart-stage', '.envelope-stage',
  '.balloon-arena', '.reset-balloons'
].join(',');

function animatePageText(pageEl) {
  if (!pageEl) return;
  const items = [...pageEl.querySelectorAll(STAGGER_SELECTOR)]
    .filter(el => !el.closest('.letter-inner'))
    .filter(el => !el.closest('.love-slider-panel'));

  items.forEach(el => {
    el.classList.remove('reveal-line');
    el.style.animationDelay = '';
  });

  // force reflow taake animation restart ho
  void pageEl.offsetWidth;

  items.forEach((el, i) => {
    el.style.animationDelay = (0.08 + i * 0.13).toFixed(2) + 's';
    el.classList.add('reveal-line');
  });
}

function animateLetterContent() {
  const letterInner = document.querySelector('.letter-inner');
  if (!letterInner) return;
  const items = [...letterInner.children];

  items.forEach(el => {
    el.classList.remove('reveal-line');
    el.style.animationDelay = '';
  });
  void letterInner.offsetWidth;

  items.forEach((el, i) => {
    el.style.animationDelay = (0.18 + i * 0.15).toFixed(2) + 's';
    el.classList.add('reveal-line');
  });
}

/* ===== 3. FALLING HEARTS ===== */
const FALL_EMOJIS = ['🩷','❤️','💗','💖','💘','💝','💞','💕','💓','❣️'];
const fallingContainer = document.createElement('div');
fallingContainer.className = 'falling-hearts';
fallingContainer.setAttribute('aria-hidden', 'true');
document.body.appendChild(fallingContainer);

function spawnFallingHeart() {
  const heart = document.createElement('span');
  heart.className = 'falling-heart';
  heart.textContent = FALL_EMOJIS[Math.floor(Math.random() * FALL_EMOJIS.length)];
  heart.style.left = (Math.random() * 96) + 'vw';
  heart.style.fontSize = (14 + Math.random() * 20) + 'px';
  const duration = 7 + Math.random() * 5;
  heart.style.animationDuration = duration + 's';
  heart.style.setProperty('--drift', ((Math.random() - 0.5) * 120) + 'px');
  heart.style.setProperty('--rot', ((Math.random() > 0.5 ? 1 : -1) * (180 + Math.random() * 360)) + 'deg');
  heart.style.setProperty('--op', (0.40 + Math.random() * 0.40).toFixed(2));
  fallingContainer.appendChild(heart);
  setTimeout(() => heart.remove(), duration * 1000 + 250);
}
for (let i = 0; i < 14; i++) setTimeout(spawnFallingHeart, i * 220);
setInterval(spawnFallingHeart, 380);

/* ===== 4. CLICK BLOOM ===== */
const HEART_EMOJIS = ['❤️','💕','💖','💗','💝','🌹','💐','✨','💘','💞','💓','💟','🌸','🌺','🥰','💫','🩷','❣️'];
function bloomHearts(originX, originY) {
  const cx = originX ?? window.innerWidth / 2;
  const cy = originY ?? window.innerHeight / 2;
  const count = originX != null ? 24 : 60;
  for (let i = 0; i < count; i++) {
    const heart = document.createElement('span');
    heart.className = 'bloom-heart';
    heart.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const distance = (originX != null ? 90 : 180) + Math.random() * (originX != null ? 180 : 450);
    heart.style.left = cx + 'px';
    heart.style.top = cy + 'px';
    heart.style.setProperty('--tx', (Math.cos(angle) * distance) + 'px');
    heart.style.setProperty('--ty', (Math.sin(angle) * distance) + 'px');
    heart.style.fontSize = (12 + Math.random() * 22) + 'px';
    heart.style.animationDelay = (Math.random() * 0.25) + 's';
    heart.style.animationDuration = (1.1 + Math.random() * 0.8) + 's';
    heartsOverlay.appendChild(heart);
    setTimeout(() => heart.remove(), 2400);
  }
}

/* ===== 5. PAGE NAVIGATION ===== */
function goToPage(pageNum) {
  bloomHearts();
  for (let i = 0; i < 6; i++) setTimeout(spawnFallingHeart, i * 100);
  setTimeout(() => {
    pages.forEach(p => p.classList.remove('active'));
    const target = document.querySelector(`.page[data-page="${pageNum}"]`);
    if (target) {
      target.classList.add('active');
      syncPageBg(target);
      const inner = target.querySelector('.page-inner');
      if (inner) inner.scrollTop = 0;

      setTimeout(() => animatePageText(target), 60);

      if (String(pageNum) === '3') initHeartTrail(true);
    }
  }, 350);
}
document.querySelectorAll('[data-next]').forEach(el => {
  el.addEventListener('click', (e) => { e.preventDefault(); goToPage(el.dataset.next); });
});

/* ===== 6. HEART + TAIL SPRING GALLERY (Page 3) ===== */
let heartTrailInitialized = false;
let heartProgress = 0;

function initHeartTrail(reset) {
  const stage = document.getElementById('heartStage');
  const layer = document.getElementById('springPhotoLayer');
  const guide = document.getElementById('heartGuidePath');
  const fill = document.getElementById('heartProgressFill');
  const text = document.getElementById('heartProgressText');
  if (!stage || !layer) return;

  const photos = [...layer.querySelectorAll('.spring-photo')];
  const N = photos.length;
  const HEART_COUNT = 11;
  const TAIL_COUNT = N - HEART_COUNT;

  if (reset) {
    heartProgress = 0;
    photos.forEach(p => p.classList.remove('revealed', 'spring-pop'));
    if (fill) fill.style.width = '0%';
    if (text) text.textContent = 'Swipe / drag to spring ✨';
  }

  function layoutPhotos() {
    const rect = stage.getBoundingClientRect();
    const W = rect.width;
    const H = rect.height;
    if (!W || !H) return;

    const isMobile = W <= 640;

    const cx = W * (isMobile ? 0.50 : 0.40);
    const cy = H * (isMobile ? 0.40 : 0.47);
    const rx = isMobile ? W * 0.33 : Math.min(W * 0.185, 185);
    const ry = isMobile ? H * 0.27 : Math.min(H * 0.34, 160);

    function heartPoint(u) {
      const t = Math.PI + u * Math.PI * 2;
      const xRaw = 16 * Math.pow(Math.sin(t), 3);
      const yRaw = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t));
      const nx = xRaw / 16;
      const ny = (yRaw + 11.5) / 28.5;
      const x = cx + nx * rx;
      const y = (cy - ry * 0.95) + ny * (ry * 1.9);
      return { x, y };
    }

    const p0 = { x: cx + rx * 0.25, y: cy + ry * 0.92 };
    const p1 = isMobile ? { x: W * 0.68, y: H * 0.82 } : { x: W * 0.64, y: H * 0.86 };
    const p2 = isMobile ? { x: W * 0.86, y: H * 0.72 } : { x: W * 0.80, y: H * 0.68 };
    const p3 = isMobile ? { x: W * 0.88, y: H * 0.56 } : { x: W * 0.93, y: H * 0.52 };

    function cubic(t, a, b, c, d) {
      const mt = 1 - t;
      return mt*mt*mt*a + 3*mt*mt*t*b + 3*mt*t*t*c + t*t*t*d;
    }
    function tailPoint(u) {
      return {
        x: cubic(u, p0.x, p1.x, p2.x, p3.x),
        y: cubic(u, p0.y, p1.y, p2.y, p3.y)
      };
    }

    photos.forEach((photo, i) => {
      let pt, rot;
      if (i < HEART_COUNT) {
        const u = i / HEART_COUNT;
        pt = heartPoint(u);
        rot = ((i * 37) % 13) - 6;
      } else {
        const k = i - HEART_COUNT;
        const u = (k + 1) / (TAIL_COUNT + 0.4);
        pt = tailPoint(u);
        rot = ((k % 2 === 0 ? 1 : -1) * 6);
      }
      photo.style.left = (pt.x / W * 100).toFixed(2) + '%';
      photo.style.top = (pt.y / H * 100).toFixed(2) + '%';
      photo.style.setProperty('--rot', rot + 'deg');
    });

    if (guide) {
      const sx = 1000 / W;
      const sy = 500 / H;
      const parts = [];
      const heartSteps = 60;
      for (let s = 0; s <= heartSteps; s++) {
        const pt = heartPoint(s / heartSteps);
        parts.push((s === 0 ? 'M' : 'L') + (pt.x * sx).toFixed(1) + ' ' + (pt.y * sy).toFixed(1));
      }
      const tailSteps = 24;
      for (let s = 1; s <= tailSteps; s++) {
        const pt = tailPoint(s / tailSteps);
        parts.push('L' + (pt.x * sx).toFixed(1) + ' ' + (pt.y * sy).toFixed(1));
      }
      guide.setAttribute('d', parts.join(' '));
    }
  }

  function applyProgress(p) {
    heartProgress = Math.max(0, Math.min(1, p));

    photos.forEach((photo, i) => {
      const threshold = (i + 0.55) / N;
      const shouldReveal = heartProgress >= threshold;
      if (shouldReveal && !photo.classList.contains('revealed')) {
        photo.classList.add('revealed', 'spring-pop');
        const rect = photo.getBoundingClientRect();
        if (i % 3 === 0) bloomHearts(rect.left + rect.width / 2, rect.top + rect.height / 2);
      } else if (!shouldReveal && photo.classList.contains('revealed')) {
        photo.classList.remove('revealed', 'spring-pop');
      }
    });

    if (fill) fill.style.width = (heartProgress * 100).toFixed(1) + '%';
    if (text) {
      const countRevealed = photos.filter(p => p.classList.contains('revealed')).length;
      text.textContent = countRevealed >= N
        ? 'All memories revealed 💖✨'
        : `Swipe / drag karo — ${countRevealed}/${N} memories ✨`;
    }
  }

  stage._applyProgress = applyProgress;
  stage._heartProgress = () => heartProgress;

  layoutPhotos();

  if (!heartTrailInitialized) {
    heartTrailInitialized = true;

    let dragging = false, startX = 0, startY = 0, startProgress = 0, movedDistance = 0;

    const onDown = (e) => {
      dragging = true;
      movedDistance = 0;
      stage.classList.add('dragging');
      const pt = e.touches ? e.touches[0] : e;
      startX = pt.clientX;
      startY = pt.clientY;
      startProgress = stage._heartProgress ? stage._heartProgress() : 0;
    };

    const onMove = (e) => {
      if (!dragging) return;
      const pt = e.touches ? e.touches[0] : e;
      const dx = pt.clientX - startX;
      const dy = pt.clientY - startY;
      movedDistance = Math.max(movedDistance, Math.abs(dx) + Math.abs(dy));

      const delta = (-dx - dy) / 320;
      if (stage._applyProgress) stage._applyProgress(startProgress + delta);
      if (e.cancelable) e.preventDefault();
    };

    const onUp = () => {
      if (dragging && movedDistance < 12) {
        if (stage._applyProgress) {
          const cur = stage._heartProgress();
          const next = (Math.floor(cur * N) + 1) / N;
          stage._applyProgress(Math.min(1, next));
        }
      }
      dragging = false;
      stage.classList.remove('dragging');
    };

    stage.addEventListener('mousedown', onDown);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);

    stage.addEventListener('touchstart', onDown, { passive: true });
    stage.addEventListener('touchmove', onMove, { passive: false });
    stage.addEventListener('touchend', onUp, { passive: true });
    stage.addEventListener('touchcancel', onUp, { passive: true });

    stage.addEventListener('wheel', (e) => {
      if (!stage._applyProgress) return;
      const delta = (-e.deltaY - e.deltaX) / 700;
      const cur = stage._heartProgress();
      stage._applyProgress(cur + delta);
      e.preventDefault();
    }, { passive: false });

    layer.addEventListener('dragstart', (e) => e.preventDefault());

    window.addEventListener('resize', () => {
      if (document.querySelector('.page[data-page="3"]')?.classList.contains('active')) {
        layoutPhotos();
      }
    });
  }

  applyProgress(reset ? 0.02 : heartProgress);

  if (reset) {
    setTimeout(() => {
      if (heartProgress < 0.12 && document.querySelector('.page[data-page="3"]')?.classList.contains('active')) {
        applyProgress(0.10);
      }
    }, 850);
  }
}

if (document.querySelector('.page[data-page="3"]')?.classList.contains('active')) {
  initHeartTrail(true);
}

/* ===== 7. MUSIC: AUTO + MUTED FALLBACK + TAP UNLOCK ===== */
let activeMedia = audioVideo || audio;
let mutedAutoplay = false;
let userUnlocked = false;

function setMusicLabel(playing, needTap) {
  if (!musicLabel) return;
  if (needTap) {
    musicLabel.textContent = '🔇 Tap for music 🎵';
    if (musicToggle) musicToggle.classList.add('pulse');
  } else {
    musicLabel.textContent = playing ? 'Pause music' : 'Play our song';
    if (musicToggle) musicToggle.classList.toggle('pulse', !playing);
  }
}

async function tryPlayMedia(media, muted = false) {
  if (!media) return false;
  try {
    media.muted = muted;
    await media.play();
    activeMedia = media;
    mutedAutoplay = muted;
    setMusicLabel(!muted, muted);
    return true;
  } catch (err) {
    return false;
  }
}

async function attemptAutoplay() {
  if (await tryPlayMedia(audio, false)) return;
  if (await tryPlayMedia(audioVideo, false)) return;
  if (await tryPlayMedia(audioVideo, true)) return;
  if (await tryPlayMedia(audio, true)) return;
  setMusicLabel(false, true);
}

function unlockMusic() {
  if (userUnlocked) return;
  userUnlocked = true;

  const media = audioVideo || audio;
  if (audio) audio.muted = false;
  if (audioVideo) audioVideo.muted = false;

  media.play().then(() => {
    activeMedia = media;
    mutedAutoplay = false;
    setMusicLabel(true, false);
    removeUnlockListeners();
  }).catch(() => {
    if (audio && media !== audio) {
      audio.play().then(() => {
        activeMedia = audio;
        mutedAutoplay = false;
        setMusicLabel(true, false);
        removeUnlockListeners();
      }).catch(() => {});
    }
  });
}

function removeUnlockListeners() {
  ['pointerdown','touchstart','click','keydown','scroll'].forEach(evt => {
    document.removeEventListener(evt, unlockMusic, true);
  });
}

window.addEventListener('load', () => {
  attemptAutoplay();
  setTimeout(attemptAutoplay, 500);
});

['pointerdown','touchstart','click','keydown','scroll'].forEach(evt => {
  document.addEventListener(evt, unlockMusic, { capture: true, passive: true });
});

if (musicToggle) {
  musicToggle.addEventListener('click', () => {
    if (!activeMedia) return;
    if (activeMedia.paused) {
      activeMedia.muted = false;
      activeMedia.play().then(() => setMusicLabel(true, false)).catch(() => {});
    } else {
      activeMedia.pause();
      setMusicLabel(false, false);
    }
  });
}

[audio, audioVideo].forEach(media => {
  if (!media) return;
  media.addEventListener('play', () => {
    activeMedia = media;
    if (!media.muted) { mutedAutoplay = false; setMusicLabel(true, false); }
  });
  media.addEventListener('pause', () => {
    if (activeMedia === media && !media.muted) setMusicLabel(false, false);
  });
  media.addEventListener('error', () => {
    if (musicLabel) musicLabel.textContent = 'Song file check karo 🎵';
    if (musicToggle) musicToggle.classList.add('pulse');
  });
});

setMusicLabel(false, false);

/* ===== 8. ENVELOPE LETTER ===== */
(function initEnvelope() {
  const stage = document.getElementById('envelopeStage');
  const btn = document.getElementById('envelopeBtn');
  const hint = document.getElementById('envTapHint');
  const prompt = document.getElementById('letterPrompt');
  if (!stage || !btn) return;

  function openEnvelope() {
    if (stage.classList.contains('opened')) return;
    stage.classList.add('opened');
    if (prompt) prompt.textContent = 'My heart, open for you 💖';

    const rect = btn.getBoundingClientRect();
    bloomHearts(rect.left + rect.width / 2, rect.top + rect.height / 2);

    setTimeout(animateLetterContent, 120);

    setTimeout(() => {
      const card = document.getElementById('letterCard');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 350);
  }

  btn.addEventListener('click', openEnvelope);
  if (hint) hint.addEventListener('click', openEnvelope);
})();

/* ===== 9. POP A BALLOON ===== */
(function initBalloons() {
  const arena = document.getElementById('balloonArena');
  if (!arena) return;
  const balloons = [...arena.querySelectorAll('.balloon')];
  const card = document.getElementById('balloonMessageCard');
  const titleEl = document.getElementById('bmcTitle');
  const textEl = document.getElementById('bmcText');
  const resetBtn = document.getElementById('resetBalloons');
  let cardTimer = null;

  function showMessage(title, text) {
    titleEl.textContent = title;
    textEl.textContent = text;
    card.classList.add('show');
    clearTimeout(cardTimer);
    cardTimer = setTimeout(() => card.classList.remove('show'), 3200);
  }

  balloons.forEach(balloon => {
    balloon.addEventListener('click', () => {
      if (balloon.classList.contains('popped')) return;
      const rect = balloon.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      balloon.classList.add('popped');
      bloomHearts(cx, cy);
      showMessage(balloon.dataset.title || '💖', balloon.dataset.text || '');
      setTimeout(() => { balloon.style.visibility = 'hidden'; }, 460);
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      balloons.forEach((b, i) => {
        b.classList.remove('popped');
        b.style.visibility = 'visible';
        b.style.animationDelay = (i * 0.25) + 's';
      });
      titleEl.textContent = 'Best. Human. Ever.';
      textEl.textContent = 'Tap any balloon to see your little reminder 🎈';
      card.classList.remove('show');
    });
  }
})();

/* ===== 10. LOVE YOU BADGE + SLIDER ===== */
(function initLoveSlider() {
  const badge = document.getElementById('loveBadgeBtn');
  const panel = document.getElementById('loveSliderPanel');
  const closeBtn = document.getElementById('loveSliderClose');
  const slides = [...document.querySelectorAll('.love-slide')];
  const dotsWrap = document.getElementById('lsDots');
  const prevBtn = document.getElementById('lsPrev');
  const nextBtn = document.getElementById('lsNext');
  if (!badge || !panel || !slides.length) return;

  let current = 0;
  const dots = slides.map((_, i) => {
    const d = document.createElement('button');
    d.type = 'button'; d.className = 'ls-dot';
    d.addEventListener('click', () => goSlide(i));
    if (dotsWrap) dotsWrap.appendChild(d);
    return d;
  });
  dots[0].classList.add('active');

  function goSlide(i) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }

  badge.addEventListener('click', () => {
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    const rect = badge.getBoundingClientRect();
    bloomHearts(rect.left + rect.width / 2, rect.top + rect.height / 2);
  });

  if (closeBtn) closeBtn.addEventListener('click', () => {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
  });
  if (prevBtn) prevBtn.addEventListener('click', () => goSlide(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goSlide(current + 1));
})();

/* ===== INITIAL PAGE TEXT ANIMATION ===== */
window.addEventListener('load', () => {
  const activePage = document.querySelector('.page.active');
  if (activePage) animatePageText(activePage);
});