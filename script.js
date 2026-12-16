/* =========================================================
   Museum Kenangan — Multi-page + Effects
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Cursor glow ---------- */
  const cursorGlow = document.getElementById('cursorGlow');
  const isDesktop = window.matchMedia('(hover: hover)').matches;
  if (cursorGlow && isDesktop) {
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.opacity = '1';
      cursorGlow.style.left = e.clientX + 'px';
      cursorGlow.style.top = e.clientY + 'px';
    });
    window.addEventListener('mouseleave', () => { cursorGlow.style.opacity = '0'; });
  }

  /* ---------- Splash -> Experience ---------- */
  const splash = document.getElementById('splash');
  const splashTicket = document.getElementById('splashTicket');
  const ticketStage = document.getElementById('ticketStage');
  const experience = document.getElementById('experience');
  const reelTransition = document.getElementById('reelTransition');

  let isEntering = false;

  const enterMuseum = () => {
    if (isEntering) return;
    isEntering = true;

    // animasi sobek tiket
    if (ticketStage) ticketStage.classList.add('tearing');

    // setelah sobekan selesai, masuk experience
    setTimeout(() => {
      splash.classList.add('leaving');
      experience.hidden = false;
      requestAnimationFrame(() => experience.classList.add('ready'));
    }, 900);

    setTimeout(() => {
      splash.style.display = 'none';
      goToPage(0, { silent: true });
      const laguAudio = document.getElementById('laguAudio');
      if (laguAudio) {
        laguAudio.volume = 0.6;
        laguAudio.play().catch(() => {});
      }
    }, 1500);
  };

  if (splashTicket) {
    splashTicket.addEventListener('click', enterMuseum);
    splashTicket.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterMuseum(); }
    });
  }

  /* ---------- Pages ---------- */
  const pages = Array.from(document.querySelectorAll('.page'));
  const dotsContainer = document.getElementById('dots');
  const navPrev = document.getElementById('navPrev');
  const navNext = document.getElementById('navNext');
  const expCounter = document.getElementById('expCounter');
  const progressFill = document.getElementById('progressFill');
  const totalPages = pages.length;
  let currentPage = 0;

  if (dotsContainer) {
    pages.forEach((page, i) => {
      const dot = document.createElement('button');
      dot.className = 'dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Ruang ${i + 1}`);
      dot.setAttribute('data-title', page.dataset.title || `Ruang ${i + 1}`);
      dot.addEventListener('click', () => goToPage(i));
      dotsContainer.appendChild(dot);
    });
  }

  function goToPage(index, opts = {}) {
    if (index < 0 || index >= totalPages) return;
    if (index === currentPage && !opts.silent) return;
    const { silent = false } = opts;

    if (!silent && reelTransition) {
      reelTransition.classList.remove('play');
      void reelTransition.offsetWidth;
      reelTransition.classList.add('play');
    }

    pages.forEach((page, i) => {
      page.classList.remove('active', 'prev');
      if (i === index) page.classList.add('active');
      else if (i < index) page.classList.add('prev');
    });

    currentPage = index;
    updateNav();

    const motorVideo = document.getElementById('motorVideo');
    if (motorVideo && pages[index].dataset.page !== '3') motorVideo.pause();
    const voiceAudio = document.getElementById('voiceAudio');
    if (voiceAudio && pages[index].dataset.page !== '7') voiceAudio.pause();

    if (pages[index].dataset.page === '9') startLetterTypewriter();
    if (pages[index].dataset.page === '5') {
      initCastingSpotlight();
      launchHearts(24);
    }
  }

  function updateNav() {
    if (expCounter) {
      expCounter.textContent = `${String(currentPage + 1).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`;
    }
    if (progressFill) {
      progressFill.style.width = `${((currentPage + 1) / totalPages) * 100}%`;
    }
    if (dotsContainer) {
      Array.from(dotsContainer.children).forEach((dot, i) => {
        dot.classList.toggle('active', i === currentPage);
      });
    }
    if (navPrev) navPrev.disabled = currentPage === 0;
    if (navNext) navNext.disabled = currentPage === totalPages - 1;
  }

  if (navPrev) navPrev.addEventListener('click', () => goToPage(currentPage - 1));
  if (navNext) navNext.addEventListener('click', () => goToPage(currentPage + 1));

  document.addEventListener('keydown', (e) => {
    if (experience.hidden) return;
    if (e.key === 'ArrowRight') goToPage(currentPage + 1);
    if (e.key === 'ArrowLeft') goToPage(currentPage - 1);
  });

  // swipe
  let touchStartX = 0, touchStartY = 0;
  const pagesWrapper = document.getElementById('pages');
  if (pagesWrapper) {
    pagesWrapper.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    pagesWrapper.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (dx < 0) goToPage(currentPage + 1);
        else goToPage(currentPage - 1);
      }
    }, { passive: true });
  }

  /* ---------- Before/After ---------- */
  const baRange = document.getElementById('baRange');
  const baBeforeWrap = document.getElementById('baBeforeWrap');
  const baHandle = document.getElementById('baHandle');
  if (baRange && baBeforeWrap && baHandle) {
    const update = (val) => {
      const pct = Math.max(0, Math.min(100, val));
      baBeforeWrap.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      baHandle.style.left = pct + '%';
    };
    baRange.addEventListener('input', (e) => update(e.target.value));
    update(50);
  }

  /* ---------- Photo modal ---------- */
  const modal = document.getElementById('photoModal');
  const modalImg = document.getElementById('modalImg');
  const modalCaption = document.getElementById('modalCaption');
  document.querySelectorAll('.photo-card').forEach(card => {
    card.addEventListener('click', () => {
      modalImg.src = card.dataset.modal || '';
      modalImg.alt = card.dataset.caption || '';
      modalCaption.textContent = card.dataset.caption || '';
      modal.hidden = false;
    });
  });
  document.querySelectorAll('[data-close-modal]').forEach(el => {
    el.addEventListener('click', () => { modal.hidden = true; });
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') modal.hidden = true; });

  /* ---------- Motor video ---------- */
  const motorVideo = document.getElementById('motorVideo');
  const motorPlay = document.getElementById('motorPlay');
  const motorCaption = document.getElementById('motorCaption');
  const pinList = document.getElementById('pinList');
  if (motorVideo && motorPlay) {
    motorPlay.addEventListener('click', () => {
      if (motorVideo.paused) motorVideo.play().catch(() => {});
      else motorVideo.pause();
    });
    motorVideo.addEventListener('play', () => motorPlay.classList.add('hidden'));
    motorVideo.addEventListener('pause', () => motorPlay.classList.remove('hidden'));
    motorVideo.addEventListener('ended', () => motorPlay.classList.remove('hidden'));
  }
  if (pinList && motorVideo) {
    pinList.addEventListener('click', (e) => {
      const btn = e.target.closest('.pin-pill');
      if (!btn) return;
      pinList.querySelectorAll('.pin-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (btn.dataset.video) {
        motorVideo.pause();
        motorVideo.src = btn.dataset.video;
        motorVideo.load();
        motorPlay.classList.remove('hidden');
      }
      if (motorCaption) motorCaption.textContent = btn.dataset.caption || '';
    });
  }

  /* ---------- Casting spotlight ---------- */
  let spotlightInited = false;
  function initCastingSpotlight() {
    const stage = document.querySelector('.casting-stage');
    const spot = document.getElementById('castingSpotlight');
    if (!stage || !spot || !isDesktop) return;
    if (spotlightInited) return;
    spotlightInited = true;
    stage.addEventListener('mousemove', (e) => {
      const rect = stage.getBoundingClientRect();
      spot.style.left = (e.clientX - rect.left) + 'px';
      spot.style.top = (e.clientY - rect.top) + 'px';
    });
  }

  /* ---------- Casting buttons ---------- */
  const castingResult = document.getElementById('castingResult');
  const btnSetuju = document.getElementById('btnSetuju');
  const btnSangatSetuju = document.getElementById('btnSangatSetuju');
  const setCast = (text) => {
    if (castingResult) castingResult.textContent = text;
    launchHearts(40);
  };
  if (btnSetuju) btnSetuju.addEventListener('click', () => setCast('Validasi resmi dari Mas Fadlan: setuju.'));
  if (btnSangatSetuju) btnSangatSetuju.addEventListener('click', () => setCast('Validasi resmi dari Mas Fadlan: sangat setuju. Adek memang Jang Won-young.'));

  /* ---------- Kata sayang ---------- */
  const btnKataSayang = document.getElementById('btnKataSayang');
  const kataSayangResult = document.getElementById('kataSayangResult');
  const kataSayangCount = document.getElementById('kataSayangCount');
  const sweetLines = [
    'Adek, daripada ngomel, mending peluk.',
    'Kata kotor dikurangi, sayang ke Mas Fadlan ditambah.',
    'Adek tetap Adek. Mas Fadlan tetap sayang. Cuma kata-katanya kita bikin lebih manis.',
    'Mas Fadlan lebih suka Adek ngomong “sayang” daripada kata yang lain.',
    'Kalau Adek mau marah, marahnya pelan-pelan. Mas Fadlan tetap dengar.'
  ];
  const loadCount = () => {
    const saved = parseInt(localStorage.getItem('kataSayangCount') || '0', 10);
    if (kataSayangCount) kataSayangCount.textContent = saved;
    return saved;
  };
  let count = loadCount();
  if (btnKataSayang && kataSayangResult) {
    btnKataSayang.addEventListener('click', () => {
      count += 1;
      localStorage.setItem('kataSayangCount', String(count));
      if (kataSayangCount) kataSayangCount.textContent = count;
      kataSayangResult.textContent = sweetLines[Math.floor(Math.random() * sweetLines.length)];
    });
  }

  /* ---------- Voice ---------- */
  const voiceAudio = document.getElementById('voiceAudio');
  const btnVoicePlay = document.getElementById('btnVoicePlay');
  const voiceIcon = document.getElementById('voiceIcon');
  const voiceTime = document.getElementById('voiceTime');
  const voiceAfter = document.getElementById('voiceAfter');
  const waveform = document.getElementById('waveform');
  if (waveform) {
    const bars = 64;
    for (let i = 0; i < bars; i++) {
      const span = document.createElement('span');
      const h = 20 + Math.abs(Math.sin(i * 0.7)) * 70;
      span.style.height = h + '%';
      span.style.animationDelay = (i * 0.02) + 's';
      waveform.appendChild(span);
    }
  }
  const fmt = (s) => {
    if (!isFinite(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  };
  if (voiceAudio && btnVoicePlay) {
    voiceAudio.addEventListener('loadedmetadata', () => {
      if (voiceTime) voiceTime.textContent = `0:00 / ${fmt(voiceAudio.duration)}`;
    });
    btnVoicePlay.addEventListener('click', () => {
      if (voiceAudio.paused) voiceAudio.play().catch(() => {});
      else voiceAudio.pause();
    });
    voiceAudio.addEventListener('play', () => {
      if (voiceIcon) voiceIcon.textContent = '❚❚';
      if (waveform) waveform.classList.add('playing');
    });
    voiceAudio.addEventListener('pause', () => {
      if (voiceIcon) voiceIcon.textContent = '▶';
      if (waveform) waveform.classList.remove('playing');
    });
    voiceAudio.addEventListener('timeupdate', () => {
      if (voiceTime) voiceTime.textContent = `${fmt(voiceAudio.currentTime)} / ${fmt(voiceAudio.duration)}`;
    });
    voiceAudio.addEventListener('ended', () => {
      if (voiceIcon) voiceIcon.textContent = '▶';
      if (waveform) waveform.classList.remove('playing');
      if (voiceAfter) voiceAfter.hidden = false;
    });
  }

  /* ---------- WA form ---------- */
  const waPesan = document.getElementById('waPesan');
  const btnKirimWA = document.getElementById('btnKirimWA');
  const chipRow = document.getElementById('chipRow');
  const WA_NUMBER = '6285362682021';
  const updateWaBtn = () => {
    if (!waPesan || !btnKirimWA) return;
    btnKirimWA.disabled = waPesan.value.trim().length === 0;
  };
  if (waPesan) { waPesan.addEventListener('input', updateWaBtn); updateWaBtn(); }
  if (chipRow && waPesan) {
    chipRow.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      const text = chip.dataset.chip || '';
      waPesan.value = waPesan.value ? waPesan.value + '\n' + text : text;
      updateWaBtn();
      waPesan.focus();
    });
  }
  if (btnKirimWA) {
    btnKirimWA.addEventListener('click', () => {
      const pesan = waPesan.value.trim();
      if (!pesan) return;
      const full = `[Museum Kenangan — Adek]\n\n${pesan}`;
      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(full)}`;
      window.open(url, '_blank');
    });
  }

  /* ---------- Capsule ---------- */
  const capsuleCountdown = document.getElementById('capsuleCountdown');
  const btnKapsul = document.getElementById('btnKapsul');
  const capsuleTarget = new Date('2027-12-17T00:00:00+07:00').getTime();
  const updateCapsule = () => {
    const diff = capsuleTarget - Date.now();
    if (diff <= 0) {
      if (capsuleCountdown) capsuleCountdown.textContent = 'Kapsul sudah bisa dibuka.';
      if (btnKapsul) btnKapsul.disabled = false;
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    if (capsuleCountdown) capsuleCountdown.textContent = `${d} hari · ${h} jam · ${m} menit · ${s} detik`;
  };
  updateCapsule();
  setInterval(updateCapsule, 1000);
  if (btnKapsul) {
    btnKapsul.addEventListener('click', () => {
      alert('Kapsul 2027 belum dibuka. Mas Fadlan tahu kalau Adek buka lebih cepat.');
    });
  }

  /* ---------- Letter typewriter ---------- */
  let typewriterStarted = false;
  function startLetterTypewriter() {
    if (typewriterStarted) return;
    typewriterStarted = true;
    const typedEls = Array.from(document.querySelectorAll('.letter-typed'));
    const texts = typedEls.map(el => el.dataset.text || el.textContent.trim());
    typedEls.forEach(el => { el.textContent = ''; });

    let elIndex = 0;
    let charIndex = 0;
    const speed = 22;

    function type() {
      if (elIndex >= typedEls.length) return;
      const currentEl = typedEls[elIndex];
      const currentText = texts[elIndex];
      if (charIndex < currentText.length) {
        currentEl.textContent += currentText[charIndex];
        charIndex++;
        setTimeout(type, speed);
      } else {
        elIndex++;
        charIndex = 0;
        setTimeout(type, 260);
      }
    }
    type();
  }

  /* ---------- Now Playing ---------- */
  const laguAudio = document.getElementById('laguAudio');
  const npPlay = document.getElementById('npPlay');
  const npTime = document.getElementById('npTime');
  const npBarFill = document.getElementById('npBarFill');
  if (laguAudio && npPlay) {
    laguAudio.addEventListener('loadedmetadata', () => {
      if (npTime) npTime.textContent = `0:00 / ${fmt(laguAudio.duration)}`;
    });
    npPlay.addEventListener('click', () => {
      if (laguAudio.paused) laguAudio.play().catch(() => {});
      else laguAudio.pause();
    });
    laguAudio.addEventListener('play', () => { npPlay.textContent = '❚❚'; });
    laguAudio.addEventListener('pause', () => { npPlay.textContent = '▶'; });
    laguAudio.addEventListener('ended', () => { npPlay.textContent = '▶'; });
    laguAudio.addEventListener('timeupdate', () => {
      if (npTime) npTime.textContent = `${fmt(laguAudio.currentTime)} / ${fmt(laguAudio.duration)}`;
      if (npBarFill && isFinite(laguAudio.duration)) {
        npBarFill.style.width = (laguAudio.currentTime / laguAudio.duration * 100) + '%';
      }
    });
  }

  /* ---------- Confetti + Hearts ---------- */
  const canvas = document.getElementById('confetti');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let particles = [];
  let raf = null;

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function launchConfetti(amount = 80) {
    if (!canvas || !ctx) return;
    canvas.classList.add('active');
    const colors = ['#1ed760', '#ffffff', '#b3b3b3', '#1db954', '#f3727f'];
    for (let i = 0; i < amount; i++) {
      particles.push({
        type: 'square',
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * canvas.height * 0.3,
        vx: (Math.random() - 0.5) * 4,
        vy: 2 + Math.random() * 4,
        size: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.2,
        life: 1
      });
    }
    if (!raf) loopParticles();
  }

  function launchHearts(amount = 30) {
    if (!canvas || !ctx) return;
    canvas.classList.add('active');
    const colors = ['#1ed760', '#f3727f', '#ffffff', '#1db954'];
    for (let i = 0; i < amount; i++) {
      particles.push({
        type: 'heart',
        x: Math.random() * canvas.width,
        y: canvas.height + 20 + Math.random() * 80,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -(1.5 + Math.random() * 2.5),
        size: 10 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: (Math.random() - 0.5) * 0.5,
        vr: (Math.random() - 0.5) * 0.03,
        life: 1,
        gravity: -0.005
      });
    }
    if (!raf) loopParticles();
  }

  function drawHeart(c, x, y, size) {
    c.beginPath();
    const s = size / 20;
    c.moveTo(x, y + 6 * s);
    c.bezierCurveTo(x, y, x - 10 * s, y, x - 10 * s, y + 7 * s);
    c.bezierCurveTo(x - 10 * s, y + 13 * s, x, y + 18 * s, x, y + 22 * s);
    c.bezierCurveTo(x, y + 18 * s, x + 10 * s, y + 13 * s, x + 10 * s, y + 7 * s);
    c.bezierCurveTo(x + 10 * s, y, x, y, x, y + 6 * s);
    c.fill();
  }

  function loopParticles() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.type === 'square') p.vy += 0.05;
      else p.vy += (p.gravity || 0);
      p.rot += p.vr;
      p.life -= 0.004;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.type === 'heart') {
        drawHeart(ctx, 0, 0, p.size);
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 1.6);
      }
      ctx.restore();
    });
    particles = particles.filter(p => {
      if (p.life <= 0) return false;
      if (p.type === 'square') return p.y < canvas.height + 40;
      return p.y > -60;
    });
    if (particles.length > 0) raf = requestAnimationFrame(loopParticles);
    else { raf = null; canvas.classList.remove('active'); }
  }

  const btnCelebrate = document.getElementById('btnCelebrate');
  if (btnCelebrate) btnCelebrate.addEventListener('click', () => {
    launchConfetti(140);
    setTimeout(() => launchHearts(40), 200);
  });

  /* ---------- Ulangi ---------- */
  const btnUlangi = document.getElementById('btnUlangi');
  if (btnUlangi) {
    btnUlangi.addEventListener('click', () => {
      const laguAudioReset = document.getElementById('laguAudio');
      if (laguAudioReset) laguAudioReset.pause();
      experience.classList.remove('ready');
      splash.style.display = '';
      splash.classList.remove('leaving');
      if (ticketStage) ticketStage.classList.remove('tearing');
      if (splashTicket) {
        splashTicket.style.animation = 'none';
        void splashTicket.offsetWidth;
        splashTicket.style.animation = '';
      }
      experience.hidden = true;
      isEntering = false;
      currentPage = 0;
      typewriterStarted = false;
      pages.forEach((p, i) => p.classList.toggle('active', i === 0));
      updateNav();
    });
  }

});