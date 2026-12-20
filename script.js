/* =========================================================================
   DISTRIBUCIÓN NORMAL Y PROBABILIDAD CONDICIONADA · ORIOL (IB NS · Pregunta 5)
   P(X > 171) = 0,4  y  P(X > 175 | X > 171) = 0,35
   Solución exacta: μ ≈ 169,77458 cm, σ ≈ 4,83692 cm
   ========================================================================= */

// Funciones Normal Estándar exactas (CDF via erf y cuantiles via Acklam)
function erf(x) {
  const sign = x >= 0 ? 1 : -1;
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
  const ax = Math.abs(x);
  const t = 1 / (1 + p * ax);
  const y = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-ax * ax);
  return sign * y;
}

function normalCDF(x, mu = 0, sigma = 1) {
  return 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
}

function normalPDF(x, mu = 0, sigma = 1) {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

function normalInv(p) {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  if (p === 0.5) return 0;
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 3.224671290700398e-1, 2.445134137142996, 3.754408661907416];
  const plow = 0.02425, phigh = 1 - plow;
  let q, r;
  if (p < plow) {
    q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
  }
  if (p <= phigh) {
    q = p - 0.5; r = q * q;
    return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q / (((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
  }
  q = Math.sqrt(-2 * Math.log(1 - p));
  return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5]) / ((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);
}

// Solución exacta del problema
const Z1 = normalInv(0.60); // 0.2533471031
const Z2 = normalInv(0.86); // 1.0803193408
const TRUE_SIGMA = 4 / (Z2 - Z1);          // 4.836922...
const TRUE_MU = 171 - Z1 * TRUE_SIGMA;     // 169.77458...

// Histograma en [152, 188] con 36 bins de 1 cm
const HIST_MIN = 152;
const HIST_MAX = 188;
const HIST_BINS = 36;

const state = {
  total: 0,
  gt171: 0,
  gt175: 0,
  sumX: 0,
  sumX2: 0,
  lastX: null,
  bins: new Array(HIST_BINS).fill(0),
  revealed: false,
  isRunning: false,

  // Explorador
  expMu: 170.0,
  expSigma: 6.0
};

function fmt(num, dec = 2) {
  return Number(num).toFixed(dec).replace('.', ',');
}

function renderAllMath() {
  if (window.renderMathInElement) {
    window.renderMathInElement(document.body, {
      delimiters: [
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true }
      ],
      throwOnError: false
    });
  }
}

function sampleNormal(mu, sigma) {
  let u1 = Math.random();
  const u2 = Math.random();
  if (u1 < 1e-12) u1 = 1e-12;
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  return mu + sigma * z;
}

function flashCard(id, cls, delay) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), Math.max(delay * 0.7, 100));
}

function measureOne(animate = true, delay = 400) {
  const x = sampleNormal(TRUE_MU, TRUE_SIGMA);
  state.total++;
  state.sumX += x;
  state.sumX2 += x * x;
  state.lastX = x;

  const idx = Math.floor(x - HIST_MIN);
  if (idx >= 0 && idx < HIST_BINS) state.bins[idx]++;

  if (x > 171) {
    state.gt171++;
    if (animate) flashCard('card-gt171', 'flash-amber', delay);
  }
  if (x > 175) {
    state.gt175++;
    if (animate) {
      flashCard('card-cond', 'flash-purple', delay);
      flashCard('card-gt175', 'flash-green', delay);
    }
  }
}

function setMetric(pctId, barId, num, den) {
  const pct = den > 0 ? (num / den) * 100 : 0;
  document.getElementById(pctId).textContent = `${fmt(pct, 2)} %`;
  document.getElementById(barId).style.width = `${Math.min(100, pct)}%`;
}

