(() => {
  // 1. HERO 3D CRYPTO OCTAHEDRON VIDEO CANVAS (SharpLink-inspired 3D crystal + geometric wave)
  const heroCanvas = document.getElementById('hero-video-canvas');
  const hCtx = heroCanvas ? heroCanvas.getContext('2d') : null;
  let hw = 0, hh = 0;
  const hMouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function resizeHero() {
    if (!heroCanvas) return;
    hw = heroCanvas.width = heroCanvas.offsetWidth;
    hh = heroCanvas.height = heroCanvas.offsetHeight;
  }
  window.addEventListener('resize', resizeHero);
  window.addEventListener('mousemove', (e) => {
    hMouse.tx = (e.clientX / window.innerWidth - 0.5) * 0.6;
    hMouse.ty = (e.clientY / window.innerHeight - 0.5) * 0.4;
  });
  resizeHero();

  // Octahedron vertices & faces
  const octVerts = [
    [0, -1.35, 0], // Top
    [1, 0, 0],     // Right
    [0, 0, 1],     // Front
    [-1, 0, 0],    // Left
    [0, 0, -1],    // Back
    [0, 1.35, 0],  // Bottom
  ];
  const octFaces = [
    [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
    [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4],
  ];

  function project3D([x, y, z], rx, ry, scale, cx, cy) {
    // Rotate Y
    const x1 = x * Math.cos(ry) - z * Math.sin(ry);
    const z1 = x * Math.sin(ry) + z * Math.cos(ry);
    // Rotate X
    const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
    const fov = 4.2 / (4.2 + z2);
    return {
      x: cx + x1 * scale * fov,
      y: cy + y2 * scale * fov,
      z: z2,
    };
  }

  let heroTime = 0;
  function renderHeroVideo() {
    if (!hCtx) return;
    heroTime += 0.012;
    hMouse.x += (hMouse.tx - hMouse.x) * 0.05;
    hMouse.y += (hMouse.ty - hMouse.y) * 0.05;

    hCtx.clearRect(0, 0, hw, hh);
    const cx = hw / 2;
    const cy = hh / 2;

    // Perspective metallic wave grid
    hCtx.strokeStyle = 'rgba(0, 102, 255, 0.16)';
    hCtx.lineWidth = 1;
    for (let row = -6; row <= 6; row++) {
      hCtx.beginPath();
      for (let col = -12; col <= 12; col++) {
        const wx = cx + col * (hw / 18);
        const wave = Math.sin(col * 0.45 + heroTime * 1.4 + row * 0.4) * 18;
        const wy = cy + row * 36 + wave;
        if (col === -12) hCtx.moveTo(wx, wy);
        else hCtx.lineTo(wx, wy);
      }
      hCtx.stroke();
    }

    // Orbital rings around octahedron
    for (let r = 0; r < 2; r++) {
      hCtx.save();
      hCtx.translate(cx, cy);
      hCtx.rotate(heroTime * (r === 0 ? 0.3 : -0.22) + r * 0.8);
      hCtx.strokeStyle = r === 0 ? 'rgba(0, 240, 255, 0.24)' : 'rgba(0, 102, 255, 0.28)';
      hCtx.setLineDash([6, 8]);
      hCtx.beginPath();
      hCtx.ellipse(0, 0, Math.min(hw, hh) * (0.28 + r * 0.08), Math.min(hw, hh) * 0.11, 0, 0, Math.PI * 2);
      hCtx.stroke();
      hCtx.restore();
    }

    // 3D Octahedron
    const scale = Math.min(hw, hh) * 0.21;
    const ry = heroTime * 0.8 + hMouse.x;
    const rx = 0.28 + Math.sin(heroTime * 0.5) * 0.12 + hMouse.y;
    const projected = octVerts.map((v) => project3D(v, rx, ry, scale, cx, cy));

    // Painter's algorithm sort by average z
    const sortedFaces = octFaces
      .map((f, idx) => ({
        f,
        idx,
        avgZ: (projected[f[0]].z + projected[f[1]].z + projected[f[2]].z) / 3,
      }))
      .sort((a, b) => b.avgZ - a.avgZ);

    sortedFaces.forEach(({ f, idx, avgZ }) => {
      const p0 = projected[f[0]];
      const p1 = projected[f[1]];
      const p2 = projected[f[2]];
      hCtx.beginPath();
      hCtx.moveTo(p0.x, p0.y);
      hCtx.lineTo(p1.x, p1.y);
      hCtx.lineTo(p2.x, p2.y);
      hCtx.closePath();

      const shade = Math.max(0.08, Math.min(0.45, 0.28 - avgZ * 0.18));
      hCtx.fillStyle = idx < 4
        ? `rgba(0, 160, 255, ${shade * 0.55})`
        : `rgba(10, 45, 110, ${shade * 0.7})`;
      hCtx.fill();
      hCtx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
      hCtx.lineWidth = 1.2;
      hCtx.stroke();
    });

    requestAnimationFrame(renderHeroVideo);
  }
  renderHeroVideo();

  // Live Telemetry Block & Hero Ticker
  let blockNum = 21492804;
  const teleBlock = document.getElementById('tele-block');
  const tickerPairs = [
    { sym: 'BTC/USD', img: 'icons/btc.png', price: 94412.8, chg: 4.86 },
    { sym: 'ETH/USD', img: 'icons/eth.png', price: 3428.5, chg: 3.41 },
    { sym: 'SOL/USD', img: 'icons/sol.png', price: 215.2, chg: 7.92 },
    { sym: 'AVAX/USD', img: 'icons/avax.png', price: 47.1, chg: -1.18 },
  ];
  const heroTicker = document.getElementById('hero-live-ticker');

  function updateHeroTelemetry() {
    blockNum += 1;
    if (teleBlock) teleBlock.textContent = `BLOCK #${blockNum.toLocaleString('en-US')}`;
    tickerPairs.forEach((t) => {
      t.price *= 1 + (Math.random() - 0.49) * 0.002;
      t.chg += (Math.random() - 0.5) * 0.05;
    });
    if (heroTicker) {
      heroTicker.innerHTML = tickerPairs.map((t) => {
        const cls = t.chg >= 0 ? 'positive' : 'negative';
        const sign = t.chg >= 0 ? '+' : '';
        return `<div class="tick-pair"><img src="${t.img}" alt="${t.sym}" class="tick-coin-img" /><strong>${t.sym}</strong><span>$${t.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span><span class="${cls}">${sign}${t.chg.toFixed(2)}%</span></div>`;
      }).join('');
    }
  }
  updateHeroTelemetry();
  setInterval(updateHeroTelemetry, 2000);

  // 2. MOBILE DRAWER
  const hamburger = document.getElementById('hamburger');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (hamburger && mobileDrawer) {
    hamburger.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. FRAMER AI WORKSPACE CHART & PROMPT SIMULATION
  const wsCanvas = document.getElementById('workspace-chart-canvas');
  const wsCtx = wsCanvas ? wsCanvas.getContext('2d') : null;
  const strategyPresets = {
    grid: {
      pair: 'BTC / USD PERP',
      price: '$94,412.80',
      delta: '+4.86%',
      msg: 'Deployed 12 liquidity bands ($92.5k–$96.2k). Projected APY: <strong>24.8%</strong>.',
      user: 'Run BTC/USD dynamic grid with 0.02ms execution & auto-hedge.',
      points: Array.from({ length: 40 }, (_, i) => 91800 + Math.sin(i * 0.35) * 900 + i * 65),
    },
    hedge: {
      pair: 'ETH / USD PERP',
      price: '$3,428.50',
      delta: '+3.41%',
      msg: 'Delta-neutral perp short hedged against staked ETH collateral. Net funding: <strong>+16.4% APR</strong>.',
      user: 'Hedge 100 ETH spot exposure with zero-slippage perp short.',
      points: Array.from({ length: 40 }, (_, i) => 3280 + Math.cos(i * 0.3) * 45 + i * 3.8),
    },
    momentum: {
      pair: 'SOL / USD PERP',
      price: '$215.20',
      delta: '+7.92%',
      msg: 'Momentum breakout confirmed above $208 resistance. Trailing stop armed at <strong>$204.50</strong>.',
      user: 'Scan SOL/USD orderbook imbalance and enter breakout.',
      points: Array.from({ length: 40 }, (_, i) => 196 + Math.sin(i * 0.25) * 4 + i * 0.48),
    },
  };
  let activeStrategy = 'grid';

  function drawWorkspaceChart() {
    if (!wsCtx || !wsCanvas) return;
    const pts = strategyPresets[activeStrategy].points;
    const w = wsCanvas.width;
    const h = wsCanvas.height;
    wsCtx.clearRect(0, 0, w, h);

    const min = Math.min(...pts) * 0.996;
    const max = Math.max(...pts) * 1.004;
    const stepX = w / (pts.length - 1);

    // Subtle grid lines
    wsCtx.strokeStyle = 'rgba(255,255,255,0.05)';
    wsCtx.lineWidth = 1;
    for (let g = 1; g < 5; g++) {
      const gy = (h / 5) * g;
      wsCtx.beginPath();
      wsCtx.moveTo(0, gy);
      wsCtx.lineTo(w, gy);
      wsCtx.stroke();
    }

    const grad = wsCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0, 102, 255, 0.36)');
    grad.addColorStop(1, 'rgba(0, 102, 255, 0)');

    wsCtx.beginPath();
    pts.forEach((v, i) => {
      const x = i * stepX;
      const y = h - ((v - min) / (max - min)) * (h - 24) - 12;
      if (i === 0) wsCtx.moveTo(x, y);
      else wsCtx.lineTo(x, y);
    });
    wsCtx.strokeStyle = '#00f0ff';
    wsCtx.lineWidth = 2.4;
    wsCtx.stroke();

    wsCtx.lineTo(w, h);
    wsCtx.lineTo(0, h);
    wsCtx.closePath();
    wsCtx.fillStyle = grad;
    wsCtx.fill();
  }

  function selectStrategy(key) {
    const data = strategyPresets[key];
    if (!data) return;
    activeStrategy = key;
    document.querySelectorAll('.fc-node').forEach((n) => n.classList.toggle('active', n.dataset.prompt === key));
    const pairEl = document.getElementById('fc-pair-label');
    const priceEl = document.getElementById('fc-price-label');
    const chatLog = document.getElementById('ai-chat-log');
    if (pairEl) pairEl.textContent = data.pair;
    if (priceEl) priceEl.innerHTML = `${data.price} <span class="positive">${data.delta}</span>`;
    if (chatLog) {
      chatLog.innerHTML = `
        <div class="ai-msg user">${data.user}</div>
        <div class="ai-msg bot"><span class="mono tag-exec">EXECUTED</span>${data.msg}</div>
      `;
    }
    drawWorkspaceChart();
  }

  document.querySelectorAll('.fc-node, .prompt-chip').forEach((btn) => {
    btn.addEventListener('click', () => selectStrategy(btn.dataset.prompt));
  });
  drawWorkspaceChart();

  // 4. SHARPLINK SCROLL TEXT-REVEAL
  const revealHeading = document.getElementById('text-reveal-1');
  if (revealHeading) {
    const words = revealHeading.textContent.trim().split(/\s+/);
    revealHeading.innerHTML = words.map((w) => `<span class="word">${w}</span>`).join(' ');
    const wordEls = revealHeading.querySelectorAll('.word');

    function updateWordReveal() {
      const rect = revealHeading.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.55)));
      const litCount = Math.floor(progress * wordEls.length);
      wordEls.forEach((el, idx) => el.classList.toggle('lit', idx <= litCount));
    }
    window.addEventListener('scroll', updateWordReveal, { passive: true });
    updateWordReveal();
  }

  // 5. LIQUIDITY TELEMETRY CHART
  const liqCanvas = document.getElementById('liquidity-chart-canvas');
  const liqCtx = liqCanvas ? liqCanvas.getContext('2d') : null;
  if (liqCtx && liqCanvas) {
    const liqPts = [2.1, 2.4, 2.35, 2.8, 3.15, 3.05, 3.55, 3.9, 4.25, 4.5, 4.82];
    const w = liqCanvas.width;
    const h = liqCanvas.height;
    const stepX = w / (liqPts.length - 1);
    const min = 1.8;
    const max = 5.1;

    const grad = liqCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(0, 240, 255, 0.35)');
    grad.addColorStop(1, 'rgba(0, 240, 255, 0)');

    liqCtx.beginPath();
    liqPts.forEach((v, i) => {
      const x = i * stepX;
      const y = h - ((v - min) / (max - min)) * (h - 24) - 12;
      if (i === 0) liqCtx.moveTo(x, y);
      else liqCtx.lineTo(x, y);
    });
    liqCtx.strokeStyle = '#00f0ff';
    liqCtx.lineWidth = 2.8;
    liqCtx.stroke();

    liqCtx.lineTo(w, h);
    liqCtx.lineTo(0, h);
    liqCtx.closePath();
    liqCtx.fillStyle = grad;
    liqCtx.fill();
  }

  // 6. CRYPTO MOTION-VIDEO REEL (Real MP4 Reels + 60fps 3D Canvas Scenes)
  const vidCanvas = document.getElementById('crypto-video-canvas');
  const mp4Player = document.getElementById('crypto-mp4-player');
  const vCtx = vidCanvas ? vidCanvas.getContext('2d') : null;
  const vpProgress = document.getElementById('vp-progress');
  const vpBadge = document.getElementById('vp-scene-badge');
  const vpPlayBtn = document.getElementById('vp-play-btn');

  let activeMode = mp4Player ? 'video' : 'canvas';
  let currentScene = 0;
  let videoPlaying = true;
  let videoTick = 0;

  function switchReel(btn) {
    const mode = btn.dataset.mode || 'canvas';
    const label = btn.dataset.label || 'CRYPTO MOTION REEL';
    activeMode = mode;
    if (vpBadge) vpBadge.textContent = label;
    document.querySelectorAll('.vp-scene-btn').forEach((b) => b.classList.toggle('active', b === btn));

    if (mode === 'video' && mp4Player && vidCanvas) {
      vidCanvas.style.display = 'none';
      mp4Player.style.display = 'block';
      if (btn.dataset.src && mp4Player.getAttribute('src') !== btn.dataset.src) {
        mp4Player.src = btn.dataset.src;
      }
      if (videoPlaying) mp4Player.play().catch(() => {});
    } else if (vidCanvas && mp4Player) {
      mp4Player.pause();
      mp4Player.style.display = 'none';
      vidCanvas.style.display = 'block';
      currentScene = Number(btn.dataset.scene || 0);
      videoTick = 0;
    }
  }

  document.querySelectorAll('.vp-scene-btn').forEach((el) => {
    el.addEventListener('click', () => switchReel(el));
  });

  document.querySelectorAll('.stack-row').forEach((row) => {
    row.addEventListener('click', () => {
      const idx = Number(row.dataset.scene || 0);
      const targetBtn = document.querySelectorAll('.vp-scene-btn')[idx % 4];
      if (targetBtn) switchReel(targetBtn);
    });
  });

  if (vpPlayBtn) {
    vpPlayBtn.addEventListener('click', () => {
      videoPlaying = !videoPlaying;
      vpPlayBtn.textContent = videoPlaying ? 'PAUSE ❚❚' : 'PLAY ▶';
      if (activeMode === 'video' && mp4Player) {
        if (videoPlaying) mp4Player.play().catch(() => {});
        else mp4Player.pause();
      }
    });
  }

  if (mp4Player && vpProgress) {
    mp4Player.addEventListener('timeupdate', () => {
      if (activeMode === 'video' && mp4Player.duration) {
        vpProgress.style.width = `${(mp4Player.currentTime / mp4Player.duration) * 100}%`;
      }
    });
  }

  function renderCryptoVideo() {
    if (activeMode === 'canvas' && vCtx && vidCanvas) {
      if (videoPlaying) videoTick += 1;
      const w = vidCanvas.width;
      const h = vidCanvas.height;
      const t = videoTick * 0.025;

      if (vpProgress) {
        const pct = ((videoTick % 360) / 360) * 100;
        vpProgress.style.width = `${pct}%`;
      }

      vCtx.fillStyle = '#060a14';
      vCtx.fillRect(0, 0, w, h);

      // Subtle cyber grid
      vCtx.strokeStyle = 'rgba(0, 102, 255, 0.1)';
      vCtx.lineWidth = 1;
      for (let x = 0; x < w; x += 35) {
        vCtx.beginPath(); vCtx.moveTo(x, 0); vCtx.lineTo(x, h); vCtx.stroke();
      }
      for (let y = 0; y < h; y += 35) {
        vCtx.beginPath(); vCtx.moveTo(0, y); vCtx.lineTo(w, y); vCtx.stroke();
      }

      const cx = w / 2;
      const cy = h / 2;

      if (currentScene === 0) {
        // Scene 0: ZK-Rollup 3D Core Rings + Proof Beams
        for (let i = 0; i < 4; i++) {
          vCtx.save();
          vCtx.translate(cx, cy);
          vCtx.rotate(t * (i % 2 === 0 ? 1 : -1) * 0.6 + i * 0.4);
          vCtx.strokeStyle = i === 0 ? '#00f0ff' : 'rgba(0, 102, 255, 0.65)';
          vCtx.lineWidth = 2;
          vCtx.strokeRect(-75 - i * 22, -75 - i * 22, (75 + i * 22) * 2, (75 + i * 22) * 2);
          vCtx.restore();
        }
        vCtx.beginPath();
        vCtx.arc(cx, cy, 32 + Math.sin(t * 2) * 6, 0, Math.PI * 2);
        vCtx.fillStyle = 'rgba(0, 240, 255, 0.25)';
        vCtx.fill();
        vCtx.strokeStyle = '#00f0ff';
        vCtx.stroke();
      } else if (currentScene === 1) {
        // Scene 1: Cross-Chain Liquidity Mesh
        const nodes = Array.from({ length: 7 }, (_, i) => {
          const ang = (i / 7) * Math.PI * 2 + t * 0.45;
          const rad = 115 + Math.sin(t + i) * 18;
          return { x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad };
        });
        nodes.forEach((n, i) => {
          nodes.forEach((m, j) => {
            if (j > i) {
              vCtx.strokeStyle = 'rgba(0, 102, 255, 0.35)';
              vCtx.beginPath(); vCtx.moveTo(n.x, n.y); vCtx.lineTo(m.x, m.y); vCtx.stroke();
            }
          });
        });
        nodes.forEach((n, i) => {
          vCtx.beginPath();
          vCtx.arc(n.x, n.y, 8, 0, Math.PI * 2);
          vCtx.fillStyle = i % 2 === 0 ? '#00f0ff' : '#0066ff';
          vCtx.fill();
        });
      } else {
        // Scene 2: Quantum Orderbook Depth Bars
        const bars = 20;
        const bw = (w - 80) / bars;
        for (let i = 0; i < bars; i++) {
          const isBid = i < bars / 2;
          const mag = (Math.sin(t * 1.8 + i * 0.55) * 0.4 + 0.6) * 160;
          const bx = 40 + i * bw;
          const by = h - 40 - mag;
          vCtx.fillStyle = isBid ? 'rgba(16, 185, 129, 0.72)' : 'rgba(244, 63, 94, 0.72)';
          vCtx.fillRect(bx + 2, by, bw - 4, mag);
        }
      }
    }
    requestAnimationFrame(renderCryptoVideo);
  }
  renderCryptoVideo();

  // 7. INTERACTIVE PORTFOLIO & YIELD BUILDER
  let bApy = 14.2;
  let bDays = 90;
  let bMult = 1.25;
  const bAmount = document.getElementById('b-amount');
  const bAmountVal = document.getElementById('b-amount-val');
  const bProfit = document.getElementById('b-profit');
  const bDaysTxt = document.getElementById('b-days-txt');
  const bEffApy = document.getElementById('b-eff-apy');
  const bTotal = document.getElementById('b-total');

  function updateBuilder() {
    if (!bAmount) return;
    const cap = Number(bAmount.value);
    const eff = bApy * bMult;
    const profit = cap * (eff / 100) * (bDays / 365);
    const total = cap + profit;
    bAmountVal.textContent = `$${cap.toLocaleString('en-US')}`;
    bProfit.textContent = `+$${profit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    bDaysTxt.textContent = `${bDays} days`;
    bEffApy.textContent = `${eff.toFixed(2)}%`;
    bTotal.textContent = `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  document.querySelectorAll('#b-assets .b-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#b-assets .b-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      bApy = parseFloat(btn.dataset.apy);
      updateBuilder();
    });
  });

  document.querySelectorAll('#b-horizons .b-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#b-horizons .b-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      bDays = parseInt(btn.dataset.days, 10);
      bMult = parseFloat(btn.dataset.mult);
      updateBuilder();
    });
  });

  if (bAmount) {
    bAmount.addEventListener('input', updateBuilder);
    updateBuilder();
  }

  // 8. SCROLL REVEAL, FAQ & ACCESS FORM
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const delay = Number(entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add('visible'), delay);
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => revealObs.observe(el));

  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const open = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  const accessForm = document.getElementById('access-form');
  const accessFeedback = document.getElementById('access-feedback');
  const accessBox = document.querySelector('.access-box');
  if (accessForm && accessFeedback) {
    accessForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('access-email').value.trim();
      if (!email) return;
      if (accessBox) {
        accessBox.classList.remove('submitted-flip');
        void accessBox.offsetWidth;
        accessBox.classList.add('submitted-flip');
        setTimeout(() => accessBox.classList.remove('submitted-flip'), 950);
      }
      accessFeedback.textContent = `CONFIRMED // VIP API onboarding queued for ${email}.`;
      accessForm.reset();
    });
  }

  // 9. FRAMER MOTION SCROLL-LINKED TRANSFORMS & PROGRESS BAR
  const progressBar = document.getElementById('scroll-progress-bar');
  const framerShell = document.querySelector('.framer-canvas-shell');

  function updateScrollPhysics() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && maxScroll > 0) {
      progressBar.style.width = `${(scrollTop / maxScroll) * 100}%`;
    }
    if (framerShell) {
      const rect = framerShell.getBoundingClientRect();
      const vh = window.innerHeight;
      const ratio = Math.max(0, Math.min(1, (vh - rect.top) / (vh * 0.75)));
      const scale = 0.94 + ratio * 0.06;
      const rotX = (1 - ratio) * 7;
      framerShell.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    }
  }
  window.addEventListener('scroll', updateScrollPhysics, { passive: true });
  updateScrollPhysics();

  // 10. DRAGGABLE COMPARISON SLIDER (Framer AI ImageSlider style)
  const compareSlider = document.getElementById('compare-slider');
  const compareBefore = document.getElementById('compare-before');
  const compareHandle = document.getElementById('compare-handle');
  if (compareSlider && compareBefore && compareHandle) {
    let dragging = false;
    function setSliderPos(clientX) {
      const rect = compareSlider.getBoundingClientRect();
      const pct = Math.max(8, Math.min(92, ((clientX - rect.left) / rect.width) * 100));
      compareBefore.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
      compareHandle.style.left = `${pct}%`;
      compareHandle.setAttribute('aria-valuenow', String(Math.round(pct)));
    }
    compareSlider.addEventListener('pointerdown', (e) => {
      dragging = true;
      compareSlider.setPointerCapture(e.pointerId);
      setSliderPos(e.clientX);
    });
    compareSlider.addEventListener('pointermove', (e) => {
      if (dragging) setSliderPos(e.clientX);
    });
    compareSlider.addEventListener('pointerup', () => { dragging = false; });
    compareHandle.addEventListener('keydown', (e) => {
      const curr = Number(compareHandle.getAttribute('aria-valuenow') || 50);
      if (e.key === 'ArrowLeft') setSliderPos(compareSlider.getBoundingClientRect().left + ((curr - 5) / 100) * compareSlider.offsetWidth);
      if (e.key === 'ArrowRight') setSliderPos(compareSlider.getBoundingClientRect().left + ((curr + 5) / 100) * compareSlider.offsetWidth);
    });
  }

  // 11. ANIMATED STATS COUNTERS
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const isDec = String(target).includes('.');
      const start = performance.now();
      function step(now) {
        const p = Math.min((now - start) / 1100, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const val = target * eased;
        el.textContent = `${prefix}${isDec ? val.toFixed(2) : Math.round(val)}${suffix}`;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
      countObs.unobserve(el);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.sc-val[data-count]').forEach((el) => countObs.observe(el));

  // 12. SPOTLIGHT BENTO CARDS
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // 13. LIVE PULSING MINI ORDERBOOK
  const miniOb = document.getElementById('mini-orderbook');
  function renderOrderbook() {
    if (!miniOb) return;
    const asks = [
      { p: (94422 + Math.random() * 6).toFixed(1), s: (1.2 + Math.random() * 3).toFixed(2) },
      { p: (94418 + Math.random() * 4).toFixed(1), s: (0.8 + Math.random() * 2.5).toFixed(2) },
    ];
    const bids = [
      { p: (94412 - Math.random() * 4).toFixed(1), s: (1.5 + Math.random() * 3.5).toFixed(2) },
      { p: (94408 - Math.random() * 6).toFixed(1), s: (2.1 + Math.random() * 4).toFixed(2) },
    ];
    miniOb.innerHTML = [
      ...asks.map((a) => `<div class="ob-row"><div class="ob-fill ask" style="width:${Math.min(95, Number(a.s) * 20)}%"></div><span class="negative">$${a.p}</span><span>${a.s} BTC</span></div>`),
      ...bids.map((b) => `<div class="ob-row"><div class="ob-fill bid" style="width:${Math.min(95, Number(b.s) * 20)}%"></div><span class="positive">$${b.p}</span><span>${b.s} BTC</span></div>`),
    ].join('');
  }
  renderOrderbook();
  setInterval(renderOrderbook, 950);
})();
