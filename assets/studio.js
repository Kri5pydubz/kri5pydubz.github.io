(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Trailer: muted autoplay when scrolled into view, pause when out of view.
  document.querySelectorAll('[data-trailer]').forEach((box) => {
    const v = box.querySelector('video');
    const playBtn = box.querySelector('[data-play]');
    const soundBtn = box.querySelector('[data-sound]');
    let userPaused = false;
    const syncPlay = () => {
      if (!playBtn) return;
      playBtn.textContent = v.paused ? '\u25BA Play' : '\u275A\u275A Pause';
      playBtn.setAttribute('aria-label', v.paused ? 'Play trailer' : 'Pause trailer');
    };
    if (playBtn) playBtn.addEventListener('click', () => {
      if (v.paused) { userPaused = false; v.play().catch(() => {}); }
      else { userPaused = true; v.pause(); }
      syncPlay();
    });
    if (soundBtn) soundBtn.addEventListener('click', () => {
      v.muted = !v.muted;
      soundBtn.textContent = v.muted ? '\uD83D\uDD07 Sound' : '\uD83D\uDD0A Mute';
      soundBtn.setAttribute('aria-label', v.muted ? 'Turn trailer sound on' : 'Mute trailer');
      if (v.paused) { userPaused = false; v.play().catch(() => {}); }
      syncPlay();
    });
    v.addEventListener('play', syncPlay);
    v.addEventListener('pause', syncPlay);
    v.addEventListener('click', () => {
      v.muted = !v.muted;
      if (soundBtn) {
        soundBtn.textContent = v.muted ? '\uD83D\uDD07 Sound' : '\uD83D\uDD0A Mute';
        soundBtn.setAttribute('aria-label', v.muted ? 'Turn trailer sound on' : 'Mute trailer');
      }
      if (v.paused) v.play().catch(() => {});
    });
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting && e.intersectionRatio >= 0.4) { if (!userPaused) v.play().catch(() => {}); }
          else v.pause();
        });
      }, { threshold: [0, 0.4] }).observe(box);
    }
    syncPlay();
  });

  // Ep 03 card: muted trailer preview on hover, keyboard focus, or when scrolled into view on touch screens.
  const card = document.querySelector('.ep03-card');
  if (card) {
    const thumb = card.querySelector('.yt-thumb');
    const v = card.querySelector('video.preview');
    const sound = card.querySelector('.yt-sound');
    const start = () => { thumb.classList.add('is-previewing'); v.play().catch(() => {}); };
    const stop = () => { if (!v.muted) return; thumb.classList.remove('is-previewing'); v.pause(); };
    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', stop);
    card.addEventListener('focusin', start);
    card.addEventListener('focusout', stop);
    // Click or Enter/Space toggles the trailer in place: start it, then toggle sound, then stop.
    const setSound = (on) => {
      v.muted = !on;
      if (sound) {
        sound.textContent = on ? '\uD83D\uDD0A' : '\uD83D\uDD07';
        sound.setAttribute('aria-label', on ? 'Mute trailer' : 'Turn trailer sound on');
      }
    };
    const toggle = () => {
      if (v.paused || !thumb.classList.contains('is-previewing')) { setSound(false); v.currentTime = 0; start(); }
      else if (v.muted) { setSound(true); v.play().catch(() => {}); }
      else { setSound(false); thumb.classList.remove('is-previewing'); v.pause(); v.currentTime = 0; }
    };
    card.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-sound]')) return;
      toggle();
    });
    card.addEventListener('keydown', (ev) => {
      if (ev.target !== card) return;
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); }
    });
    if (sound) sound.addEventListener('click', (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      v.muted = !v.muted;
      sound.textContent = v.muted ? '\uD83D\uDD07' : '\uD83D\uDD0A';
      sound.setAttribute('aria-label', v.muted ? 'Turn trailer sound on' : 'Mute trailer');
      if (!v.muted) { v.currentTime = 0; start(); }
    });
    if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window && !reduce) {
      new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) start(); else stop(); });
      }, { threshold: 0.6 }).observe(card);
    }
  }

  // Playtest form: AJAX to FormSubmit, inline feedback, normal POST fallback.
  const form = document.getElementById('playtest-form');
  if (form) {
    const status = document.getElementById('pt-status');
    const btn = form.querySelector('.pt-submit');
    form.addEventListener('submit', async (ev) => {
      if (!window.fetch || !window.FormData) return; // graceful fallback: native submit
      ev.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      btn.disabled = true;
      status.className = 'pt-status';
      status.textContent = 'Sending\u2026';
      try {
        const res = await fetch('https://formsubmit.co/ajax/krispydubz@gmail.com', {
          method: 'POST',
          headers: { 'Accept': 'application/json' },
          body: data
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || String(json.success) === 'false') throw new Error(json.message || 'Request failed');
        form.classList.add('is-sent');
        status.className = 'pt-status is-ok';
        status.textContent = "You're on the list! Thanks for signing up to playtest Dubz Studio games.";
      } catch (err) {
        status.className = 'pt-status is-err';
        status.textContent = 'That didn\u2019t send. Please try again, or email krispydubz@gmail.com.';
        btn.disabled = false;
      }
    });
  }
})();