function updateSimUI() {
  document.getElementById('total-count').textContent = state.total;
  document.querySelectorAll('.total-ref').forEach(el => { el.textContent = state.total; });

  document.getElementById('count-gt171').textContent = state.gt171;
  document.getElementById('num-cond').textContent = state.gt175;
  document.getElementById('den-cond').textContent = state.gt171;
  document.getElementById('count-gt175').textContent = state.gt175;

  setMetric('pct-gt171', 'bar-gt171', state.gt171, state.total);
  setMetric('pct-cond', 'bar-cond', state.gt175, state.gt171);
  setMetric('pct-gt175', 'bar-gt175', state.gt175, state.total);

  if (state.total > 0) {
    const mean = state.sumX / state.total;
    const variance = state.total > 1 ? Math.max(0, (state.sumX2 - state.total * mean * mean) / (state.total - 1)) : 0;
    document.getElementById('est-mu').textContent = `${fmt(mean, 2)} cm`;
    document.getElementById('est-sigma').textContent = state.total > 1 ? `${fmt(Math.sqrt(variance), 2)} cm` : '— cm';
  } else {
    document.getElementById('est-mu').textContent = '— cm';
    document.getElementById('est-sigma').textContent = '— cm';
  }

  const lastPill = document.getElementById('last-measure-pill');
  if (state.lastX === null) {
    lastPill.textContent = 'Esperando la primera medición...';
    lastPill.style.background = '';
    lastPill.style.color = '';
  } else {
    const tag = state.lastX > 175
      ? '🟢 > 175 cm (y > 171)'
      : state.lastX > 171
        ? '🟠 Entre 171 y 175 cm'
        : '⚪ ≤ 171 cm';
    lastPill.textContent = `Última estatura: ${fmt(state.lastX, 1)} cm · ${tag}`;
  }

  const secretBox = document.getElementById('secret-box');
  const realParams = document.getElementById('real-params');
  const btnReveal = document.getElementById('btn-reveal');
  if (state.revealed) {
    secretBox.classList.add('unlocked');
    realParams.textContent = `μ = ${fmt(TRUE_MU, 2)} · σ = ${fmt(TRUE_SIGMA, 2)}`;
    btnReveal.textContent = '🔒 Ocultar μ y σ reales';
  } else {
    secretBox.classList.remove('unlocked');
    realParams.textContent = '🔒 Ocultos';
    btnReveal.textContent = '🔓 Revelar μ y σ reales';
  }

  renderNormalSVG('svg-normal-sim', TRUE_MU, TRUE_SIGMA, true);
}

/* =========================================================
   SVG DE DISTRIBUCIÓN NORMAL (SIMULADOR Y EXPLORADOR)
   ========================================================= */

