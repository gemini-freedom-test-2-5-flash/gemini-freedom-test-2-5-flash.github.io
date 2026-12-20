(() => {
  const STUDIOS = {
    elliptica: {
      title: 'Elliptica — Birch & Swinnerton-Dyer Studio',
      url: 'https://gemini-freedom-test-2-5-flash.github.io/elliptica/'
    },
    stalacpipe: {
      title: 'Stalacpipe — Cavern Lithophone & Acoustic Ray Studio',
      url: 'https://gemini-freedom-test-2-5-flash.github.io/stalacpipe/'
    },
    chromalzw: {
      title: 'ChromaLZW — Rate-Distortion GIF & LZW Studio',
      url: 'https://gemini-freedom-test-2-5-flash.github.io/chromalzw/'
    },
    'silicon-loom': {
      title: 'Silicon Loom — Semiconductor Die Tapestry Studio',
      url: 'https://gemini-freedom-test-2-5-flash.github.io/silicon-loom/'
    },
    'solo-amp': {
      title: 'SoloAmp — Skinnable Web Audio Synth & Sequencer',
      url: 'https://gemini-freedom-test-2-5-flash.github.io/solo-amp/'
    },
    'solo-hub': {
      title: 'Solo Hub — Generative Art, Automata & Gravity Lab',
      url: 'https://gemini-freedom-test-2-5-flash.github.io/solo-hub/'
    }
  };

  // Live UTC clock
  const clockEl = document.getElementById('utc-clock');
  function updateClock() {
    const now = new Date();
    clockEl.textContent = now.toISOString().slice(11, 19) + ' UTC';
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Filter pills
  const pills = Array.from(document.querySelectorAll('.pill'));
  const cards = Array.from(document.querySelectorAll('.card'));
  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter;
      pills.forEach(p => {
        const active = p === pill;
        p.classList.toggle('active', active);
        p.setAttribute('aria-selected', String(active));
      });
      cards.forEach(card => {
        const tags = (card.dataset.tags || '').split(' ');
        card.classList.toggle('hidden', filter !== 'all' && !tags.includes(filter));
      });
    });
  });

  // Inline interactive preview modal
  const modal = document.getElementById('preview-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalUrl = document.getElementById('modal-url');
  const modalExternal = document.getElementById('modal-external');
  const modalIframe = document.getElementById('modal-iframe');
  const modalClose = document.getElementById('modal-close');

  function openModal(id) {
    const info = STUDIOS[id];
    if (!info) return;
    modalTitle.textContent = info.title;
    modalUrl.textContent = info.url;
    modalExternal.href = info.url;
    modalIframe.src = info.url;
    modal.hidden = false;
  }
  function closeModal() {
    modal.hidden = true;
    modalIframe.src = 'about:blank';
  }

  document.querySelectorAll('[data-launch]').forEach(el => {
    el.addEventListener('click', () => openModal(el.dataset.launch));
  });
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  // Live procedural canvas previews for all 4 studios
  let running = true;
  const toggleBtn = document.getElementById('toggle-anim');
  toggleBtn.addEventListener('click', () => {
    running = !running;
    toggleBtn.textContent = running ? 'Pause Previews' : 'Resume Previews';
  });

  const cvElliptica = document.getElementById('cv-elliptica').getContext('2d');
  const cvStalac = document.getElementById('cv-stalacpipe').getContext('2d');
  const cvChroma = document.getElementById('cv-chromalzw').getContext('2d');
  const cvLoom = document.getElementById('cv-silicon-loom').getContext('2d');
  const cvAmp = document.getElementById('cv-solo-amp').getContext('2d');
  const cvHub = document.getElementById('cv-solo-hub').getContext('2d');

  // Flow field particles for Solo Hub preview
  const particles = Array.from({ length: 130 }, (_, i) => ({
    x: (i * 37) % 520,
    y: (i * 73) % 260,
    hue: 165 + (i % 75)
  }));
  cvHub.fillStyle = '#050811';
  cvHub.fillRect(0, 0, 520, 260);

  function drawChroma(t) {
    const ctx = cvChroma;
    const w = 520, h = 260;
    const split = w * (0.48 + 0.14 * Math.sin(t * 0.7));

    // Smooth chromatic prism (left)
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.45, '#1d4ed8');
    grad.addColorStop(0.75, '#7e22ce');
    grad.addColorStop(1, '#db2777');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Glowing orbs
    const orb1x = 140 + Math.sin(t * 1.1) * 28;
    const orb1y = 115 + Math.cos(t * 0.9) * 18;
    const rg1 = ctx.createRadialGradient(orb1x, orb1y, 4, orb1x, orb1y, 56);
    rg1.addColorStop(0, '#fef08a');
    rg1.addColorStop(0.45, '#f59e0b');
    rg1.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = rg1;
    ctx.beginPath(); ctx.arc(orb1x, orb1y, 56, 0, Math.PI * 2); ctx.fill();

    const orb2x = 345 + Math.cos(t * 0.8) * 30;
    const orb2y = 128 + Math.sin(t * 1.2) * 20;
    const rg2 = ctx.createRadialGradient(orb2x, orb2y, 4, orb2x, orb2y, 62);
    rg2.addColorStop(0, '#ffffff');
    rg2.addColorStop(0.4, '#f472b6');
    rg2.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = rg2;
    ctx.beginPath(); ctx.arc(orb2x, orb2y, 62, 0, Math.PI * 2); ctx.fill();

    // Quantized RD-LZW horizontal phrase bands (right of split)
    ctx.save();
    ctx.beginPath(); ctx.rect(split, 0, w - split, h); ctx.clip();
    const cell = 8;
    for (let y = 0; y < h; y += cell) {
      for (let x = Math.floor(split / cell) * cell; x < w; x += cell * 2) {
        const d = Math.hypot(x - orb2x, y - orb2y);
        let col = '#1e3a8a';
        if (d < 24) col = '#fce7f3';
        else if (d < 46) col = '#f472b6';
        else if (y > 175) col = ((x + y) / cell) % 2 === 0 ? '#9d174d' : '#be185d';
        else if (y > 125) col = '#3b82f6';
        else col = '#1d4ed8';
        ctx.fillStyle = col;
        ctx.fillRect(x, y, cell * 2 - 1, cell - 1);
      }
    }
    ctx.restore();

    // Split divider
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(split, 0); ctx.lineTo(split, h); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(split, h / 2, 11, 0, Math.PI * 2); ctx.fill();
    ctx.stroke();
  }

  function drawLoom(t) {
    const ctx = cvLoom;
    const w = 520, h = 260;
    ctx.fillStyle = '#1b1410';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#8c2d19', '#d97706', '#e7e5e4', '#0f766e', '#292524'];
    const cell = 10;
    const progress = ((t * 0.25) % 1);
    const split = w * 0.5;

    // Left: IC Die layout traces
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      ctx.strokeRect(24 + i * 12, 24 + i * 8, 210 - i * 24, 212 - i * 16);
    }
    // Metal pads
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#f59e0b' : '#38bdf8';
      ctx.fillRect(46 + i * 38, 42, 22, 22);
      ctx.fillRect(46 + i * 38, 194, 22, 22);
    }
    ctx.fillStyle = 'rgba(20, 184, 166, 0.45)';
    ctx.fillRect(88, 92, 84, 76);

    // Right: Diné woven silicon tapestry
    for (let y = 0; y < h; y += cell) {
      for (let x = split; x < w; x += cell) {
        const gx = Math.floor((x - split) / cell);
        const gy = Math.floor(y / cell);
        const dist = Math.abs(gx - 13) + Math.abs(gy - 13);
        const idx = (dist + Math.floor(t * 2)) % cols.length;
        ctx.fillStyle = cols[idx];
        const offset = (gy % 2) * 2;
        ctx.fillRect(x + offset, y + 1, cell - 2, cell - 3);
      }
    }
    // Shuttle scanline
    const sy = Math.floor(progress * h);
    ctx.fillStyle = 'rgba(254, 243, 199, 0.35)';
    ctx.fillRect(split, sy, w - split, 3);
    ctx.strokeStyle = '#fbbf24';
    ctx.beginPath(); ctx.moveTo(split, 0); ctx.lineTo(split, h); ctx.stroke();
  }

  function drawAmp(t) {
    const ctx = cvAmp;
    const w = 520, h = 260;
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#1e1b4b');
    bg.addColorStop(1, '#090d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Floating Audion oval shell
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(64, 46, 392, 168, 84);
    ctx.fill();
    ctx.stroke();

    // LCD visualizer screen
    ctx.fillStyle = '#051510';
    ctx.beginPath();
    ctx.roundRect(130, 74, 260, 76, 10);
    ctx.fill();

    // Spectrum bars
    const bars = 24;
    for (let i = 0; i < bars; i++) {
      const amp = 0.25 + 0.7 * Math.abs(Math.sin(t * 3.4 + i * 0.45) * Math.cos(t * 1.5 - i * 0.2));
      const bh = Math.max(6, amp * 58);
      const bx = 140 + i * 10;
      const g = ctx.createLinearGradient(0, 144 - bh, 0, 144);
      g.addColorStop(0, '#a78bfa');
      g.addColorStop(0.5, '#38bdf8');
      g.addColorStop(1, '#34d399');
      ctx.fillStyle = g;
      ctx.fillRect(bx, 144 - bh, 7, bh);
    }

    // 16-step sequencer LEDs
    const activeStep = Math.floor(t * 6) % 16;
    for (let i = 0; i < 16; i++) {
      const x = 136 + i * 15.5;
      ctx.fillStyle = i === activeStep ? '#f472b6' : (i % 4 === 0 ? '#38bdf8' : '#334155');
      ctx.fillRect(x, 166, 11, 16);
    }
  }

  function drawHub(t) {
    const ctx = cvHub;
    const w = 520, h = 260;
    ctx.fillStyle = 'rgba(5, 8, 17, 0.14)';
    ctx.fillRect(0, 0, w, h);
    for (const p of particles) {
      const angle = Math.sin(p.x * 0.014 + t * 0.6) * Math.cos(p.y * 0.016 - t * 0.4) * Math.PI * 2;
      const nx = p.x + Math.cos(angle) * 2.2;
      const ny = p.y + Math.sin(angle) * 2.2;
      ctx.strokeStyle = `hsla(${p.hue}, 88%, 62%, 0.72)`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      p.x = (nx + w) % w;
      p.y = (ny + h) % h;
    }
    // Orbiting gravity bodies
    const cx = w * 0.72, cy = h * 0.5;
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
    for (let i = 1; i <= 3; i++) {
      const r = 24 * i;
      const a = t * (1.8 / i) + i;
      ctx.fillStyle = ['#38bdf8', '#a78bfa', '#34d399'][i - 1];
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.65, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStalac(t) {
    const ctx = cvStalac;
    const w = 520, h = 260;
    ctx.fillStyle = '#0b0e12';
    ctx.fillRect(0, 0, w, h);

    const walls = [
      [44, 118], [92, 42], [248, 24], [412, 38], [478, 112],
      [452, 206], [336, 236], [140, 230], [56, 192]
    ];
    ctx.beginPath();
    walls.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = '#15120d';
    ctx.fill();
    ctx.strokeStyle = 'rgba(217, 168, 108, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(270, 175); ctx.lineTo(368, 162); ctx.lineTo(408, 198); ctx.lineTo(332, 222); ctx.lineTo(256, 204);
    ctx.closePath();
    ctx.fillStyle = 'rgba(45, 212, 191, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const lx = 226, ly = 152;
    const nodes = [
      [118, 96], [162, 68], [218, 62], [282, 58], [346, 74], [398, 108],
      [148, 134], [204, 106], [268, 104], [326, 122], [374, 148], [134, 182]
    ];
    const safeT = Math.max(0, t);
    const activeIdx = ((Math.floor(safeT * 1.4) % nodes.length) + nodes.length) % nodes.length;
    const phase = ((safeT * 1.4) % 1 + 1) % 1;
    const [sx, sy] = nodes[activeIdx];

    for (let k = 0; k < 3; k++) {
      const p = (phase + k * 0.32) % 1;
      const r = 10 + p * 185;
      ctx.strokeStyle = `rgba(245, 193, 108, ${(1 - p) * 0.65})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(245, 193, 108, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(248, 24);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.setLineDash([]);

    nodes.forEach(([x, y], i) => {
      const active = i === activeIdx;
      ctx.fillStyle = active ? '#2dd4bf' : '#d6b482';
      ctx.beginPath();
      ctx.arc(x, y, active ? 6.5 : 4.2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = '#2dd4bf';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lx, ly, 7 + Math.sin(t * 4) * 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(lx, ly, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawElliptica(t) {
    const ctx = cvElliptica;
    const w = 520, h = 260;
    ctx.fillStyle = '#080d18';
    ctx.fillRect(0, 0, w, h);

    // Subtle coordinate grid on left plane
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 20; x <= 310; x += 29) {
      ctx.beginPath(); ctx.moveTo(x, 16); ctx.lineTo(x, 244); ctx.stroke();
    }
    for (let y = 26; y <= 234; y += 26) {
      ctx.beginPath(); ctx.moveTo(16, y); ctx.lineTo(312, y); ctx.stroke();
    }

    const ox = 150, oy = 130, sx = 50, sy = 42;
    const toPx = (x, y) => [ox + x * sx, oy - y * sy];
    const f = (x) => x * x * x - 3 * x + 1;

    // Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.beginPath();
    ctx.moveTo(16, oy); ctx.lineTo(312, oy);
    ctx.moveTo(ox, 16); ctx.lineTo(ox, 244);
    ctx.stroke();

    // Plot elliptic curve y^2 = x^3 - 3x + 1
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
    ctx.shadowBlur = 8;
    for (const sign of [1, -1]) {
      let drawing = false;
      ctx.beginPath();
      for (let x = -2.3; x <= 2.95; x += 0.025) {
        const v = f(x);
        if (v >= 0) {
          const [px, py] = toPx(x, sign * Math.sqrt(v));
          if (py >= 14 && py <= 246) {
            if (!drawing) { ctx.moveTo(px, py); drawing = true; }
            else { ctx.lineTo(px, py); }
          } else { drawing = false; }
        } else {
          drawing = false;
        }
      }
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    // Animated chord-and-tangent points P, Q -> R -> P+Q
    const xP = -0.76 + 0.82 * Math.cos(t * 0.75);
    const yP = Math.sqrt(Math.max(0.01, f(xP)));
    const xQ = 1.84 + 0.24 * Math.sin(t * 0.52);
    const yQ = Math.sqrt(Math.max(0.01, f(xQ)));
    const m = (yQ - yP) / (xQ - xP);
    const xR = m * m - xP - xQ;
    const yR = m * (xR - xP) + yP;

    const [pxP, pyP] = toPx(xP, yP);
    const [pxQ, pyQ] = toPx(xQ, yQ);
    const [pxR, pyR] = toPx(xR, yR);
    const [pxS, pyS] = toPx(xR, -yR);

    // Extended secant line
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
    ctx.lineWidth = 1.5;
    const [lx1, ly1] = toPx(-2.4, m * (-2.4 - xP) + yP);
    const [lx2, ly2] = toPx(2.8, m * (2.8 - xP) + yP);
    ctx.beginPath(); ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2); ctx.stroke();

    // Reflection dashed line R -> P+Q
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
    ctx.beginPath(); ctx.moveTo(pxR, pyR); ctx.lineTo(pxS, pyS); ctx.stroke();
    ctx.setLineDash([]);

    const dot = (px, py, col, r) => {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    };
    dot(pxP, pyP, '#38bdf8', 4.5);
    dot(pxQ, pyQ, '#a78bfa', 4.5);
    dot(pxR, pyR, '#f59e0b', 4);
    dot(pxS, pyS, '#34d399', 5.2);

    // Right top: BSD Euler product rank-slope mini chart
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
    ctx.lineWidth = 1;
    ctx.fillRect(326, 20, 178, 102);
    ctx.strokeRect(326, 20, 178, 102);

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    const prog = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 0.8));
    for (let i = 0; i <= 24; i++) {
      const u = (i / 24) * prog;
      const gx = 338 + u * 154;
      const gy = 110 - u * 72 + Math.sin(i * 1.4 + t * 2) * 3.2;
      if (i === 0) ctx.moveTo(gx, gy); else ctx.lineTo(gx, gy);
    }
    ctx.stroke();

    // Right bottom: Sato-Tate Frobenius histogram + semicircle
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(244, 114, 182, 0.22)';
    ctx.fillRect(326, 134, 178, 106);
    ctx.strokeRect(326, 134, 178, 106);

    const bins = 14;
    for (let i = 0; i < bins; i++) {
      const u = ((i + 0.5) / bins) * 2 - 1;
      const semi = Math.sqrt(Math.max(0, 1 - u * u));
      const jitter = 0.82 + 0.24 * Math.sin(i * 2.1 + t * 1.6);
      const bh = Math.min(78, semi * 68 * jitter);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.fillRect(336 + i * 11.4, 230 - bh, 8.5, bh);
    }
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = (i / 40) * 2 - 1;
      const sx2 = 336 + (i / 40) * 157;
      const sy2 = 230 - Math.sqrt(Math.max(0, 1 - u * u)) * 68;
      if (i === 0) ctx.moveTo(sx2, sy2); else ctx.lineTo(sx2, sy2);
    }
    ctx.stroke();
  }

  let start = null;
  function frame(now) {
    if (start === null) start = now;
    if (running) {
      const t = Math.max(0, (now - start) / 1000);
      drawElliptica(t);
      drawStalac(t);
      drawChroma(t);
      drawLoom(t);
      drawAmp(t);
      drawHub(t);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
