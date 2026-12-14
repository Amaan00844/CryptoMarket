(() => {
  // 1. 3D ANIMATED BACKGROUND CANVAS
  const bg = document.getElementById('trade-bg-canvas');
  const bCtx = bg ? bg.getContext('2d') : null;
  let bw = 0, bh = 0;
  function resizeBg() {
    if (!bg) return;
    bw = bg.width = bg.offsetWidth;
    bh = bg.height = bg.offsetHeight;
  }
  window.addEventListener('resize', resizeBg);
  resizeBg();

  let tTick = 0;
  function drawTradeBg() {
    if (bCtx) {
      tTick += 0.015;
      bCtx.clearRect(0, 0, bw, bh);
      bCtx.strokeStyle = 'rgba(0, 102, 255, 0.16)';
      bCtx.lineWidth = 1;
      for (let r = -4; r <= 4; r++) {
        bCtx.beginPath();
        for (let c = -10; c <= 10; c++) {
          const x = bw / 2 + c * (bw / 14);
          const y = bh / 2 + r * 32 + Math.sin(c * 0.5 + tTick + r * 0.4) * 14;
          if (c === -10) bCtx.moveTo(x, y);
          else bCtx.lineTo(x, y);
        }
        bCtx.stroke();
      }
    }
    requestAnimationFrame(drawTradeBg);
  }
  drawTradeBg();

  // 2. MOBILE DRAWER & SCROLL PROGRESS
  const hamburger = document.getElementById('hamburger');
  const drawer = document.getElementById('mobile-drawer');
  if (hamburger && drawer) {
    hamburger.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(open));
    });
  }

  const prog = document.getElementById('scroll-progress-bar');
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (prog && max > 0) prog.style.width = `${(window.scrollY / max) * 100}%`;
  }, { passive: true });

  // 3. 3D MOUSE-TILT EFFECT ON .tilt-3d CARDS
  document.querySelectorAll('.tilt-3d').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.animation = 'none';
      card.style.transform = `perspective(1000px) rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) scale(1.02)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.animation = '';
    });
  });

  // 4. MULTI-CRYPTO BUY & SELL ENGINE
  const coins = [
    { sym: 'BTC', name: 'BITCOIN', icon: '₿', img: 'icons/btc.png', price: 94412.8, change: 4.86, holding: 1.25 },
    { sym: 'ETH', name: 'ETHEREUM', icon: 'Ξ', img: 'icons/eth.png', price: 3428.5, change: 3.41, holding: 12.0 },
    { sym: 'SOL', name: 'SOLANA', icon: '◎', img: 'icons/sol.png', price: 215.2, change: 7.92, holding: 85.0 },
    { sym: 'AVAX', name: 'AVALANCHE', icon: '▲', img: 'icons/avax.png', price: 47.1, change: -1.18, holding: 240.0 },
    { sym: 'LINK', name: 'CHAINLINK', icon: '⬡', img: 'icons/link.png', price: 24.6, change: 5.14, holding: 400.0 },
  ];

  let usdBalance = 100000.0;
  let activeCoinIdx = 0;
  let activeSide = 'BUY';
  let activeOrderType = 'MARKET';
  let activeTf = '1M';

  const chartSeries = {};
  coins.forEach((c) => {
    chartSeries[c.sym] = Array.from({ length: 42 }, (_, i) => c.price * (0.97 + i * 0.0007 + Math.sin(i * 0.4) * 0.008));
  });

  const executedOrders = [
    { time: '11:02:14', pair: 'BTC/USD', side: 'BUY', amount: '0.5000', price: '$94,120.00', total: '$47,060.00' },
    { time: '10:54:08', pair: 'SOL/USD', side: 'SELL', amount: '15.0000', price: '$214.10', total: '$3,211.50' },
  ];

  const coinCardsGrid = document.getElementById('coin-cards-grid');
  const pairTitleEl = document.getElementById('trade-pair-title');
  const pairPriceEl = document.getElementById('trade-pair-price');
  const orderPriceInput = document.getElementById('order-price');
  const orderAmountInput = document.getElementById('order-amount');
  const orderCoinSymEl = document.getElementById('order-coin-sym');
  const availBalEl = document.getElementById('avail-balance');
  const orderFeeEl = document.getElementById('order-fee');
  const orderTotalEl = document.getElementById('order-total');
  const submitBtn = document.getElementById('submit-order-btn');
  const orderToast = document.getElementById('order-toast');
  const usdBadge = document.getElementById('wallet-usd-badge');
  const holdingsEl = document.getElementById('wallet-holdings');
  const ordersTbody = document.getElementById('orders-tbody');

  function renderCoinCards() {
    if (!coinCardsGrid) return;
    coinCardsGrid.innerHTML = coins.map((c, idx) => {
      const cls = c.change >= 0 ? 'positive' : 'negative';
      const sign = c.change >= 0 ? '+' : '';
      return `
        <button type="button" class="coin-select-card ${idx === activeCoinIdx ? 'active' : ''}" data-idx="${idx}">
          <div class="cs-top mono">
            <img src="${c.img}" alt="${c.name}" class="coin-3d-img" />
            <span class="${cls}">${sign}${c.change.toFixed(2)}%</span>
          </div>
          <div class="cs-sym mono">${c.sym}/USD</div>
          <div class="cs-prc mono">$${c.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        </button>
      `;
    }).join('');

    coinCardsGrid.querySelectorAll('.coin-select-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCoinIdx = Number(btn.dataset.idx);
        syncCoinSelection();
      });
    });
  }

  function renderWallet() {
    if (usdBadge) usdBadge.textContent = `USD BALANCE: $${usdBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (holdingsEl) {
      holdingsEl.innerHTML = coins.map((c) => `<span><strong>${c.sym}:</strong> ${c.holding.toFixed(4)}</span>`).join('');
    }
    if (ordersTbody) {
      ordersTbody.innerHTML = executedOrders.slice(0, 6).map((o) => `
        <tr>
          <td>${o.time}</td>
          <td>${o.pair}</td>
          <td class="${o.side === 'BUY' ? 'positive' : 'negative'}">${o.side}</td>
          <td>${o.amount}</td>
          <td>${o.price}</td>
          <td>${o.total}</td>
        </tr>
      `).join('');
    }
  }

  function updateOrderTicket() {
    const c = coins[activeCoinIdx];
    if (orderCoinSymEl) orderCoinSymEl.textContent = c.sym;
    if (orderPriceInput && activeOrderType === 'MARKET') {
      orderPriceInput.value = c.price.toFixed(2);
    }
    const execPrice = parseFloat(orderPriceInput.value) || c.price;
    const amt = parseFloat(orderAmountInput.value) || 0;
    const gross = execPrice * amt;
    const fee = gross * 0.0005;
    const total = activeSide === 'BUY' ? gross + fee : Math.max(0, gross - fee);

    if (orderFeeEl) orderFeeEl.textContent = `$${fee.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (orderTotalEl) orderTotalEl.textContent = `$${total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (availBalEl) {
      availBalEl.textContent = activeSide === 'BUY'
        ? `Avail: $${usdBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        : `Avail: ${c.holding.toFixed(4)} ${c.sym}`;
    }
    if (submitBtn) {
      submitBtn.textContent = `${activeSide} ${c.sym} NOW →`;
      submitBtn.className = `btn-order ${activeSide === 'BUY' ? 'buy' : 'sell'} mono`;
    }
  }

  const chartCanvas = document.getElementById('trade-chart-canvas');
  const cCtx = chartCanvas ? chartCanvas.getContext('2d') : null;

  function drawTradeChart() {
    if (!cCtx || !chartCanvas) return;
    const c = coins[activeCoinIdx];
    const pts = chartSeries[c.sym];
    const w = chartCanvas.width;
    const h = chartCanvas.height;
    cCtx.clearRect(0, 0, w, h);

    // Grid
    cCtx.strokeStyle = 'rgba(255,255,255,0.06)';
    cCtx.lineWidth = 1;
    for (let g = 1; g < 5; g++) {
      const y = (h / 5) * g;
      cCtx.beginPath(); cCtx.moveTo(0, y); cCtx.lineTo(w, y); cCtx.stroke();
    }

    const min = Math.min(...pts) * 0.996;
    const max = Math.max(...pts) * 1.004;
    const stepX = w / (pts.length - 1);

    const grad = cCtx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, activeSide === 'BUY' ? 'rgba(0, 240, 255, 0.32)' : 'rgba(244, 63, 94, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    cCtx.beginPath();
    pts.forEach((v, i) => {
      const x = i * stepX;
      const y = h - ((v - min) / (max - min)) * (h - 28) - 14;
      if (i === 0) cCtx.moveTo(x, y);
      else cCtx.lineTo(x, y);
    });
    cCtx.strokeStyle = activeSide === 'BUY' ? '#00f0ff' : '#f43f5e';
    cCtx.lineWidth = 2.5;
    cCtx.stroke();

    cCtx.lineTo(w, h);
    cCtx.lineTo(0, h);
    cCtx.closePath();
    cCtx.fillStyle = grad;
    cCtx.fill();
  }

  function syncCoinSelection() {
    const c = coins[activeCoinIdx];
    const cls = c.change >= 0 ? 'positive' : 'negative';
    const sign = c.change >= 0 ? '+' : '';
    if (pairTitleEl) pairTitleEl.innerHTML = `<img src="${c.img}" alt="${c.name}" class="pair-3d-img" /> ${c.sym} / USD • ${c.name}`;
    if (pairPriceEl) pairPriceEl.innerHTML = `$${c.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span class="${cls}">${sign}${c.change.toFixed(2)}%</span>`;
    renderCoinCards();
    updateOrderTicket();
    drawTradeChart();
  }

  document.querySelectorAll('.side-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeSide = tab.dataset.side;
      document.querySelectorAll('.side-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      updateOrderTicket();
      drawTradeChart();
    });
  });

  document.querySelectorAll('.otype-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeOrderType = btn.dataset.otype;
      document.querySelectorAll('.otype-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (orderPriceInput) orderPriceInput.readOnly = activeOrderType === 'MARKET';
      updateOrderTicket();
    });
  });

  document.querySelectorAll('.tf-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTf = btn.dataset.tf;
      document.querySelectorAll('.tf-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const c = coins[activeCoinIdx];
      chartSeries[c.sym] = chartSeries[c.sym].map((v) => v * (1 + (Math.random() - 0.5) * 0.008));
      drawTradeChart();
    });
  });

  document.querySelectorAll('.pct-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const pct = parseFloat(chip.dataset.pct);
      const c = coins[activeCoinIdx];
      const execPrice = parseFloat(orderPriceInput.value) || c.price;
      const amt = activeSide === 'BUY'
        ? (usdBalance * pct) / (execPrice * 1.0005)
        : c.holding * pct;
      orderAmountInput.value = amt.toFixed(4);
      updateOrderTicket();
    });
  });

  if (orderAmountInput) orderAmountInput.addEventListener('input', updateOrderTicket);
  if (orderPriceInput) orderPriceInput.addEventListener('input', updateOrderTicket);

  const tradeForm = document.getElementById('trade-form');
  if (tradeForm) {
    tradeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const c = coins[activeCoinIdx];
      const execPrice = parseFloat(orderPriceInput.value) || c.price;
      const amt = parseFloat(orderAmountInput.value) || 0;
      const totalCost = execPrice * amt * 1.0005;

      if (amt <= 0) return;
      if (activeSide === 'BUY') {
        if (totalCost > usdBalance) {
          orderToast.textContent = 'INSUFFICIENT USD BALANCE FOR THIS ORDER.';
          orderToast.style.color = '#f43f5e';
          return;
        }
        usdBalance -= totalCost;
        c.holding += amt;
      } else {
        if (amt > c.holding) {
          orderToast.textContent = `INSUFFICIENT ${c.sym} HOLDINGS.`;
          orderToast.style.color = '#f43f5e';
          return;
        }
        c.holding -= amt;
        usdBalance += execPrice * amt * 0.9995;
      }

      const now = new Date();
      const timeStr = now.toTimeString().slice(0, 8);
      executedOrders.unshift({
        time: timeStr,
        pair: `${c.sym}/USD`,
        side: activeSide,
        amount: amt.toFixed(4),
        price: `$${execPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        total: `$${(execPrice * amt).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      });

      orderToast.style.color = '#10b981';
      orderToast.textContent = `FILLED // ${activeSide} ${amt.toFixed(4)} ${c.sym} @ $${execPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      renderWallet();
      updateOrderTicket();
    });
  }

  // Live Price Tick
  setInterval(() => {
    coins.forEach((c) => {
      c.price *= 1 + (Math.random() - 0.49) * 0.002;
      c.change += (Math.random() - 0.5) * 0.04;
      chartSeries[c.sym].shift();
      chartSeries[c.sym].push(c.price);
    });
    syncCoinSelection();
  }, 2200);

  renderWallet();
  syncCoinSelection();

  // 5. 3D ANIMATED FEEDBACK FORM & LIVE WALL
  let selectedRating = 5;
  let selectedCategory = '3D Animations';
  const reviews = [
    { name: 'Elena Vance', rating: 5, cat: '3D Animations', msg: 'The 3D octahedron and rotating prism make institutional crypto feel futuristic and crisp.' },
    { name: 'Marcus Chen', rating: 5, cat: 'Buy / Sell Speed', msg: 'Instant BTC/ETH switching and live wallet updates are super smooth.' },
  ];

  const starBtns = document.querySelectorAll('#star-rating .star-btn');
  const ratingLabel = document.getElementById('rating-label');
  starBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.dataset.val);
      starBtns.forEach((b) => b.classList.toggle('active', Number(b.dataset.val) <= selectedRating));
      if (ratingLabel) ratingLabel.textContent = `${selectedRating}.0 / 5.0`;
    });
  });

  document.querySelectorAll('#fb-categories .fb-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#fb-categories .fb-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      selectedCategory = pill.dataset.cat;
    });
  });

  const feedbackWall = document.getElementById('feedback-wall');
  function renderFeedbackWall() {
    if (!feedbackWall) return;
    feedbackWall.innerHTML = reviews.map((r) => `
      <article class="fb-wall-card">
        <div class="fb-wc-top mono">
          <strong>${r.name}</strong>
          <span class="fb-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
        </div>
        <div class="fb-wc-cat mono">${r.cat}</div>
        <p>${r.msg}</p>
      </article>
    `).join('');
  }
  renderFeedbackWall();

  const fbForm = document.getElementById('feedback-form');
  const fbStatus = document.getElementById('fb-status');
  const fbCard = document.getElementById('feedback-card');
  if (fbForm) {
    fbForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('fb-name').value.trim();
      const email = document.getElementById('fb-email').value.trim();
      const msg = document.getElementById('fb-message').value.trim();
      if (!name || !email || !msg) return;

      reviews.unshift({ name, rating: selectedRating, cat: selectedCategory, msg });
      renderFeedbackWall();
      if (fbCard) {
        fbCard.classList.remove('submitted-flip');
        void fbCard.offsetWidth;
        fbCard.classList.add('submitted-flip');
        setTimeout(() => fbCard.classList.remove('submitted-flip'), 900);
      }
      if (fbStatus) fbStatus.textContent = `CONFIRMED // Thank you ${name}! Your ${selectedRating}-star review is live.`;
      fbForm.reset();
    });
  }
})();
