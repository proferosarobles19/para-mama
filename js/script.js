/* ==========================================================================
   ROSA ELVIRA — UN JARDÍN DE AMOR PARA MAMÁ
   Interactive Experience, Lightbox, Audio Player & Gentle Animations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initGiftOpening(prefersReducedMotion);
  initNavigation();
  initScrollReveal(prefersReducedMotion);
  initImageFallbacks();
  initLightbox();
  initAudioPlayer();

  if (!prefersReducedMotion) {
    initAmbientPetals();
    initHeroSparkles();
    initFinalePetals();
  }
});

/* ==========================================================================
   1. PORTADA: TRANSICIÓN DE APERTURA DE REGALO
   ========================================================================== */
function initGiftOpening(prefersReducedMotion) {
  const openBtn = document.getElementById('openGiftBtn');
  const curtain = document.getElementById('giftCurtain');
  const gardenSection = document.getElementById('jardin');
  const nav = document.getElementById('gardenNav');

  if (!openBtn || !gardenSection) return;

  let hasOpened = false;

  const unlockGarden = (shouldScroll = true) => {
    hasOpened = true;
    document.body.classList.remove('cover-locked');
    if (nav) nav.classList.add('is-visible');
    if (shouldScroll) {
      gardenSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  };

  // Allow direct hash navigation if shared with an anchor
  if (window.location.hash && window.location.hash !== '#portada') {
    unlockGarden(false);
  }

  openBtn.addEventListener('click', () => {
    if (hasOpened) {
      gardenSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      return;
    }

    if (prefersReducedMotion || !curtain) {
      unlockGarden(true);
      return;
    }

    // Play romantic letter-opening curtain animation
    curtain.classList.add('is-active', 'is-closing');

    window.setTimeout(() => {
      document.body.classList.remove('cover-locked');
      gardenSection.scrollIntoView({ behavior: 'auto' });

      curtain.classList.remove('is-closing');
      curtain.classList.add('is-opening');
      if (nav) nav.classList.add('is-visible');
      hasOpened = true;

      window.setTimeout(() => {
        curtain.classList.remove('is-active', 'is-opening');
      }, 980);
    }, 680);
  });
}

/* ==========================================================================
   2. NAVEGACIÓN FLOTANTE Y MENÚ MÓVIL
   ========================================================================== */
function initNavigation() {
  const nav = document.getElementById('gardenNav');
  const toggle = document.getElementById('navToggle');
  const linksWrap = document.getElementById('navLinks');
  const navLinks = Array.from(document.querySelectorAll('.garden-nav__links a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (toggle && linksWrap) {
    const closeMenu = () => {
      linksWrap.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
      const isOpen = linksWrap.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  // Highlight active section in nav
  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
  }

  // Show nav automatically if user scrolls past hero
  window.addEventListener(
    'scroll',
    () => {
      if (!nav || document.body.classList.contains('cover-locked')) return;
      const show = window.scrollY > window.innerHeight * 0.45;
      nav.classList.toggle('is-visible', show);
    },
    { passive: true }
  );
}

/* ==========================================================================
   3. ANIMACIONES DE APARICIÓN PROGRESIVA AL DESPLAZAR
   ========================================================================== */
function initScrollReveal(prefersReducedMotion) {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   4. ESTADO ELEGANTE SI FALTA ALGUNA FOTOGRAFÍA
   ========================================================================== */
function initImageFallbacks() {
  const photos = document.querySelectorAll('.gallery-photo');
  photos.forEach((img) => {
    img.addEventListener('error', () => {
      const parent = img.parentElement;
      if (!parent || parent.querySelector('.photo-placeholder')) return;

      img.style.display = 'none';
      const placeholder = document.createElement('div');
      placeholder.className = 'photo-placeholder';
      placeholder.textContent = 'Recuerdo fotográfico pendiente por colocar en la carpeta assets 🌹';
      parent.appendChild(placeholder);
    });
  });
}

/* ==========================================================================
   5. LIGHTBOX FOTOGRÁFICO CON NAVEGACIÓN Y GESTOS TÁCTILES
   ========================================================================== */
function initLightbox() {
  const lightbox = document.getElementById('lightbox');
  const backdrop = document.getElementById('lightboxBackdrop');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const imgEl = document.getElementById('lightboxImg');
  const captionEl = document.getElementById('lightboxCaption');
  const counterEl = document.getElementById('lightboxCounter');
  const triggers = Array.from(document.querySelectorAll('.photo-trigger'));

  if (!lightbox || !imgEl || !triggers.length) return;

  const items = triggers.map((btn) => {
    const innerImg = btn.querySelector('img');
    return {
      src: btn.dataset.src || (innerImg ? innerImg.getAttribute('src') : ''),
      alt: innerImg ? innerImg.getAttribute('alt') : 'Recuerdo fotográfico',
      caption: btn.dataset.caption || '',
    };
  });

  let currentIndex = 0;
  let lastFocusedTrigger = null;
  let touchStartX = 0;

  const renderSlide = (index) => {
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    imgEl.src = item.src;
    imgEl.alt = item.alt;
    if (captionEl) captionEl.textContent = item.caption;
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${items.length}`;
  };

  const openLightbox = (index, trigger) => {
    lastFocusedTrigger = trigger;
    renderSlide(index);
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    if (closeBtn) closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    if (lastFocusedTrigger) lastFocusedTrigger.focus();
  };

  triggers.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const explicitIdx = Number.parseInt(btn.dataset.lightboxIndex, 10);
      openLightbox(Number.isNaN(explicitIdx) ? idx : explicitIdx, btn);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (backdrop) backdrop.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') renderSlide(currentIndex + 1);
  });

  // Mobile touch swipe navigation
  lightbox.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].screenX;
    },
    { passive: true }
  );

  lightbox.addEventListener(
    'touchend',
    (e) => {
      const deltaX = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(deltaX) > 48) {
        renderSlide(deltaX > 0 ? currentIndex - 1 : currentIndex + 1);
      }
    },
    { passive: true }
  );
}

/* ==========================================================================
   6. REPRODUCTOR DE AUDIO ELEGANTE (SIN AUTOPLAY + FALLBACK ELEGANTE)
   ========================================================================== */
function initAudioPlayer() {
  const playerCard = document.getElementById('musicPlayer');
  const audio = document.getElementById('mamaAudio');
  const playBtn = document.getElementById('playPauseBtn');
  const progressBar = document.getElementById('progressBar');
  const currentTimeEl = document.getElementById('currentTime');
  const durationTimeEl = document.getElementById('durationTime');
  const volumeSlider = document.getElementById('volumeSlider');
  const muteBtn = document.getElementById('muteBtn');
  const controlsWrap = document.getElementById('playerControls');
  const volumeRow = document.getElementById('volumeRow');
  const fallbackEl = document.getElementById('audioFallback');

  if (!audio || !playBtn || !playerCard) return;

  let isSeeking = false;
  let lastVolume = 0.85;
  audio.volume = lastVolume;

  const formatTime = (secs) => {
    if (!Number.isFinite(secs) || secs < 0) return '0:00';
    const mins = Math.floor(secs / 60);
    const rem = Math.floor(secs % 60);
    return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  };

  const setPlayingUI = (playing) => {
    playerCard.classList.toggle('is-playing', playing);
    playBtn.setAttribute('aria-pressed', String(playing));
    playBtn.setAttribute('aria-label', playing ? 'Pausar canción' : 'Reproducir canción');
  };

  const showFallback = () => {
    setPlayingUI(false);
    if (controlsWrap) controlsWrap.hidden = true;
    if (volumeRow) volumeRow.hidden = true;
    if (fallbackEl) fallbackEl.hidden = false;
  };

  const updateRangeFill = (input, ratio) => {
    const pct = Math.max(0, Math.min(100, ratio * 100));
    input.style.background = `linear-gradient(90deg, #B85C7A ${pct}%, rgba(184, 92, 122, 0.2) ${pct}%)`;
  };

  const syncDuration = () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      if (durationTimeEl) durationTimeEl.textContent = formatTime(audio.duration);
      if (fallbackEl) fallbackEl.hidden = true;
      if (controlsWrap) controlsWrap.hidden = false;
      if (volumeRow) volumeRow.hidden = false;
    }
  };

  // Initialize volume bar fill
  if (volumeSlider) updateRangeFill(volumeSlider, lastVolume);

  // Handle missing or broken MP3 gracefully
  const sourceEl = audio.querySelector('source');
  if (sourceEl) {
    sourceEl.addEventListener('error', showFallback);
  }
  audio.addEventListener('error', showFallback);

  audio.addEventListener('loadedmetadata', syncDuration);
  audio.addEventListener('durationchange', syncDuration);
  audio.addEventListener('canplay', syncDuration);
  if (audio.readyState >= 1) syncDuration();

  audio.addEventListener('timeupdate', () => {
    syncDuration();
    if (isSeeking || !Number.isFinite(audio.duration) || audio.duration === 0) return;
    const ratio = audio.currentTime / audio.duration;
    if (progressBar) {
      progressBar.value = (ratio * 100).toFixed(2);
      updateRangeFill(progressBar, ratio);
    }
    if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener('ended', () => {
    setPlayingUI(false);
    if (progressBar) {
      progressBar.value = 0;
      updateRangeFill(progressBar, 0);
    }
    if (currentTimeEl) currentTimeEl.textContent = '0:00';
  });

  playBtn.addEventListener('click', () => {
    if (audio.paused) {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => setPlayingUI(true))
          .catch(() => {
            if (audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || audio.error) {
              showFallback();
            }
          });
      } else {
        setPlayingUI(true);
      }
    } else {
      audio.pause();
      setPlayingUI(false);
    }
  });

  if (progressBar) {
    progressBar.addEventListener('input', () => {
      isSeeking = true;
      const ratio = Number(progressBar.value) / 100;
      updateRangeFill(progressBar, ratio);
      if (Number.isFinite(audio.duration) && currentTimeEl) {
        currentTimeEl.textContent = formatTime(ratio * audio.duration);
      }
    });

    progressBar.addEventListener('change', () => {
      if (Number.isFinite(audio.duration)) {
        audio.currentTime = (Number(progressBar.value) / 100) * audio.duration;
      }
      isSeeking = false;
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', () => {
      const vol = Number(volumeSlider.value);
      audio.volume = vol;
      audio.muted = vol === 0;
      if (vol > 0) lastVolume = vol;
      updateRangeFill(volumeSlider, vol);
      if (muteBtn) muteBtn.classList.toggle('is-muted', audio.muted);
    });
  }

  if (muteBtn && volumeSlider) {
    muteBtn.addEventListener('click', () => {
      audio.muted = !audio.muted;
      const nextVol = audio.muted ? 0 : lastVolume || 0.85;
      audio.volume = nextVol;
      volumeSlider.value = String(nextVol);
      updateRangeFill(volumeSlider, nextVol);
      muteBtn.classList.toggle('is-muted', audio.muted);
    });
  }
}

/* ==========================================================================
   7. PÉTALOS CAYENDO Y DESTELLOS DORADOS (SUTILES Y ARMONIOSOS)
   ========================================================================== */
function createPetals(container, count, palette) {
  if (!container) return;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const petal = document.createElement('span');
    petal.className = 'petal';

    const size = 10 + Math.random() * 11;
    const left = Math.random() * 100;
    const duration = 11 + Math.random() * 11;
    const delay = -Math.random() * duration;
    const sway = (Math.random() > 0.5 ? 1 : -1) * (24 + Math.random() * 44);
    const opacity = 0.28 + Math.random() * 0.36;
    const color = palette[i % palette.length];

    petal.style.width = `${size}px`;
    petal.style.height = `${size * 0.72}px`;
    petal.style.left = `${left}%`;
    petal.style.background = `radial-gradient(circle at 35% 35%, #FFF9F5, ${color})`;
    petal.style.setProperty('--fall-duration', `${duration.toFixed(1)}s`);
    petal.style.setProperty('--fall-delay', `${delay.toFixed(1)}s`);
    petal.style.setProperty('--sway-x', `${sway.toFixed(0)}px`);
    petal.style.setProperty('--petal-opacity', opacity.toFixed(2));
    petal.style.setProperty('--petal-scale', (0.75 + Math.random() * 0.45).toFixed(2));

    fragment.appendChild(petal);
  }

  container.appendChild(fragment);
}

function initAmbientPetals() {
  const layer = document.getElementById('petalsLayer');
  const isMobile = window.innerWidth < 768;
  createPetals(layer, isMobile ? 8 : 13, ['#F8DDE5', '#E8B5C4', '#F5E6D3']);
}

function initFinalePetals() {
  const container = document.getElementById('finalePetals');
  const isMobile = window.innerWidth < 768;
  createPetals(container, isMobile ? 10 : 16, ['#F8DDE5', '#E8B5C4', '#E6CE9E']);
}

function initHeroSparkles() {
  const container = document.getElementById('heroSparkles');
  if (!container) return;
  const count = window.innerWidth < 768 ? 14 : 24;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i += 1) {
    const dot = document.createElement('span');
    dot.className = 'sparkle';
    dot.style.left = `${6 + Math.random() * 88}%`;
    dot.style.top = `${8 + Math.random() * 84}%`;
    dot.style.setProperty('--size', `${3 + Math.random() * 5}px`);
    dot.style.setProperty('--dur', `${3 + Math.random() * 4.2}s`);
    dot.style.setProperty('--delay', `${(Math.random() * 4).toFixed(1)}s`);
    fragment.appendChild(dot);
  }

  container.appendChild(fragment);
}