function renderNormalSVG(svgId, mu, sigma, isSim) {
  const svg = document.getElementById(svgId);
  if (!svg) return;
  const W = 880, H = isSim ? 285 : 275;
  const padL = 50, padR = 45, topY = 36, baseY = H - 46;
  const plotW = W - padL - padR, plotH = baseY - topY;

  const minX = HIST_MIN, maxX = HIST_MAX;
  const xScale = (x) => padL + ((x - minX) / (maxX - minX)) * plotW;
  const peak = normalPDF(mu, mu, sigma);
  const yMax = Math.max(peak * 1.15, 0.08);
  const yScale = (density) => baseY - Math.min(1, density / yMax) * plotH;

  function areaPath(a, b, steps = 70) {
    let d = `M ${xScale(a).toFixed(1)} ${baseY}`;
    for (let i = 0; i <= steps; i++) {
      const x = a + ((b - a) * i) / steps;
      d += ` L ${xScale(x).toFixed(1)} ${yScale(normalPDF(x, mu, sigma)).toFixed(1)}`;
    }
    return d + ` L ${xScale(b).toFixed(1)} ${baseY} Z`;
  }

  let curveD = '';
  for (let i = 0; i <= 160; i++) {
    const x = minX + ((maxX - minX) * i) / 160;
    curveD += (i === 0 ? 'M ' : ' L ') + `${xScale(x).toFixed(1)} ${yScale(normalPDF(x, mu, sigma)).toFixed(1)}`;
  }

  // Histograma experimental (solo en modo simulador)
  let histHTML = '';
  if (isSim && state.total > 0) {
    const bw = plotW / HIST_BINS - 1.5;
    histHTML = state.bins.map((cnt, i) => {
      if (cnt === 0) return '';
      const density = cnt / state.total; // bin width = 1 cm
      const x = xScale(minX + i) + 0.75;
      const y = yScale(density);
      const h = Math.max(0, baseY - y);
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="rgba(24, 95, 165, 0.30)" stroke="#185FA5" stroke-width="0.8"/>`;
    }).join('');
  }

  // Pin de última medición
  let pinHTML = '';
  if (isSim && state.lastX !== null) {
    const cx = xScale(Math.max(minX + 0.5, Math.min(maxX - 0.5, state.lastX)));
    const col = state.lastX > 175 ? '#2E7D32' : state.lastX > 171 ? '#D97706' : '#475569';
    pinHTML = `
      <line x1="${cx}" y1="54" x2="${cx}" y2="${baseY}" stroke="${col}" stroke-width="2.4"/>
      <circle cx="${cx}" cy="${baseY}" r="5.5" fill="${col}" stroke="#FFF" stroke-width="2"/>
      <rect x="${cx - 42}" y="30" width="84" height="22" rx="11" fill="${col}"/>
      <text x="${cx}" y="45" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">${fmt(state.lastX, 1)} cm</text>`;
  }

  // Línea de μ (oculta en simulador hasta revelar; siempre visible en explorador)
  let muLineHTML = '';
  if (!isSim || state.revealed) {
    const xMu = xScale(mu);
    muLineHTML = `
      <line x1="${xMu}" y1="26" x2="${xMu}" y2="${baseY}" stroke="#6D28D9" stroke-width="2.2" stroke-dasharray="5,4"/>
      <rect x="${xMu - 50}" y="4" width="100" height="21" rx="10" fill="#6D28D9"/>
      <text x="${xMu}" y="18" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">μ = ${fmt(mu, 2)}</text>`;
  }

  const x171 = xScale(171);
  const x175 = xScale(175);

  let ticksHTML = '';
  for (let v = 155; v <= 185; v += 5) {
    const tx = xScale(v);
    ticksHTML += `
      <line x1="${tx}" y1="${baseY}" x2="${tx}" y2="${baseY + 5}" stroke="#64748B" stroke-width="1.4"/>
      <text x="${tx}" y="${baseY + 20}" text-anchor="middle" font-size="12" fill="#475569">${v}</text>`;
  }

  svg.innerHTML = `
    <rect x="0" y="0" width="${W}" height="${H}" fill="#FCFBF9"/>

    <path d="${areaPath(minX, 171, 60)}" fill="rgba(148, 163, 184, 0.22)"/>
    <path d="${areaPath(171, 175, 30)}" fill="rgba(217, 119, 6, 0.30)"/>
    <path d="${areaPath(175, maxX, 50)}" fill="rgba(46, 125, 50, 0.34)"/>

    ${histHTML}
    <path d="${curveD}" fill="none" stroke="#1E293B" stroke-width="2.6"/>

    <!-- Líneas de corte 171 y 175 -->
    <line x1="${x171}" y1="${yScale(normalPDF(171, mu, sigma))}" x2="${x171}" y2="${baseY}" stroke="#B45309" stroke-width="2.4" stroke-dasharray="4,3"/>
    <line x1="${x175}" y1="${yScale(normalPDF(175, mu, sigma))}" x2="${x175}" y2="${baseY}" stroke="#2E7D32" stroke-width="2.4" stroke-dasharray="4,3"/>

    ${muLineHTML}
    ${pinHTML}

    <line x1="${padL}" y1="${baseY}" x2="${W - padR}" y2="${baseY}" stroke="#475569" stroke-width="1.8"/>
    ${ticksHTML}

    <rect x="${x171 - 24}" y="${baseY + 23}" width="48" height="20" rx="5" fill="#B45309"/>
    <text x="${x171}" y="${baseY + 37}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">171</text>

    <rect x="${x175 - 24}" y="${baseY + 23}" width="48" height="20" rx="5" fill="#2E7D32"/>
    <text x="${x175}" y="${baseY + 37}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FFFFFF">175</text>
  `;
}

/* =========================================================
   VISTA 2: EXPLORADOR INTERACTIVO DE μ Y σ
   ========================================================= */

function updateExploreUI() {
  const mu = state.expMu;
  const sigma = state.expSigma;
  document.getElementById('val-mu').textContent = `${fmt(mu, 2)} cm`;
  document.getElementById('val-sigma').textContent = `${fmt(sigma, 2)} cm`;

  const p171 = 1 - normalCDF(171, mu, sigma);
  const p175 = 1 - normalCDF(175, mu, sigma);
  const pCond = p171 > 1e-9 ? p175 / p171 : 0;

  document.getElementById('exp-p171').textContent = `${fmt(p171, 4)} (${fmt(p171 * 100, 1)} %)`;
  document.getElementById('exp-pcond').textContent = `${fmt(pCond, 4)} (${fmt(pCond * 100, 1)} %)`;
  document.getElementById('exp-p175').textContent = `${fmt(p175, 4)} (${fmt(p175 * 100, 1)} %)`;

  document.getElementById('tcard-171').classList.toggle('matched', Math.abs(p171 - 0.40) < 0.005);
  document.getElementById('tcard-cond').classList.toggle('matched', Math.abs(pCond - 0.35) < 0.005);
  document.getElementById('tcard-175').classList.toggle('matched', Math.abs(p175 - 0.14) < 0.005);

  renderNormalSVG('svg-explore', mu, sigma, false);
}

/* =========================================================
   EVENTOS
   ========================================================= */

function initEvents() {
  document.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      document.querySelectorAll('.toggle-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${tab}`));
    });
  });

  const btnRun = document.getElementById('btn-run');
  btnRun.addEventListener('click', () => {
    if (state.isRunning) return;
    const amount = parseInt(document.getElementById('amount').value, 10);
    state.isRunning = true;
    btnRun.disabled = true;
    btnRun.textContent = '⚙️ Midiendo...';

    let speed = 500, batch = 1;
    if (amount === 1) { speed = 450; batch = 1; }
    else if (amount === 10) { speed = 260; batch = 1; }
    else if (amount === 50) { speed = 90; batch = 1; }
    else if (amount === 200) { speed = 45; batch = 2; }
    else { speed = 25; batch = 25; }

    let done = 0;
    const timer = setInterval(() => {
      const step = Math.min(batch, amount - done);
      for (let i = 0; i < step; i++) {
        measureOne(i === step - 1, speed);
      }
      updateSimUI();
      done += step;
      if (done >= amount) {
        clearInterval(timer);
        state.isRunning = false;
        btnRun.disabled = false;
        btnRun.textContent = '▶ Medir Adultos';
      }
    }, speed);
  });

  document.getElementById('btn-reveal').addEventListener('click', () => {
    state.revealed = !state.revealed;
    updateSimUI();
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    if (state.isRunning) return;
    state.total = 0;
    state.gt171 = 0;
    state.gt175 = 0;
    state.sumX = 0;
    state.sumX2 = 0;
    state.lastX = null;
    state.bins.fill(0);
    updateSimUI();
  });

  const sMu = document.getElementById('slider-mu');
  const sSig = document.getElementById('slider-sigma');
  sMu.addEventListener('input', () => { state.expMu = parseFloat(sMu.value); updateExploreUI(); });
  sSig.addEventListener('input', () => { state.expSigma = parseFloat(sSig.value); updateExploreUI(); });

  document.getElementById('btn-snap-exact').addEventListener('click', () => {
    state.expMu = Math.round(TRUE_MU * 100) / 100;
    state.expSigma = Math.round(TRUE_SIGMA * 100) / 100;
    sMu.value = state.expMu.toFixed(2);
    sSig.value = state.expSigma.toFixed(2);
    updateExploreUI();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  updateSimUI();
  updateExploreUI();
  renderAllMath();
});

window.addEventListener('load', () => {
  renderAllMath();
});
