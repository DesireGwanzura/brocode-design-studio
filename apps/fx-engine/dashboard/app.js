/* ==========================================================================
   FX Engine (FXE-001) — Institutional Terminal Application Controller
   Maps 1-to-1 to all 42 FastAPI Endpoints (/api/v1/*)
   Zero External CDN Dependencies · Custom High-DPI Canvas Chart Engine
   ========================================================================== */

(() => {
  'use strict';

  const API_BASE = '/api/v1';

  const VIEW_TITLES = {
    command: 'Command Center',
    markets: 'Markets & Multi-Asset',
    intelligence: 'Intelligence & Macro',
    strategies: 'Strategies & Simulator',
    portfolio: 'Portfolio, Risk & Ledger',
    ops: '12-Gate Lock & Ops',
  };

  const state = {
    activeView: 'command',
    theme: localStorage.getItem('fxe_theme') || 'dark',
    sidebarCollapsed: localStorage.getItem('fxe_sidebar_collapsed') === 'true',
    compactTables: false,
    portfolioId: null,
    portfolioName: 'Paper Portfolio',
    modelCode: 'baseline_linear',
    auth: { authenticated: false, user: null },
    health: null,
    riskStatus: null,
    readiness: null,
    summary: null,
    performance: null,
    positions: [],
    ledger: [],
    instruments: [],
    instFilterClass: '',
    instSearch: '',
    instSort: { key: null, dir: 0 },
    posSort: { key: null, dir: 0 },
    posSearch: '',
    ledgerSearch: '',
    bars: [],
    activeSymbol: 'EUR/USD',
    activeTimeframe: '1h',
    signals: [],
    strategies: [],
    backtests: [],
    riskDecisions: [],
    orders: [],
    reconciliations: [],
    currencyStrength: [],
    correlations: null,
    macroCalendar: [],
    macroNews: [],
    learningRegistry: [],
    learningEvaluations: [],
    learningDrift: [],
    connectors: [],
    dataSources: [],
    drawerPayload: null,
    cmdIndex: 0,
    authMode: 'login',
    serviceIssues: [],
    lastSyncedAt: null,
  };

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function toNum(v) {
    if (v === null || v === undefined || v === '') return 0;
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function fmtMoney(v, ccy = 'USD') {
    if (v === null || v === undefined || v === '') return '--';
    const n = toNum(v);
    const sign = n < 0 ? '-' : '';
    const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const sym = ccy === 'ZAR' ? 'R' : ccy === 'EUR' ? '€' : ccy === 'GBP' ? '£' : '$';
    return `${sign}${sym}${abs}`;
  }

  function fmtPct(v, decimals = 2) {
    if (v === null || v === undefined || v === '') return '--';
    const n = toNum(v);
    return `${n > 0 ? '+' : ''}${n.toFixed(decimals)}%`;
  }

  function fmtTime(iso) {
    if (!iso) return '--';
    try {
      const d = new Date(iso);
      return d.toISOString().replace('T', ' ').slice(0, 16) + 'Z';
    } catch {
      return String(iso).slice(0, 16);
    }
  }

  function pointInTimeWindow(days = 30) {
    const asOf = new Date();
    const start = new Date(asOf.getTime() - days * 24 * 60 * 60 * 1000);
    return {
      asOf: asOf.toISOString(),
      start: start.toISOString(),
      end: asOf.toISOString(),
    };
  }

  function queryString(params) {
    return new URLSearchParams(Object.entries(params).filter(([, value]) => value !== null && value !== undefined && value !== '')).toString();
  }

  function showToast(msg, tone = 'info') {
    const stack = $('toastStack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast-item';
    const dotColor = tone === 'error' ? 'var(--negative)' : tone === 'success' ? 'var(--positive)' : 'var(--accent)';
    el.innerHTML = `<span style="width:8px;height:8px;border-radius:99px;background:${dotColor};flex-shrink:0;"></span><span>${esc(msg)}</span>`;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  async function copyText(text, label = 'Copied') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} to clipboard`, 'success');
    } catch {
      showToast('Clipboard unavailable', 'error');
    }
  }

  function exportCsv(filename, rows) {
    if (!rows || !rows.length) {
      showToast('No rows available to export', 'error');
      return;
    }
    const keys = Object.keys(rows[0]).filter((k) => typeof rows[0][k] !== 'object' || rows[0][k] === null);
    const lines = [keys.join(',')];
    rows.forEach((r) => {
      lines.push(keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(','));
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} rows to ${filename}`, 'success');
  }

  async function apiFetch(path, opts = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts,
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
    if (!res.ok) {
      const msg = data?.error?.message || data?.detail || `HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      err.payload = data;
      throw err;
    }
    return data;
  }

  async function apiSafe(path, fallback = null) {
    try {
      return await apiFetch(path);
    } catch (err) {
      state.serviceIssues.push({ path, status: err.status || 0, message: err.message });
      return fallback;
    }
  }

  /* ------------------------------------------------------------------------
     Custom High-DPI HTML5 Canvas Financial Chart Engine (FxCharts)
     ------------------------------------------------------------------------ */
  const FxCharts = {
    prepCanvas(canvas) {
      if (!canvas) return null;
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(150, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      return { ctx, w, h };
    },

    drawEmpty(canvas, msg) {
      const p = this.prepCanvas(canvas);
      if (!p) return;
      const { ctx, w, h } = p;
      ctx.fillStyle = cssVar('--text-muted') || '#6E7480';
      ctx.font = '12px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(msg, w / 2, h / 2);
    },

    drawBarChart(canvas, labels, values, opts = {}) {
      if (!canvas) return;
      if (!labels.length) return this.drawEmpty(canvas, opts.emptyText || 'No data available');
      const p = this.prepCanvas(canvas);
      if (!p) return;
      const { ctx, w, h } = p;
      const horizontal = !!opts.horizontal;
      const accent = cssVar('--accent') || '#C5A059';
      const pos = cssVar('--positive') || '#10B981';
      const neg = cssVar('--negative') || '#EF4444';
      const grid = cssVar('--grid-line') || 'rgba(255,255,255,0.08)';
      const muted = cssVar('--text-muted') || '#6E7480';
      const primary = cssVar('--text-primary') || '#F3F4F6';

      if (horizontal) {
        const padL = 56, padR = 54, padT = 16, padB = 22;
        const plotW = w - padL - padR;
        const plotH = h - padT - padB;
        const maxAbs = Math.max(1, ...values.map((v) => Math.abs(v)));
        const zeroX = padL + plotW / 2;

        ctx.strokeStyle = grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(zeroX, padT);
        ctx.lineTo(zeroX, h - padB);
        ctx.stroke();

        const rowH = plotH / labels.length;
        const barH = Math.min(20, rowH * 0.58);
        labels.forEach((lbl, i) => {
          const val = values[i];
          const y = padT + i * rowH + (rowH - barH) / 2;
          const bw = (Math.abs(val) / maxAbs) * (plotW / 2 - 8);
          ctx.fillStyle = val >= 0 ? pos : neg;
          const x = val >= 0 ? zeroX : zeroX - bw;
          ctx.fillRect(x, y, Math.max(2, bw), barH);

          ctx.fillStyle = primary;
          ctx.font = '600 11px ui-monospace, monospace';
          ctx.textAlign = 'right';
          ctx.fillText(lbl, padL - 8, y + barH * 0.72);

          ctx.fillStyle = muted;
          ctx.textAlign = val >= 0 ? 'left' : 'right';
          const vx = val >= 0 ? zeroX + bw + 6 : zeroX - bw - 6;
          ctx.fillText(val.toFixed(2), vx, y + barH * 0.72);
        });
        return;
      }

      // Vertical bar chart
      const padL = 68, padR = 18, padT = 22, padB = 38;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const maxV = Math.max(1, ...values.map((v) => Math.max(0, v)));
      const minV = Math.min(0, ...values);
      const span = Math.max(1, maxV - minV);
      const yFor = (v) => padT + ((maxV - v) / span) * plotH;
      const zeroY = yFor(0);

      // Horizontal gridlines
      ctx.strokeStyle = grid;
      ctx.fillStyle = muted;
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'right';
      for (let i = 0; i <= 4; i++) {
        const val = minV + (span * i) / 4;
        const y = yFor(val);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        const txt = opts.isMoney ? fmtMoney(val, opts.ccy || 'USD') : val.toFixed(2);
        ctx.fillText(txt, padL - 8, y + 3);
      }

      const step = plotW / labels.length;
      const barW = Math.min(48, step * 0.52);
      const rects = [];

      labels.forEach((lbl, i) => {
        const val = values[i];
        const x = padL + i * step + (step - barW) / 2;
        const y = val >= 0 ? yFor(val) : zeroY;
        const bh = Math.max(2, Math.abs(yFor(val) - zeroY));
        ctx.fillStyle = opts.colors?.[i] || (val < 0 ? neg : i === 0 ? accent : pos);
        ctx.beginPath();
        ctx.roundRect?.(x, y, barW, bh, 4) || ctx.fillRect(x, y, barW, bh);
        ctx.fill();

        ctx.fillStyle = muted;
        ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(lbl, x + barW / 2, h - 14);
        rects.push({ x, y, w: barW, h: bh, lbl, val });
      });

      if (opts.tooltipEl) {
        canvas.onmousemove = (e) => {
          const r = canvas.getBoundingClientRect();
          const mx = e.clientX - r.left;
          const hit = rects.find((b) => mx >= b.x - 6 && mx <= b.x + b.w + 6);
          if (!hit) {
            opts.tooltipEl.style.opacity = '0';
            return;
          }
          const formatted = opts.isMoney ? fmtMoney(hit.val, opts.ccy || 'USD') : hit.val.toFixed(4);
          opts.tooltipEl.innerHTML = `<div style="color:var(--accent);font-weight:700;">${esc(hit.lbl)}</div><div>${esc(formatted)}</div>`;
          opts.tooltipEl.style.left = `${Math.min(w - 150, Math.max(8, hit.x))}px`;
          opts.tooltipEl.style.top = `${Math.max(8, hit.y - 44)}px`;
          opts.tooltipEl.style.opacity = '1';
        };
        canvas.onmouseleave = () => { opts.tooltipEl.style.opacity = '0'; };
      }
    },

    drawDonutGauge(canvas, passed, total) {
      const p = this.prepCanvas(canvas);
      if (!p) return;
      const { ctx, w, h } = p;
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * 0.37;
      const lineW = 14;
      const ratio = total > 0 ? Math.max(0, Math.min(1, passed / total)) : 0;

      // Track
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = cssVar('--bg-elevated') || '#262830';
      ctx.lineWidth = lineW;
      ctx.stroke();

      // Active Arc
      const start = -Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, start, start + Math.PI * 2 * ratio);
      ctx.strokeStyle = ratio >= 1 ? (cssVar('--positive') || '#10B981') : (cssVar('--accent') || '#C5A059');
      ctx.lineCap = 'round';
      ctx.lineWidth = lineW;
      ctx.stroke();

      // Center Ratio
      ctx.fillStyle = cssVar('--text-primary') || '#F3F4F6';
      ctx.font = '700 22px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${passed}/${total}`, cx, cy + 4);

      ctx.fillStyle = cssVar('--text-muted') || '#6E7480';
      ctx.font = '600 10px -apple-system, sans-serif';
      ctx.fillText('GATES VERIFIED', cx, cy + 22);
    },

    drawCandleChart(canvas, bars, tooltipEl) {
      if (!bars || !bars.length) {
        return this.drawEmpty(canvas, 'No OHLCV market bars returned for this symbol & timeframe.');
      }
      const p = this.prepCanvas(canvas);
      if (!p) return;
      const { ctx, w, h } = p;
      const padL = 66, padR = 16, padT = 18, padB = 30;
      const volH = 44;
      const plotW = w - padL - padR;
      const priceH = h - padT - padB - volH - 10;

      const slice = bars.slice(-90);
      const highs = slice.map((b) => toNum(b.high_price));
      const lows = slice.map((b) => toNum(b.low_price));
      const vols = slice.map((b) => toNum(b.volume));
      const maxP = Math.max(...highs);
      const minP = Math.min(...lows);
      const spanP = Math.max(0.00001, maxP - minP);
      const maxVol = Math.max(1, ...vols);

      const yPrice = (v) => padT + ((maxP - v) / spanP) * priceH;
      const pos = cssVar('--positive') || '#10B981';
      const neg = cssVar('--negative') || '#EF4444';
      const accent = cssVar('--accent') || '#C5A059';
      const grid = cssVar('--grid-line') || 'rgba(255,255,255,0.06)';
      const muted = cssVar('--text-muted') || '#6E7480';

      // Price gridlines
      ctx.strokeStyle = grid;
      ctx.fillStyle = muted;
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'right';
      for (let i = 0; i <= 4; i++) {
        const v = minP + (spanP * i) / 4;
        const y = yPrice(v);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        ctx.fillText(v.toFixed(v < 10 ? 5 : 2), padL - 6, y + 3);
      }

      const step = plotW / slice.length;
      const cw = Math.max(2, Math.min(12, step * 0.65));

      // Compute 10-period EMA overlay
      const ema = [];
      const k = 2 / (10 + 1);
      slice.forEach((b, i) => {
        const c = toNum(b.close_price);
        ema.push(i === 0 ? c : c * k + ema[i - 1] * (1 - k));
      });

      // Draw Candles + Volume
      const volBaseY = h - padB;
      slice.forEach((b, i) => {
        const o = toNum(b.open_price);
        const hi = toNum(b.high_price);
        const lo = toNum(b.low_price);
        const c = toNum(b.close_price);
        const cx = padL + i * step + step / 2;
        const up = c >= o;
        const color = up ? pos : neg;

        // Wick
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, yPrice(hi));
        ctx.lineTo(cx, yPrice(lo));
        ctx.stroke();

        // Body
        const topY = yPrice(Math.max(o, c));
        const botY = yPrice(Math.min(o, c));
        ctx.fillStyle = color;
        ctx.fillRect(cx - cw / 2, topY, cw, Math.max(1.5, botY - topY));

        // Volume bar
        const vh = (toNum(b.volume) / maxVol) * volH;
        ctx.fillStyle = up ? 'rgba(16,185,129,0.28)' : 'rgba(239,68,68,0.28)';
        ctx.fillRect(cx - cw / 2, volBaseY - vh, cw, vh);
      });

      // EMA Line
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ema.forEach((v, i) => {
        const x = padL + i * step + step / 2;
        const y = yPrice(v);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // X-axis timestamps
      ctx.fillStyle = muted;
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'center';
      [0, Math.floor(slice.length / 2), slice.length - 1].forEach((idx) => {
        if (!slice[idx]) return;
        const x = padL + idx * step + step / 2;
        ctx.fillText(fmtTime(slice[idx].bar_open_utc).slice(5, 16), x, h - 8);
      });

      if (tooltipEl) {
        canvas.onmousemove = (e) => {
          const r = canvas.getBoundingClientRect();
          const mx = e.clientX - r.left;
          const idx = Math.floor((mx - padL) / step);
          const b = slice[idx];
          if (!b || idx < 0 || idx >= slice.length) {
            tooltipEl.style.opacity = '0';
            return;
          }
          tooltipEl.innerHTML = `
            <div style="color:var(--accent);font-weight:700;margin-bottom:3px;">${esc(fmtTime(b.bar_open_utc))}</div>
            <div>O: ${esc(b.open_price)} · H: ${esc(b.high_price)}</div>
            <div>L: ${esc(b.low_price)} · C: <strong>${esc(b.close_price)}</strong></div>
            <div style="color:var(--text-muted);">Vol: ${esc(b.volume)}</div>
          `;
          tooltipEl.style.left = `${Math.min(w - 190, Math.max(padL, mx + 12))}px`;
          tooltipEl.style.top = `14px`;
          tooltipEl.style.opacity = '1';
        };
        canvas.onmouseleave = () => { tooltipEl.style.opacity = '0'; };
      }
    },

    drawMonteCarloFan(canvas, p10, p50, p90, tooltipEl) {
      const p = this.prepCanvas(canvas);
      if (!p) return;
      const { ctx, w, h } = p;
      const padL = 70, padR = 18, padT = 18, padB = 30;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;
      const n = p50.length;
      const maxV = Math.max(...p90) * 1.05;
      const minV = Math.min(...p10) * 0.95;
      const span = Math.max(1, maxV - minV);
      const xFor = (i) => padL + (i / (n - 1)) * plotW;
      const yFor = (v) => padT + ((maxV - v) / span) * plotH;

      const grid = cssVar('--grid-line') || 'rgba(255,255,255,0.06)';
      const muted = cssVar('--text-muted') || '#6E7480';
      const pos = cssVar('--positive') || '#10B981';
      const accent = cssVar('--accent') || '#C5A059';
      const warn = cssVar('--warning') || '#F59E0B';

      ctx.strokeStyle = grid;
      ctx.fillStyle = muted;
      ctx.font = '10px ui-monospace, monospace';
      ctx.textAlign = 'right';
      for (let i = 0; i <= 4; i++) {
        const v = minV + (span * i) / 4;
        const y = yFor(v);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        ctx.fillText(fmtMoney(v), padL - 8, y + 3);
      }

      // Shaded P10-P90 fan band
      ctx.beginPath();
      p90.forEach((v, i) => { if (i === 0) ctx.moveTo(xFor(i), yFor(v)); else ctx.lineTo(xFor(i), yFor(v)); });
      for (let i = n - 1; i >= 0; i--) ctx.lineTo(xFor(i), yFor(p10[i]));
      ctx.closePath();
      ctx.fillStyle = 'rgba(197, 160, 89, 0.14)';
      ctx.fill();

      // Lines
      const strokeSeries = (arr, color, width, dash = []) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(dash);
        ctx.beginPath();
        arr.forEach((v, i) => { if (i === 0) ctx.moveTo(xFor(i), yFor(v)); else ctx.lineTo(xFor(i), yFor(v)); });
        ctx.stroke();
        ctx.restore();
      };
      strokeSeries(p90, pos, 1.5, [4, 4]);
      strokeSeries(p50, accent, 2.4);
      strokeSeries(p10, warn, 1.5, [4, 4]);

      // Legend
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = pos; ctx.fillText('--- P90 Upside', padL + 10, padT + 12);
      ctx.fillStyle = accent; ctx.fillText('━━ P50 Median', padL + 115, padT + 12);
      ctx.fillStyle = warn; ctx.fillText('--- P10 Tail Floor', padL + 225, padT + 12);

      // X-axis
      ctx.fillStyle = muted;
      ctx.textAlign = 'center';
      [0, Math.floor(n / 2), n - 1].forEach((idx) => {
        ctx.fillText(`Trade ${idx}`, xFor(idx), h - 8);
      });

      if (tooltipEl) {
        canvas.onmousemove = (e) => {
          const r = canvas.getBoundingClientRect();
          const mx = e.clientX - r.left;
          const idx = Math.max(0, Math.min(n - 1, Math.round(((mx - padL) / plotW) * (n - 1))));
          tooltipEl.innerHTML = `
            <div style="color:var(--accent);font-weight:700;">Trade #${idx}</div>
            <div style="color:var(--positive);">P90: ${fmtMoney(p90[idx])}</div>
            <div>P50: <strong>${fmtMoney(p50[idx])}</strong></div>
            <div style="color:var(--warning);">P10: ${fmtMoney(p10[idx])}</div>
          `;
          tooltipEl.style.left = `${Math.min(w - 160, Math.max(padL, mx + 12))}px`;
          tooltipEl.style.top = `16px`;
          tooltipEl.style.opacity = '1';
        };
        canvas.onmouseleave = () => { tooltipEl.style.opacity = '0'; };
      }
    },
  };

  /* ------------------------------------------------------------------------
     420px Slide-Over Detail Drawer
     ------------------------------------------------------------------------ */
  function openDrawer(title, subtitle, payload, extraHtml = '') {
    state.drawerPayload = payload;
    $('drawerTitle').textContent = title;
    $('drawerSubtitle').textContent = subtitle || '';
    const kvItems = [];
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      Object.entries(payload).forEach(([k, v]) => {
        if (v !== null && typeof v === 'object') return;
        kvItems.push(`<div class="kv-box"><div class="kv-k">${esc(k)}</div><div class="kv-v font-mono-num">${esc(v ?? '--')}</div></div>`);
      });
    }
    $('drawerBody').innerHTML = `
      ${kvItems.length ? `<div class="kv-grid">${kvItems.slice(0, 16).join('')}</div>` : ''}
      ${extraHtml}
      <div>
        <div class="kv-k" style="margin-bottom:6px;">Raw API Payload (Decimal String Fidelity)</div>
        <pre class="json-pre font-mono-num">${esc(JSON.stringify(payload, null, 2))}</pre>
      </div>
    `;
    $('drawerBackdrop').classList.add('open');
    $('detailDrawer').classList.add('open');
  }

  function closeDrawer() {
    $('drawerBackdrop').classList.remove('open');
    $('detailDrawer').classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     Theme, Sidebar, Views & Command Palette (⌘K)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('fxe_theme', theme);
    redrawVisibleCharts();
  }

  function applySidebar() {
    const sb = $('sidebar');
    if (state.sidebarCollapsed) sb.classList.add('collapsed');
    else sb.classList.remove('collapsed');
    localStorage.setItem('fxe_sidebar_collapsed', String(state.sidebarCollapsed));
    setTimeout(redrawVisibleCharts, 220);
  }

  function switchView(viewId) {
    if (!VIEW_TITLES[viewId]) return;
    state.activeView = viewId;
    document.querySelectorAll('.view-panel').forEach((el) => el.classList.remove('active'));
    const target = $(`view-${viewId}`);
    if (target) target.classList.add('active');
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewId);
    });
    $('topbarViewTitle').textContent = VIEW_TITLES[viewId];
    $('sidebar').classList.remove('mobile-open');
    $('mobileBackdrop').classList.remove('open');
    setTimeout(redrawVisibleCharts, 40);
  }

  function getCommandItems(query = '') {
    const q = query.trim().toLowerCase();
    const items = [
      { label: 'Go to Command Center', meta: 'View', run: () => switchView('command') },
      { label: 'Go to Markets & Multi-Asset', meta: 'View', run: () => switchView('markets') },
      { label: 'Go to Intelligence & Macro', meta: 'View', run: () => switchView('intelligence') },
      { label: 'Go to Strategies & Simulator', meta: 'View', run: () => switchView('strategies') },
      { label: 'Go to Portfolio, Risk & Ledger', meta: 'View', run: () => switchView('portfolio') },
      { label: 'Go to 12-Gate Lock & Ops', meta: 'View', run: () => switchView('ops') },
      { label: 'Run Empirical Study Proofs', meta: 'POST /controls/study/run', run: () => runEmpiricalStudy() },
      { label: 'Toggle Dark / Light Theme', meta: 'Theme', run: () => applyTheme(state.theme === 'dark' ? 'light' : 'dark') },
      { label: 'Open Emergency Kill Switch', meta: 'Control', run: () => openKillSwitchModal() },
      { label: 'Sync All Live Endpoints', meta: 'Refresh', run: () => loadAll() },
      { label: 'Export Positions CSV', meta: 'CSV', run: () => exportCsv('fxe_positions.csv', state.positions) },
      { label: 'Export Ledger CSV', meta: 'CSV', run: () => exportCsv('fxe_ledger.csv', state.ledger) },
    ];
    state.instruments.slice(0, 20).forEach((inst) => {
      items.push({
        label: `Chart ${inst.canonical_symbol} (${inst.name})`,
        meta: inst.asset_class,
        run: () => {
          state.activeSymbol = inst.canonical_symbol;
          $('mktSymbolSelect').value = inst.canonical_symbol;
          switchView('markets');
          loadMarketBars();
        },
      });
    });
    return q ? items.filter((it) => `${it.label} ${it.meta}`.toLowerCase().includes(q)) : items;
  }

  function renderCmdPalette() {
    const list = $('cmdList');
    const items = getCommandItems($('cmdInput').value);
    state.cmdIndex = Math.min(state.cmdIndex, Math.max(0, items.length - 1));
    if (!items.length) {
      list.innerHTML = `<div class="empty-state">No matching commands or instruments.</div>`;
      return;
    }
    list.innerHTML = items.map((it, idx) => `
      <button class="cmd-item ${idx === state.cmdIndex ? 'selected' : ''}" data-idx="${idx}">
        <span>${esc(it.label)}</span>
        <span class="tag tag-muted font-mono-num">${esc(it.meta)}</span>
      </button>
    `).join('');
    list.querySelectorAll('.cmd-item').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        closeCmdPalette();
        items[idx]?.run();
      };
    });
  }

  function openCmdPalette() {
    $('cmdModal').classList.add('open');
    $('cmdInput').value = '';
    state.cmdIndex = 0;
    renderCmdPalette();
    setTimeout(() => $('cmdInput').focus(), 20);
  }

  function closeCmdPalette() {
    $('cmdModal').classList.remove('open');
  }

  /* ------------------------------------------------------------------------
     Renderers
     ------------------------------------------------------------------------ */
  function renderHealthAndSafety() {
    const h = state.health;
    const r = state.riskStatus;
    const ks = Boolean(r?.emergency_kill_switch || h?.emergency_kill_switch);
    const mode = (r?.execution_mode || h?.execution_mode || 'paper').toUpperCase();
    $('sidebarExecMode').textContent = mode;
    $('sidebarDbState').textContent = `DB: ${h?.database ? String(h.database).toUpperCase() : 'OK'}`;

    const pill = $('topbarHealthPill');
    const issues = state.serviceIssues.length;
    if ((h?.status === 'ready' || h?.status === 'ok') && issues === 0) {
      pill.className = 'tag tag-live font-mono-num desktop-only';
      pill.innerHTML = `<span class="pulse-dot" style="background:currentColor;"></span><span>API READY · ${esc(mode)}</span>`;
    } else {
      pill.className = 'tag tag-sim font-mono-num desktop-only';
      pill.innerHTML = `<span class="pulse-dot" style="background:currentColor;"></span><span>${issues ? `${issues} DATA FEED${issues === 1 ? '' : 'S'} UNAVAILABLE` : 'API DEGRADED'}</span>`;
    }
    const syncLabel = $('lastSyncLabel');
    if (syncLabel) syncLabel.textContent = state.lastSyncedAt ? `Updated ${fmtTime(state.lastSyncedAt).slice(11)}${issues ? ` · ${issues} issue${issues === 1 ? '' : 's'}` : ''}` : 'Not synced';

    const ksBtn = $('openKillSwitchBtn');
    $('killSwitchBtnLabel').textContent = ks ? 'Kill Switch: ENGAGED' : 'Kill Switch: OFF';
    ksBtn.style.backgroundColor = ks ? 'var(--negative)' : '';
    ksBtn.style.color = ks ? '#FFFFFF' : '';
  }

  function renderPortfolioCommand() {
    const s = state.summary;
    const p = state.performance;
    const ccy = s?.base_currency || 'USD';
    $('cmdPortfolioName').textContent = s?.name || state.portfolioName || 'Paper Portfolio';
    $('kpiPortfolioMandate').textContent = (s?.mandate || 'PAPER').toUpperCase();
    $('kpiNavValue').textContent = s ? fmtMoney(s.net_asset_value_base, ccy) : '--';
    $('kpiInitialCap').textContent = s ? fmtMoney(s.initial_capital, ccy) : '--';
    $('kpiTwrBadge').textContent = p ? `TWR ${fmtPct(p.twr_pct)}` : 'TWR --';

    const netPnl = p ? toNum(p.net_pnl_base) : s ? (toNum(s.realized_pnl_base) + toNum(s.unrealized_pnl_base)) : 0;
    const pnlEl = $('kpiNetPnl');
    pnlEl.textContent = (s || p) ? fmtMoney(netPnl, ccy) : '--';
    pnlEl.className = `kpi-value font-mono-num ${netPnl > 0 ? 'text-positive' : netPnl < 0 ? 'text-negative' : ''}`;
    $('kpiFees').textContent = p ? fmtMoney(p.total_fees_base, ccy) : '--';
    const pct = p ? Math.max(0, Math.min(100, toNum(p.milestone_progress_pct))) : 0;
    $('kpiMilestoneBar').style.width = `${pct}%`;
    $('kpiMilestonePct').textContent = `${pct.toFixed(1)}% of target`;

    // Capital breakdown chart
    if (s) {
      FxCharts.drawBarChart(
        $('cmdCapitalChart'),
        ['Net Asset Value', 'Cash Balance', 'Positions Mkt Val', 'Cost Basis', 'Unrealized PnL', 'Realized PnL'],
        [
          toNum(s.net_asset_value_base),
          toNum(s.cash_balance_base),
          toNum(s.positions_market_value_base),
          toNum(s.total_cost_basis_base),
          toNum(s.unrealized_pnl_base),
          toNum(s.realized_pnl_base),
        ],
        { isMoney: true, ccy, tooltipEl: $('cmdCapitalTooltip') }
      );
    } else {
      FxCharts.drawEmpty($('cmdCapitalChart'), 'No portfolio summary data yet. Run Empirical Study or seed a paper portfolio.');
    }
  }

  function renderGates() {
    const g = state.readiness;
    const list = g?.prerequisites || [];
    const total = list.length || 12;
    const passed = list.filter((x) => ['passed', 'verified', 'satisfied', 'ok'].includes(String(x.status).toLowerCase())).length;

    $('navGateBadge').textContent = `${passed}/${total}`;
    $('kpiGatesRatio').textContent = `${passed} / ${total}`;
    $('kpiGatesSummary').textContent = g?.live_trading_enabled ? 'Live Enabled' : 'Live Trading Locked';
    $('cmdLockStateBadge').textContent = g?.live_trading_enabled ? 'UNLOCKED' : 'LOCKED';
    $('opsEvidenceDigest').textContent = g?.evidence_digest ? `Digest: ${g.evidence_digest.slice(0, 12)}…` : 'Digest: --';
    $('opsEvidenceDigest').onclick = () => g?.evidence_digest && copyText(g.evidence_digest, 'Evidence digest');

    FxCharts.drawDonutGauge($('cmdGateDonut'), passed, total);

    const mini = $('cmdGateMiniList');
    if (mini) {
      mini.innerHTML = list.slice(0, 6).map((item) => {
        const ok = ['passed', 'verified', 'satisfied', 'ok'].includes(String(item.status).toLowerCase());
        return `
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;padding:4px 6px;border-radius:6px;background:var(--bg-elevated);">
            <span class="font-mono-num" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:72%;">${esc(item.code)} · ${esc(item.title)}</span>
            <span class="tag ${ok ? 'tag-live' : 'tag-sim'}">${esc(item.status)}</span>
          </div>
        `;
      }).join('') || '<div class="empty-state">No governance gates loaded.</div>';
    }

    const tbody = $('gatesTableBody');
    tbody.innerHTML = list.length ? list.map((item, idx) => {
      const st = String(item.status || '').toLowerCase();
      const cls = ['passed', 'verified', 'satisfied', 'ok'].includes(st) ? 'tag-live' : st.includes('block') || st.includes('fail') ? 'tag-unavail' : 'tag-sim';
      return `
        <tr data-gate-idx="${idx}">
          <td class="font-mono-num" style="font-weight:700;">${esc(item.code)}</td>
          <td>${esc(item.title)}</td>
          <td><span class="tag ${cls}">${esc(item.status)}</span></td>
          <td class="font-mono-num text-muted">${esc(item.evidence_ref || '--')}</td>
          <td style="color:var(--text-secondary);">${esc(item.notes || '--')}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="5" class="empty-state">No readiness prerequisites returned.</td></tr>`;

    tbody.querySelectorAll('tr[data-gate-idx]').forEach((tr) => {
      tr.onclick = () => {
        const item = list[Number(tr.dataset.gateIdx)];
        if (item) openDrawer(`Gate ${item.code}`, item.title, item);
      };
    });
  }

  function renderPositionsTable() {
    let rows = [...state.positions];
    const q = state.posSearch.trim().toLowerCase();
    if (q) rows = rows.filter((r) => String(r.instrument_id || '').toLowerCase().includes(q));
    if (state.posSort.key && state.posSort.dir !== 0) {
      const k = state.posSort.key;
      const d = state.posSort.dir;
      rows.sort((a, b) => {
        const av = a[k], bv = b[k];
        const an = Number(av), bn = Number(bv);
        if (Number.isFinite(an) && Number.isFinite(bn)) return (an - bn) * d;
        return String(av ?? '').localeCompare(String(bv ?? '')) * d;
      });
    }
    const ccy = state.summary?.base_currency || 'USD';
    const tbody = $('cmdPositionsBody');
    tbody.innerHTML = rows.length ? rows.map((p, idx) => {
      const upnl = toNum(p.unrealized_pnl_base);
      return `
        <tr data-pos-idx="${idx}">
          <td class="font-mono-num" style="font-weight:700;">${esc(p.instrument_id)}</td>
          <td class="num font-mono-num">${esc(p.quantity)}</td>
          <td class="num font-mono-num">${esc(p.average_cost)}</td>
          <td class="num font-mono-num">${esc(p.market_price)}</td>
          <td class="num font-mono-num">${fmtMoney(p.market_value_base, ccy)}</td>
          <td class="num font-mono-num ${upnl > 0 ? 'text-positive' : upnl < 0 ? 'text-negative' : ''}">${fmtMoney(p.unrealized_pnl_base, ccy)}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="6" class="empty-state">No open positions in this paper portfolio.</td></tr>`;

    tbody.querySelectorAll('tr[data-pos-idx]').forEach((tr) => {
      tr.onclick = () => {
        const item = rows[Number(tr.dataset.posIdx)];
        if (item) openDrawer(`Position · ${item.instrument_id}`, `Mandate: ${item.mandate}`, item);
      };
    });
  }

  function renderSignalsTable() {
    $('cmdSignalsCount').textContent = String(state.signals.length);
    const tbody = $('cmdSignalsBody');
    tbody.innerHTML = state.signals.length ? state.signals.slice(0, 10).map((s, idx) => {
      const dir = String(s.direction || s.predicted_direction || '--').toUpperCase();
      const cls = dir.includes('BUY') || dir.includes('LONG') || dir.includes('UP') ? 'tag-live' : dir.includes('SELL') || dir.includes('SHORT') || dir.includes('DOWN') ? 'tag-unavail' : 'tag-muted';
      const price = s.entry_price || s.point_estimate || '--';
      return `
        <tr data-sig-idx="${idx}">
          <td class="font-mono-num" style="font-weight:700;">${esc(s.instrument_symbol)}</td>
          <td><span class="tag ${cls}">${esc(dir)}</span></td>
          <td class="num font-mono-num">${esc(price)}</td>
          <td class="num font-mono-num">${s.confidence !== undefined && s.confidence !== null ? (toNum(s.confidence) * 100).toFixed(0) + '%' : '--'}</td>
          <td class="font-mono-num text-muted">${esc(s.strategy_code || s.model_code || 'advisory')}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="5" class="empty-state">No active trade intents or forecasts.</td></tr>`;

    tbody.querySelectorAll('tr[data-sig-idx]').forEach((tr) => {
      tr.onclick = () => {
        const item = state.signals[Number(tr.dataset.sigIdx)];
        if (item) openDrawer(`Signal · ${item.instrument_symbol}`, item.strategy_code || item.model_code || 'Advisory', item);
      };
    });
  }

  function renderStudy(study) {
    const chip = $('studyDigestChip');
    const grid = $('studyProofsGrid');
    if (!study) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:span 4;">No empirical study run loaded yet. Click <strong>Run Empirical Study</strong>.</div>`;
      return;
    }
    chip.textContent = study.study_digest ? `Digest: ${study.study_digest.slice(0, 14)}…` : 'Digest: --';
    chip.onclick = () => study.study_digest && copyText(study.study_digest, 'Study SHA-256 digest');

    const proofs = study.proofs || {};
    const entries = Array.isArray(proofs) ? proofs.map((v, i) => [`Proof ${i + 1}`, v]) : Object.entries(proofs);
    if (!entries.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:span 4;">Study completed (${esc(study.as_of_utc)}).</div>`;
      return;
    }
    grid.innerHTML = entries.slice(0, 8).map(([k, v], idx) => {
      const ok = v === true || String(v?.status || v).toLowerCase().includes('pass') || String(v?.status || v).toLowerCase().includes('ok');
      const valStr = typeof v === 'object' ? (v.status || v.summary || JSON.stringify(v).slice(0, 48)) : String(v);
      return `
        <div class="surface-elevated" style="padding:12px;cursor:pointer;" data-proof-idx="${idx}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span class="kv-k" style="margin:0;">${esc(k)}</span>
            <span class="tag ${ok ? 'tag-live' : 'tag-gold'}">${ok ? 'PASS' : 'INFO'}</span>
          </div>
          <div class="font-mono-num" style="font-size:11px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(valStr)}</div>
        </div>
      `;
    }).join('');
    grid.querySelectorAll('[data-proof-idx]').forEach((card) => {
      card.onclick = () => {
        const [k, v] = entries[Number(card.dataset.proofIdx)];
        openDrawer(`Empirical Proof · ${k}`, study.as_of_utc, typeof v === 'object' ? v : { proof: k, value: v });
      };
    });
  }

  function renderInstrumentsAndTicker() {
    $('navInstBadge').textContent = String(state.instruments.length);
    const sel = $('mktSymbolSelect');
    if (state.instruments.length && !sel.options.length) {
      sel.innerHTML = state.instruments.map((i) => `<option value="${esc(i.canonical_symbol)}">${esc(i.canonical_symbol)} · ${esc(i.asset_class)}</option>`).join('');
      if (state.instruments.some((i) => i.canonical_symbol === state.activeSymbol)) {
        sel.value = state.activeSymbol;
      } else {
        state.activeSymbol = state.instruments[0].canonical_symbol;
        sel.value = state.activeSymbol;
      }
    }

    // Ticker Ribbon
    const ribbon = $('tickerRibbon');
    if (state.instruments.length) {
      ribbon.innerHTML = `<span class="tag tag-gold font-mono-num">UNIVERSE (${state.instruments.length})</span>` +
        state.instruments.slice(0, 14).map((i) => `
          <span class="ticker-item font-mono-num" data-sym="${esc(i.canonical_symbol)}">
            <span class="ticker-sym">${esc(i.canonical_symbol)}</span>
            <span class="tag tag-muted" style="font-size:9px;padding:1px 5px;">${esc(i.asset_class)}</span>
          </span>
        `).join('');
      ribbon.querySelectorAll('.ticker-item').forEach((el) => {
        el.onclick = () => {
          state.activeSymbol = el.dataset.sym;
          $('mktSymbolSelect').value = el.dataset.sym;
          switchView('markets');
          loadMarketBars();
        };
      });
    }

    // Filter + Sort Instruments Table
    let rows = [...state.instruments];
    if (state.instFilterClass) rows = rows.filter((i) => i.asset_class === state.instFilterClass);
    const q = state.instSearch.trim().toLowerCase();
    if (q) rows = rows.filter((i) => `${i.canonical_symbol} ${i.name} ${i.asset_class}`.toLowerCase().includes(q));
    if (state.instSort.key && state.instSort.dir !== 0) {
      rows.sort((a, b) => String(a[state.instSort.key] ?? '').localeCompare(String(b[state.instSort.key] ?? '')) * state.instSort.dir);
    }

    const tbody = $('instrumentsBody');
    tbody.innerHTML = rows.length ? rows.map((i, idx) => `
      <tr data-inst-idx="${idx}">
        <td class="font-mono-num" style="font-weight:700;color:var(--accent);">${esc(i.canonical_symbol)}</td>
        <td>${esc(i.name)}</td>
        <td><span class="tag tag-info">${esc(i.asset_class)}</span></td>
        <td class="font-mono-num">${esc(i.base_currency)} / ${esc(i.quote_currency)}</td>
        <td class="num font-mono-num">${esc(i.tick_size)}</td>
        <td class="num font-mono-num">${esc(i.min_quantity)} / ${esc(i.max_quantity)}</td>
        <td><span class="tag ${i.is_active ? 'tag-live' : 'tag-unavail'}">${i.is_active ? 'ACTIVE' : 'INACTIVE'}</span></td>
      </tr>
    `).join('') : `<tr><td colspan="7" class="empty-state">No instruments match the current filter.</td></tr>`;

    tbody.querySelectorAll('tr[data-inst-idx]').forEach((tr) => {
      tr.onclick = () => {
        const inst = rows[Number(tr.dataset.instIdx)];
        if (inst) {
          state.activeSymbol = inst.canonical_symbol;
          $('mktSymbolSelect').value = inst.canonical_symbol;
          loadMarketBars();
          openDrawer(`Instrument · ${inst.canonical_symbol}`, `${inst.name} (${inst.asset_class})`, inst);
        }
      };
    });
  }

  function renderCurrencyStrengthAndCorrelations() {
    const entries = state.currencyStrength || [];
    FxCharts.drawBarChart(
      $('currencyStrengthChart'),
      entries.map((e) => e.currency),
      entries.map((e) => toNum(e.strength_score)),
      { horizontal: true, emptyText: 'No currency strength snapshot available for current bars.' }
    );

    const corr = state.correlations;
    const container = $('correlationMatrixContainer');
    const alerts = corr?.alerts || [];
    $('corrAlertsBadge').textContent = `${alerts.length} cluster alerts`;
    if (!corr || !corr.symbols || !corr.symbols.length) {
      container.innerHTML = `<div class="empty-state">No correlation pairs computed yet. Ingest multi-pair FX bars to populate the matrix.</div>`;
      return;
    }
    const syms = corr.symbols.slice(0, 6);
    const map = {};
    (corr.pairs || []).forEach((p) => {
      map[`${p.symbol_a}|${p.symbol_b}`] = toNum(p.correlation);
      map[`${p.symbol_b}|${p.symbol_a}`] = toNum(p.correlation);
    });
    let html = `<div class="table-scroll"><table class="heatmap-table font-mono-num"><thead><tr><th></th>${syms.map((s) => `<th>${esc(s)}</th>`).join('')}</tr></thead><tbody>`;
    syms.forEach((a) => {
      html += `<tr><th style="text-align:right;padding-right:6px;">${esc(a)}</th>`;
      syms.forEach((b) => {
        const val = a === b ? 1 : (map[`${a}|${b}`] ?? 0);
        const alpha = Math.min(0.82, Math.abs(val) * 0.75 + 0.08);
        const bg = val >= 0 ? `rgba(16, 185, 129, ${alpha})` : `rgba(239, 68, 68, ${alpha})`;
        html += `<td class="heatmap-cell" style="background:${bg};color:#fff;">${val.toFixed(2)}</td>`;
      });
      html += `</tr>`;
    });
    html += `</tbody></table></div>`;
    container.innerHTML = html;
  }

  function renderMacroTables() {
    const calBody = $('macroCalendarBody');
    calBody.innerHTML = state.macroCalendar.length ? state.macroCalendar.slice(0, 15).map((e, idx) => {
      const imp = String(e.impact_level || '').toUpperCase();
      const cls = imp === 'HIGH' ? 'tag-unavail' : imp === 'MEDIUM' ? 'tag-sim' : 'tag-muted';
      return `
        <tr data-cal-idx="${idx}">
          <td class="font-mono-num">${esc(fmtTime(e.scheduled_at_utc).slice(5, 16))}</td>
          <td class="font-mono-num" style="font-weight:700;">${esc(e.currency)}</td>
          <td>${esc(e.title)}</td>
          <td><span class="tag ${cls}">${esc(imp || 'LOW')}</span></td>
          <td class="num font-mono-num">${esc(e.actual_value ?? '--')} / ${esc(e.forecast_value ?? '--')}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="5" class="empty-state">No macro calendar events returned.</td></tr>`;
    calBody.querySelectorAll('tr[data-cal-idx]').forEach((tr) => {
      tr.onclick = () => openDrawer('Macro Event', state.macroCalendar[Number(tr.dataset.calIdx)].title, state.macroCalendar[Number(tr.dataset.calIdx)]);
    });

    const newsBody = $('macroNewsBody');
    newsBody.innerHTML = state.macroNews.length ? state.macroNews.slice(0, 15).map((n, idx) => {
      const sent = String(n.sentiment_label || 'NEUTRAL').toUpperCase();
      const cls = sent.includes('POS') || sent.includes('BULL') ? 'tag-live' : sent.includes('NEG') || sent.includes('BEAR') ? 'tag-unavail' : 'tag-muted';
      return `
        <tr data-news-idx="${idx}">
          <td class="font-mono-num">${esc(fmtTime(n.published_at_utc).slice(5, 16))}</td>
          <td>${esc(n.title)}</td>
          <td><span class="tag ${cls}">${esc(sent)}</span></td>
          <td class="num font-mono-num">${n.sentiment_score !== null && n.sentiment_score !== undefined ? toNum(n.sentiment_score).toFixed(2) : '--'}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="4" class="empty-state">No market intelligence news items returned.</td></tr>`;
    newsBody.querySelectorAll('tr[data-news-idx]').forEach((tr) => {
      tr.onclick = () => openDrawer('Market News', state.macroNews[Number(tr.dataset.newsIdx)].source_id, state.macroNews[Number(tr.dataset.newsIdx)]);
    });
  }

  function renderStrategiesAndBacktests() {
    $('stratCatalogCount').textContent = String(state.strategies.length);
    const sb = $('strategiesBody');
    sb.innerHTML = state.strategies.length ? state.strategies.map((s, idx) => `
      <tr data-strat-idx="${idx}">
        <td class="font-mono-num" style="font-weight:700;color:var(--accent);">${esc(s.strategy_code)}</td>
        <td class="font-mono-num">${esc(s.strategy_version)}</td>
        <td><span class="tag tag-info">${esc(s.mandate)}</span></td>
        <td style="color:var(--text-secondary);">${esc(s.description)}</td>
      </tr>
    `).join('') : `<tr><td colspan="4" class="empty-state">No strategies registered.</td></tr>`;
    sb.querySelectorAll('tr[data-strat-idx]').forEach((tr) => {
      tr.onclick = () => openDrawer('Strategy Specification', state.strategies[Number(tr.dataset.stratIdx)].strategy_code, state.strategies[Number(tr.dataset.stratIdx)]);
    });

    const bb = $('backtestsBody');
    bb.innerHTML = state.backtests.length ? state.backtests.map((b, idx) => {
      const ret = toNum(b.total_return_pct);
      return `
        <tr data-bt-idx="${idx}">
          <td class="font-mono-num" style="font-weight:700;">${esc(b.run_key)}</td>
          <td class="font-mono-num">${esc(b.strategy_code)}</td>
          <td class="font-mono-num">${esc(b.instrument_symbol)}</td>
          <td class="num font-mono-num ${ret >= 0 ? 'text-positive' : 'text-negative'}">${fmtPct(ret)}</td>
          <td class="num font-mono-num text-negative">${fmtPct(-Math.abs(toNum(b.max_drawdown_pct)))}</td>
          <td class="num font-mono-num">${b.sharpe_ratio !== null && b.sharpe_ratio !== undefined ? toNum(b.sharpe_ratio).toFixed(2) : '--'}</td>
          <td class="num font-mono-num">${esc(b.total_trades)}</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="7" class="empty-state">No backtest runs recorded yet.</td></tr>`;

    bb.querySelectorAll('tr[data-bt-idx]').forEach((tr) => {
      tr.onclick = async () => {
        const run = state.backtests[Number(tr.dataset.btIdx)];
        if (!run) return;
        const detail = await apiSafe(`/backtests/runs/${encodeURIComponent(run.run_key)}`, run);
        openDrawer(`Backtest · ${run.run_key}`, `${run.strategy_code} on ${run.instrument_symbol}`, detail);
      };
    });
  }

  function renderPortfolioRiskAndLedger() {
    $('riskDecisionsCount').textContent = String(state.riskDecisions.length);
    const rb = $('riskDecisionsBody');
    rb.innerHTML = state.riskDecisions.length ? state.riskDecisions.slice(0, 15).map((d, idx) => {
      const st = String(d.status || '').toUpperCase();
      const cls = st.includes('APPROV') ? 'tag-live' : 'tag-unavail';
      return `
        <tr data-rd-idx="${idx}">
          <td class="font-mono-num">${esc(fmtTime(d.decided_at_utc).slice(5, 16))}</td>
          <td class="font-mono-num" style="font-weight:700;">${esc(d.instrument_symbol)}</td>
          <td><span class="tag ${cls}">${esc(st)}</span></td>
          <td class="num font-mono-num">${esc(d.approved_quantity ?? '0')}</td>
          <td class="num font-mono-num">${(toNum(d.drawdown_ratio) * 100).toFixed(2)}%</td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="5" class="empty-state">No risk decisions logged for this portfolio.</td></tr>`;
    rb.querySelectorAll('tr[data-rd-idx]').forEach((tr) => {
      tr.onclick = () => openDrawer('Risk Authority Decision', state.riskDecisions[Number(tr.dataset.rdIdx)].instrument_symbol, state.riskDecisions[Number(tr.dataset.rdIdx)]);
    });

    const ob = $('ordersBody');
    ob.innerHTML = state.orders.length ? state.orders.slice(0, 15).map((o, idx) => `
      <tr data-ord-idx="${idx}">
        <td class="font-mono-num" style="font-weight:700;">${esc(o.instrument_symbol)}</td>
        <td><span class="tag ${String(o.side).toUpperCase() === 'BUY' ? 'tag-live' : 'tag-unavail'}">${esc(o.side)}</span></td>
        <td class="font-mono-num">${esc(o.execution_mode)}</td>
        <td><span class="tag tag-info">${esc(o.status)}</span></td>
        <td class="num font-mono-num">${esc(o.filled_quantity)} / ${esc(o.requested_quantity)}</td>
      </tr>
    `).join('') : `<tr><td colspan="5" class="empty-state">No execution orders recorded.</td></tr>`;
    ob.querySelectorAll('tr[data-ord-idx]').forEach((tr) => {
      tr.onclick = () => openDrawer('Execution Order', state.orders[Number(tr.dataset.ordIdx)].instrument_symbol, state.orders[Number(tr.dataset.ordIdx)]);
    });

    const latestRecon = state.reconciliations[0];
    $('reconStatusPill').textContent = latestRecon ? `Recon: ${latestRecon.status} (${latestRecon.discrepancy_count} disc)` : 'Recon: None';

    // Ledger table
    let txs = [...state.ledger];
    const q = state.ledgerSearch.trim().toLowerCase();
    if (q) txs = txs.filter((t) => `${t.event_type} ${t.description} ${t.external_ref} ${t.idempotency_key}`.toLowerCase().includes(q));
    const lb = $('ledgerBody');
    lb.innerHTML = txs.length ? txs.map((t, idx) => `
      <tr data-tx-idx="${idx}">
        <td class="font-mono-num">${esc(fmtTime(t.effective_utc))}</td>
        <td><span class="tag tag-gold">${esc(t.event_type)}</span></td>
        <td>${esc(t.description || '--')}</td>
        <td class="font-mono-num text-muted">${esc(t.external_ref || '--')}</td>
        <td class="num font-mono-num">${(t.entries || []).length}</td>
        <td class="font-mono-num text-muted">${esc(String(t.idempotency_key || '').slice(0, 18))}</td>
      </tr>
    `).join('') : `<tr><td colspan="6" class="empty-state">No double-entry ledger transactions found.</td></tr>`;

    lb.querySelectorAll('tr[data-tx-idx]').forEach((tr) => {
      tr.onclick = () => {
        const tx = txs[Number(tr.dataset.txIdx)];
        if (!tx) return;
        const legsHtml = (tx.entries || []).length ? `
          <div>
            <div class="kv-k" style="margin-bottom:6px;">Double-Entry Balanced Legs (${tx.entries.length})</div>
            <table class="data-table compact">
              <thead><tr><th>Category</th><th>CCY</th><th class="num">Amount</th><th class="num">Base Amt</th></tr></thead>
              <tbody>
                ${tx.entries.map((e) => `
                  <tr>
                    <td>${esc(e.account_category)}</td>
                    <td class="font-mono-num">${esc(e.currency)}</td>
                    <td class="num font-mono-num">${esc(e.amount_signed)}</td>
                    <td class="num font-mono-num">${esc(e.base_amount_signed)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '';
        openDrawer(`Ledger Tx · ${tx.event_type}`, tx.effective_utc, tx, legsHtml);
      };
    });
  }

  function renderLearningAndConnectors() {
    // Learning calibration bar chart
    const reg = state.learningRegistry || [];
    if (reg.length && reg[0].evaluation_summary) {
      const s = reg[0].evaluation_summary;
      FxCharts.drawBarChart(
        $('learningChart'),
        ['Dir Accuracy', 'Coverage', 'Mean Brier', 'MAE', 'RMSE'],
        [toNum(s.directional_accuracy), toNum(s.interval_coverage), toNum(s.mean_brier_score), toNum(s.mae), toNum(s.rmse)],
        { emptyText: 'No calibration metrics.' }
      );
    } else {
      FxCharts.drawEmpty($('learningChart'), `No registered evaluation summary for model "${state.modelCode}".`);
    }

    const driftEl = $('learningDriftSummary');
    if (state.learningDrift.length) {
      const d = state.learningDrift[0];
      driftEl.innerHTML = `
        <div class="kv-grid">
          <div class="kv-box"><div class="kv-k">Drift Status</div><div class="kv-v"><span class="tag ${d.decay_detected ? 'tag-unavail' : 'tag-live'}">${esc(d.drift_status)}</span></div></div>
          <div class="kv-box"><div class="kv-k">Recent vs Base Accuracy</div><div class="kv-v font-mono-num">${toNum(d.recent_accuracy).toFixed(3)} / ${toNum(d.baseline_accuracy).toFixed(3)}</div></div>
        </div>
      `;
    } else {
      driftEl.innerHTML = `<div class="text-muted" style="font-size:11px;">No calibration drift events detected for <strong>${esc(state.modelCode)}</strong>.</div>`;
    }

    // Connectors + Data Sources combined view
    const rows = [
      ...state.connectors.map((c) => ({ name: c.name, cat: c.category, tier: c.tier, status: c.status, raw: c })),
      ...state.dataSources.map((s) => ({ name: s.name, cat: s.provider_type, tier: s.license_tier, status: s.is_active ? 'ACTIVE' : 'INACTIVE', raw: s })),
    ];
    $('connectorsCountBadge').textContent = String(rows.length);
    const cb = $('connectorsBody');
    cb.innerHTML = rows.length ? rows.map((r, idx) => {
      const ok = ['active', 'ready', 'connected', 'available'].some((k) => String(r.status).toLowerCase().includes(k));
      return `
        <tr data-conn-idx="${idx}">
          <td style="font-weight:600;">${esc(r.name)}</td>
          <td class="font-mono-num text-muted">${esc(r.cat)}</td>
          <td><span class="tag tag-gold">${esc(r.tier)}</span></td>
          <td><span class="tag ${ok ? 'tag-live' : 'tag-sim'}">${esc(r.status)}</span></td>
        </tr>
      `;
    }).join('') : `<tr><td colspan="4" class="empty-state">No connectors or data sources returned.</td></tr>`;
    cb.querySelectorAll('tr[data-conn-idx]').forEach((tr) => {
      tr.onclick = () => openDrawer('Connector / Data Source', rows[Number(tr.dataset.connIdx)].name, rows[Number(tr.dataset.connIdx)].raw);
    });
  }

  /* ------------------------------------------------------------------------
     Analytical Monte Carlo Drawdown Simulator (250 Paths, Non-Guaranteed)
     ------------------------------------------------------------------------ */
  function runMonteCarlo() {
    const cap = toNum($('simCap').value);
    const riskPct = toNum($('simRisk').value) / 100;
    const winRate = toNum($('simWin').value) / 100;
    const rr = toNum($('simRr').value);
    const trades = Math.floor(toNum($('simTrades').value));

    $('simCapVal').textContent = fmtMoney(cap);
    $('simRiskVal').textContent = `${(riskPct * 100).toFixed(2)}%`;
    $('simWinVal').textContent = `${(winRate * 100).toFixed(0)}%`;
    $('simRrVal').textContent = `${rr.toFixed(1)}R`;
    $('simTradesVal').textContent = String(trades);

    const numPaths = 250;
    const paths = [];
    let worstDd = 0;

    for (let p = 0; p < numPaths; p++) {
      let eq = cap;
      let peak = cap;
      const arr = [eq];
      for (let t = 1; t <= trades; t++) {
        const win = Math.random() < winRate;
        const delta = eq * riskPct * (win ? rr : -1);
        eq = Math.max(0, eq + delta);
        if (eq > peak) peak = eq;
        const dd = peak > 0 ? (peak - eq) / peak : 0;
        if (dd > worstDd) worstDd = dd;
        arr.push(eq);
      }
      paths.push(arr);
    }

    const p10 = [], p50 = [], p90 = [];
    for (let t = 0; t <= trades; t++) {
      const col = paths.map((arr) => arr[t]).sort((a, b) => a - b);
      p10.push(col[Math.floor(numPaths * 0.1)]);
      p50.push(col[Math.floor(numPaths * 0.5)]);
      p90.push(col[Math.floor(numPaths * 0.9)]);
    }

    const expR = winRate * rr - (1 - winRate);
    $('simP50').textContent = fmtMoney(p50[trades]);
    $('simP10').textContent = fmtMoney(p10[trades]);
    $('simMaxDd').textContent = `-${(worstDd * 100).toFixed(1)}%`;
    $('simExp').textContent = `${expR >= 0 ? '+' : ''}${expR.toFixed(2)}R`;

    FxCharts.drawMonteCarloFan($('monteCarloChart'), p10, p50, p90, $('monteCarloTooltip'));
  }

  function redrawVisibleCharts() {
    if (state.activeView === 'command') {
      renderPortfolioCommand();
      renderGates();
    } else if (state.activeView === 'markets') {
      FxCharts.drawCandleChart($('mktCandleChart'), state.bars, $('mktCandleTooltip'));
    } else if (state.activeView === 'intelligence') {
      renderCurrencyStrengthAndCorrelations();
    } else if (state.activeView === 'strategies') {
      runMonteCarlo();
    } else if (state.activeView === 'ops') {
      renderLearningAndConnectors();
    }
  }

  /* ------------------------------------------------------------------------
     Live Backend Loaders (All 42 Endpoints)
     ------------------------------------------------------------------------ */
  async function loadMarketBars() {
    const sym = state.activeSymbol || $('mktSymbolSelect').value || 'EUR/USD';
    const tf = state.activeTimeframe || '1h';
    $('mktActiveSymbol').textContent = sym;
    const range = pointInTimeWindow(45);
    const data = await apiSafe(`/market-data/bars?${queryString({ symbol: sym, timeframe: tf, start_utc: range.start, end_utc: range.end, as_of_utc: range.asOf })}`, { bars: [] });
    state.bars = data?.bars || [];
    $('mktBarMeta').textContent = `${state.bars.length} bars (${tf.toUpperCase()})`;
    const last = state.bars[state.bars.length - 1];
    $('mktLatestPrice').textContent = last ? String(last.close_price) : '--';
    FxCharts.drawCandleChart($('mktCandleChart'), state.bars, $('mktCandleTooltip'));

    // Live FX Quote if symbol looks like BASE/QUOTE
    const match = sym.replace(/^FX:/, '').match(/^([A-Z]{3})\/?([A-Z]{3})$/);
    if (match) {
      const [, base, quote] = match;
      const fx = await apiSafe(`/market-data/fx-rates/latest?${queryString({ base_currency: base, quote_currency: quote, as_of_utc: range.asOf })}`);
      if (fx) {
        $('mktFxRateBox').innerHTML = `<span>Bid: <strong>${esc(fx.bid)}</strong></span> · <span>Ask: <strong>${esc(fx.ask)}</strong></span> · <span>Mid: <strong class="text-gold">${esc(fx.mid)}</strong></span>`;
      } else {
        $('mktFxRateBox').innerHTML = `<span>Bid: --</span> · <span>Ask: --</span> · <span>Mid: --</span>`;
      }
    }
  }

  async function runAssetWorkbench() {
    const type = $('assetWorkbenchType').value;
    const sym = ($('assetWorkbenchSymbol').value || 'AAPL').trim().toUpperCase();
    const out = $('assetWorkbenchOutput');
    out.innerHTML = `<div class="empty-state">Querying live backend endpoint...</div>`;
    let path = '';
    const asOf = new Date().toISOString();
    if (type === 'equity_screen') path = `/equities/screen?${queryString({ limit: 20, as_of_utc: asOf })}`;
    else if (type === 'equity_profiles') path = '/equities/profiles?limit=20';
    else if (type === 'equity_valuation') path = `/equities/${encodeURIComponent(sym)}/valuation?${queryString({ as_of_utc: asOf })}`;
    else if (type === 'equity_fundamentals') path = `/equities/${encodeURIComponent(sym)}/fundamentals?${queryString({ limit: 8, as_of_utc: asOf })}`;
    else if (type === 'etf') path = `/assets/etfs/${encodeURIComponent(sym)}/analysis`;
    else if (type === 'commodity') path = `/assets/commodities/${encodeURIComponent(sym)}/analysis`;
    else if (type === 'fixed_income') path = `/assets/fixed-income/${encodeURIComponent(sym)}/analysis`;
    else if (type === 'digital_asset') path = `/assets/digital-assets/${encodeURIComponent(sym)}/analysis`;

    try {
      const res = await apiFetch(path);
      out.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="tag tag-live font-mono-num">200 OK · ${esc(path)}</span>
          <button id="inspectAssetJsonBtn" class="btn btn-sm">Open in Drawer</button>
        </div>
        <pre class="json-pre font-mono-num">${esc(JSON.stringify(res, null, 2))}</pre>
      `;
      $('inspectAssetJsonBtn').onclick = () => openDrawer('Multi-Asset Research', path, res);
    } catch (err) {
      out.innerHTML = `<div class="empty-state" style="color:var(--warning);">${esc(err.message)} (${esc(path)})</div>`;
    }
  }

  async function runFxAnalysis() {
    const sym = ($('fxAnalysisSymbol').value || 'EUR/USD').trim().toUpperCase();
    const tf = $('fxAnalysisTf').value || '1h';
    const body = $('fxAnalysisBody');
    body.innerHTML = `<div class="empty-state">Running Forex Technical & Regime synthesis...</div>`;
    try {
      const res = await apiFetch(`/intelligence/forex/analysis?symbol=${encodeURIComponent(sym)}&timeframe=${encodeURIComponent(tf)}`);
      const t = res.technical_snapshot || {};
      const reg = res.regime_assessment || {};
      const fc = res.forecast || {};
      body.innerHTML = `
        <div class="kv-grid" style="grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:12px;">
          <div class="kv-box"><div class="kv-k">Market Regime</div><div class="kv-v text-gold">${esc(reg.market_regime || '--')}</div></div>
          <div class="kv-box"><div class="kv-k">Volatility</div><div class="kv-v">${esc(reg.volatility_regime || '--')}</div></div>
          <div class="kv-box"><div class="kv-k">RSI (14) / ATR</div><div class="kv-v font-mono-num">${esc(t.rsi_14 ?? '--')} / ${esc(t.atr_14 ?? '--')}</div></div>
          <div class="kv-box"><div class="kv-k">Advisory Direction</div><div class="kv-v font-mono-num">${esc(fc.predicted_direction || '--')} (${fc.confidence ? (toNum(fc.confidence) * 100).toFixed(0) + '%' : '--'})</div></div>
        </div>
        <button id="inspectFxAnalysisBtn" class="btn btn-sm">Inspect Full Technical &amp; Fundamental Payload</button>
      `;
      $('inspectFxAnalysisBtn').onclick = () => openDrawer(`Forex Analysis · ${sym}`, `${tf.toUpperCase()} Snapshot`, res);
    } catch (err) {
      body.innerHTML = `<div class="empty-state" style="color:var(--warning);">${esc(err.message)}</div>`;
    }
  }

  async function loadMacroData() {
    const ccy = $('macroCurrencyFilter').value;
    const range = pointInTimeWindow(14);
    const selectedCurrency = ccy || 'USD';
    const q = `?${queryString({ currency: ccy || null, start_utc: range.start, end_utc: range.end, as_of_utc: range.asOf })}`;
    const [cal, news, ctx] = await Promise.all([
      apiSafe(`/intelligence/calendar${q}`, { events: [] }),
      apiSafe(`/intelligence/news${q}`, { news: [] }),
      apiSafe(`/intelligence/macro-context?${queryString({ currency: selectedCurrency, as_of_utc: range.asOf })}`),
    ]);
    state.macroCalendar = cal?.events || [];
    state.macroNews = news?.news || [];
    $('macroSentimentBadge').textContent = ctx?.dominant_sentiment ? `Sentiment: ${ctx.dominant_sentiment}` : 'Sentiment: --';
    renderMacroTables();
  }

  async function loadLearningData() {
    state.modelCode = ($('learningModelInput').value || 'baseline_linear').trim();
    const mc = encodeURIComponent(state.modelCode);
    const [reg, evals, drift] = await Promise.all([
      apiSafe(`/learning/models/${mc}/registry`, { entries: [] }),
      apiSafe(`/learning/models/${mc}/evaluations`, { evaluations: [] }),
      apiSafe(`/learning/models/${mc}/drift`, { drift_events: [] }),
    ]);
    state.learningRegistry = reg?.entries || [];
    state.learningEvaluations = evals?.evaluations || [];
    state.learningDrift = drift?.drift_events || [];
    renderLearningAndConnectors();
  }

  async function runEmpiricalStudy() {
    const btn = $('runStudyBtn');
    btn.disabled = true;
    btn.textContent = 'Running...';
    try {
      const res = await fetch('/api/v1/controls/study/run', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || `HTTP ${res.status}`);
      renderStudy(data);
      showToast('Empirical study proofs verified', 'success');
      await loadAll();
    } catch (err) {
      showToast(`Study run failed: ${err.message}`, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Run Empirical Study';
    }
  }

  /* ------------------------------------------------------------------------
     Auth & 2-Step Kill Switch
     ------------------------------------------------------------------------ */
  function renderAuthStatus() {
    const lbl = $('authBtnLabel');
    if (state.auth?.authenticated && state.auth?.user) {
      lbl.textContent = state.auth.user.full_name || state.auth.user.email;
    } else {
      lbl.textContent = 'Sign In';
    }
  }

  function openKillSwitchModal() {
    const r = state.riskStatus || {};
    $('ksModalDbState').textContent = r.db_kill_switch ? 'ENGAGED (HALTED)' : 'OFF (ACTIVE)';
    $('ksModalEnvState').textContent = r.env_kill_switch ? 'ENGAGED (ENV LOCK)' : 'OFF';
    $('ksReasonInput').value = '';
    $('killSwitchModal').classList.add('open');
  }

  async function submitKillSwitch() {
    const reason = $('ksReasonInput').value.trim();
    if (!reason) {
      showToast('Audit reason is required to toggle Kill Switch', 'error');
      return;
    }
    const nextEnabled = !Boolean(state.riskStatus?.db_kill_switch);
    try {
      const res = await apiFetch('/controls/kill-switch', {
        method: 'POST',
        body: JSON.stringify({ enabled: nextEnabled, reason }),
      });
      $('killSwitchModal').classList.remove('open');
      showToast(`Kill switch ${res.emergency_kill_switch ? 'ENGAGED' : 'DISENGAGED'}`, res.emergency_kill_switch ? 'error' : 'success');
      state.riskStatus = await apiSafe('/risk/status', state.riskStatus);
      renderHealthAndSafety();
    } catch (err) {
      showToast(`Kill switch error: ${err.message}`, 'error');
    }
  }

  async function submitAuth() {
    const email = $('authEmail').value.trim();
    const password = $('authPassword').value;
    const fullName = $('authFullName').value.trim();
    const errEl = $('authErrorMsg');
    errEl.style.display = 'none';
    try {
      const path = state.authMode === 'register' ? '/auth/register' : '/auth/login';
      const body = state.authMode === 'register' ? { email, full_name: fullName, password } : { email, password };
      const res = await apiFetch(path, { method: 'POST', body: JSON.stringify(body) });
      state.auth = res;
      renderAuthStatus();
      $('authModal').classList.remove('open');
      showToast(`Signed in as ${res.user?.email || email}`, 'success');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.style.display = 'block';
    }
  }

  /* ------------------------------------------------------------------------
     Master Sync Pipeline
     ------------------------------------------------------------------------ */
  async function loadAll() {
    state.serviceIssues = [];
    const [auth, ready, live, riskStatus, readiness, demoIds, instruments, sources, connectors, study, strategies, backtests, intents, forecasts, cs, corr] = await Promise.all([
      apiSafe('/auth/me', { authenticated: false, user: null }),
      apiSafe('/health/ready'),
      apiSafe('/health/live'),
      apiSafe('/risk/status'),
      apiSafe('/governance/readiness'),
      apiSafe('/controls/demo-ids'),
      apiSafe('/instruments', { instruments: [] }),
      apiSafe('/market-data/sources', { sources: [] }),
      apiSafe('/controls/connectors', { connectors: [] }),
      apiSafe('/controls/study'),
      apiSafe('/strategies', { strategies: [] }),
      apiSafe('/backtests/runs', { runs: [] }),
      apiSafe('/strategies/intents?limit=15', { intents: [] }),
      apiSafe(`/intelligence/forecasts?${queryString({ symbol: 'FX:EURUSD', timeframe: '1h', ...(() => { const range = pointInTimeWindow(30); return { start_utc: range.start, end_utc: range.end, as_of_utc: range.asOf, limit: 15 }; })() })}`, { forecasts: [] }),
      apiSafe('/intelligence/forex/currency-strength'),
      apiSafe('/intelligence/forex/correlations?symbols=FX%3AEURUSD&symbols=FX%3AGBPUSD&symbols=FX%3AUSDJPY'),
    ]);

    state.auth = auth || { authenticated: false, user: null };
    state.health = ready || live;
    state.riskStatus = riskStatus;
    state.readiness = readiness;
    state.instruments = instruments?.instruments || [];
    state.dataSources = sources?.sources || [];
    state.connectors = connectors?.connectors || [];
    state.strategies = strategies?.strategies || [];
    state.backtests = backtests?.runs || [];
    state.signals = [...(intents?.intents || []), ...(forecasts?.forecasts || [])];
    state.currencyStrength = cs?.entries || [];
    state.correlations = corr;

    if (cs?.strongest_currency || cs?.weakest_currency) {
      $('csStrongestWeakest').textContent = `Strong: ${cs.strongest_currency || '--'} · Weak: ${cs.weakest_currency || '--'}`;
    }

    if (demoIds?.portfolio_id) {
      state.portfolioId = demoIds.portfolio_id;
      state.portfolioName = demoIds.portfolio_name || 'Paper Portfolio';
    }
    if (demoIds?.model_code) {
      state.modelCode = demoIds.model_code;
      $('learningModelInput').value = demoIds.model_code;
    }

    renderAuthStatus();
    renderHealthAndSafety();
    renderGates();
    renderStudy(study);
    renderInstrumentsAndTicker();
    renderSignalsTable();
    renderStrategiesAndBacktests();
    renderCurrencyStrengthAndCorrelations();

    // Load Portfolio-Scoped Endpoints
    if (state.portfolioId) {
      const pid = encodeURIComponent(state.portfolioId);
      const [summary, perf, pos, ledger, cb, rdec, orders, recons] = await Promise.all([
        apiSafe(`/portfolios/${pid}/summary`),
        apiSafe(`/portfolios/${pid}/performance`),
        apiSafe(`/portfolios/${pid}/positions`, { positions: [] }),
        apiSafe(`/portfolios/${pid}/ledger?limit=50`, { transactions: [] }),
        apiSafe(`/risk/portfolios/${pid}/circuit-breakers`),
        apiSafe(`/risk/portfolios/${pid}/decisions?limit=25`, { decisions: [] }),
        apiSafe(`/execution/portfolios/${pid}/orders?limit=25`, { orders: [] }),
        apiSafe(`/execution/portfolios/${pid}/reconciliations?limit=10`, { reconciliations: [] }),
      ]);

      state.summary = summary;
      state.performance = perf;
      state.positions = pos?.positions || [];
      state.ledger = ledger?.transactions || [];
      state.riskDecisions = rdec?.decisions || [];
      state.orders = orders?.orders || [];
      state.reconciliations = recons?.reconciliations || [];

      if (cb) {
        const ddPct = (toNum(cb.current_drawdown_ratio) * 100).toFixed(2);
        $('kpiDrawdown').textContent = `${ddPct}%`;
        $('kpiRiskScale').textContent = `${toNum(cb.risk_scale_factor || 1).toFixed(2)}x`;
        $('kpiHwm').textContent = fmtMoney(cb.high_water_mark_base, summary?.base_currency || 'USD');
        const tag = $('kpiBreakerTag');
        tag.textContent = cb.is_halted ? 'HALTED' : cb.is_warning ? 'WARNING' : 'ACTIVE';
        tag.className = `tag font-mono-num ${cb.is_halted ? 'tag-unavail' : cb.is_warning ? 'tag-sim' : 'tag-live'}`;
      }
    }

    state.lastSyncedAt = new Date().toISOString();
    renderHealthAndSafety();
    renderPortfolioCommand();
    renderPositionsTable();
    renderPortfolioRiskAndLedger();

    await Promise.all([loadMarketBars(), loadMacroData(), loadLearningData()]);
    runMonteCarlo();
  }

  /* ------------------------------------------------------------------------
     Event Wiring
     ------------------------------------------------------------------------ */
  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.onclick = () => switchView(btn.dataset.view);
    });

    $('collapseSidebarBtn').onclick = () => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      applySidebar();
    };
    $('openMobileSidebarBtn').onclick = () => {
      $('sidebar').classList.add('mobile-open');
      $('mobileBackdrop').classList.add('open');
    };
    $('closeMobileSidebarBtn').onclick = () => {
      $('sidebar').classList.remove('mobile-open');
      $('mobileBackdrop').classList.remove('open');
    };
    $('mobileBackdrop').onclick = () => {
      $('sidebar').classList.remove('mobile-open');
      $('mobileBackdrop').classList.remove('open');
    };

    $('themeToggleBtn').onclick = () => applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    $('syncAllBtn').onclick = () => { showToast('Syncing live backend...'); loadAll(); };
    $('runStudyBtn').onclick = runEmpiricalStudy;

    // Drawer
    $('drawerCloseBtn').onclick = closeDrawer;
    $('drawerBackdrop').onclick = closeDrawer;
    $('drawerCopyBtn').onclick = () => copyText(JSON.stringify(state.drawerPayload, null, 2), 'Payload JSON');

    // Command Palette (⌘K)
    $('openCmdPaletteBtn').onclick = openCmdPalette;
    $('cmdModal').onclick = (e) => { if (e.target === $('cmdModal')) closeCmdPalette(); };
    $('cmdInput').oninput = () => { state.cmdIndex = 0; renderCmdPalette(); };
    $('cmdInput').onkeydown = (e) => {
      const items = getCommandItems($('cmdInput').value);
      if (e.key === 'ArrowDown') { e.preventDefault(); state.cmdIndex = (state.cmdIndex + 1) % Math.max(1, items.length); renderCmdPalette(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); state.cmdIndex = (state.cmdIndex - 1 + items.length) % Math.max(1, items.length); renderCmdPalette(); }
      else if (e.key === 'Enter' && items[state.cmdIndex]) { e.preventDefault(); closeCmdPalette(); items[state.cmdIndex].run(); }
    };

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCmdPalette();
      } else if (e.key === 'Escape') {
        closeCmdPalette();
        closeDrawer();
        $('killSwitchModal').classList.remove('open');
        $('authModal').classList.remove('open');
      }
    });

    // Positions Search, Density, Sort, Export
    $('cmdPosSearch').oninput = (e) => { state.posSearch = e.target.value; renderPositionsTable(); };
    $('cmdDensityBtn').onclick = () => {
      state.compactTables = !state.compactTables;
      $('cmdPositionsTable').classList.toggle('compact', state.compactTables);
      $('cmdDensityBtn').textContent = state.compactTables ? 'Comfortable' : 'Compact';
    };
    $('cmdExportPosBtn').onclick = () => exportCsv('fxe_positions.csv', state.positions);
    $('cmdPositionsTable').querySelectorAll('th.sortable').forEach((th) => {
      th.onclick = () => {
        const key = th.dataset.sort;
        if (state.posSort.key !== key) state.posSort = { key, dir: 1 };
        else state.posSort.dir = state.posSort.dir === 1 ? -1 : state.posSort.dir === -1 ? 0 : 1;
        renderPositionsTable();
      };
    });

    // Markets controls
    $('mktSymbolSelect').onchange = (e) => { state.activeSymbol = e.target.value; loadMarketBars(); };
    $('mktReloadBarsBtn').onclick = loadMarketBars;
    $('mktTimeframePills').querySelectorAll('.pill-btn').forEach((btn) => {
      btn.onclick = () => {
        $('mktTimeframePills').querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.activeTimeframe = btn.dataset.tf;
        loadMarketBars();
      };
    });
    $('instClassFilter').querySelectorAll('.pill-btn').forEach((btn) => {
      btn.onclick = () => {
        $('instClassFilter').querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.instFilterClass = btn.dataset.class;
        renderInstrumentsAndTicker();
      };
    });
    $('instSearch').oninput = (e) => { state.instSearch = e.target.value; renderInstrumentsAndTicker(); };
    $('exportInstBtn').onclick = () => exportCsv('fxe_instruments.csv', state.instruments);
    $('runAssetQueryBtn').onclick = runAssetWorkbench;

    // Intelligence
    $('runFxAnalysisBtn').onclick = runFxAnalysis;
    $('macroCurrencyFilter').onchange = loadMacroData;

    // Monte Carlo Simulator
    ['simCap', 'simRisk', 'simWin', 'simRr', 'simTrades'].forEach((id) => {
      $(id).oninput = runMonteCarlo;
    });
    $('rerunSimBtn').onclick = runMonteCarlo;
    $('exportBacktestsBtn').onclick = () => exportCsv('fxe_backtests.csv', state.backtests);

    // Ledger & Learning
    $('ledgerSearch').oninput = (e) => { state.ledgerSearch = e.target.value; renderPortfolioRiskAndLedger(); };
    $('exportLedgerBtn').onclick = () => exportCsv('fxe_ledger.csv', state.ledger);
    $('loadLearningBtn').onclick = loadLearningData;

    // Kill Switch Modal
    $('openKillSwitchBtn').onclick = openKillSwitchModal;
    $('closeKillModalBtn').onclick = () => $('killSwitchModal').classList.remove('open');
    $('cancelKillModalBtn').onclick = () => $('killSwitchModal').classList.remove('open');
    $('confirmKillSwitchBtn').onclick = submitKillSwitch;

    // Auth Modal
    $('authActionBtn').onclick = async () => {
      if (state.auth?.authenticated) {
        await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
        state.auth = { authenticated: false, user: null };
        renderAuthStatus();
        showToast('Signed out', 'info');
      } else {
        $('authModal').classList.add('open');
      }
    };
    $('closeAuthModalBtn').onclick = () => $('authModal').classList.remove('open');
    $('cancelAuthModalBtn').onclick = () => $('authModal').classList.remove('open');
    $('authTabLogin').onclick = () => {
      state.authMode = 'login';
      $('authTabLogin').classList.add('active');
      $('authTabRegister').classList.remove('active');
      $('authFullNameWrap').style.display = 'none';
      $('submitAuthBtn').textContent = 'Sign In';
    };
    $('authTabRegister').onclick = () => {
      state.authMode = 'register';
      $('authTabRegister').classList.add('active');
      $('authTabLogin').classList.remove('active');
      $('authFullNameWrap').style.display = 'block';
      $('submitAuthBtn').textContent = 'Create Account';
    };
    $('submitAuthBtn').onclick = submitAuth;

    window.addEventListener('resize', () => redrawVisibleCharts());
  }

  window.FXApp = {
    switchView,
    inspectPortfolioSummary: () => {
      if (state.summary) openDrawer('Portfolio Summary', state.summary.name, state.summary);
      else showToast('No portfolio summary loaded yet', 'error');
    },
  };

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(state.theme);
    applySidebar();
    bindEvents();
    loadAll();
  });
})();
