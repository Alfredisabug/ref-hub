import { TECHNIQUES } from './techniques.js';

export class GuideController {
  constructor(onGoPractice) {
    this.onGoPractice = onGoPractice;
    this.filter = 'all';
    this.selectedId = TECHNIQUES[1].id; // Default to Optimal Drift
    this.isPlaying = true;
    this.speed = 1;
    this.elapsedMs = 0;
    this.lastFrame = performance.now();

    this.listEl = document.getElementById('tech-list');
    this.filtersEl = document.getElementById('tech-filters');
    this.badgesEl = document.getElementById('detail-badges');
    this.titleEl = document.getElementById('detail-title');
    this.subtitleEl = document.getElementById('detail-subtitle');
    this.stepsEl = document.getElementById('detail-steps');
    this.timelineEl = document.getElementById('guide-timeline');
    this.clockEl = document.getElementById('timeline-clock');
    this.tipsEl = document.getElementById('detail-tips');
    this.mistakesEl = document.getElementById('detail-mistakes');
    this.playBtn = document.getElementById('guide-play-btn');
    this.speedSelect = document.getElementById('guide-speed');
    this.goPracticeBtn = document.getElementById('btn-go-practice');

    this.canvas = document.getElementById('guide-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.bindEvents();
    this.renderList();
    this.renderDetail();
    this.loop();
  }

  bindEvents() {
    this.filtersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill');
      if (!btn) return;
      this.filter = btn.dataset.filter;
      this.filtersEl.querySelectorAll('.pill').forEach((p) => p.classList.toggle('active', p === btn));
      this.renderList();
    });

    this.playBtn.addEventListener('click', () => {
      this.isPlaying = !this.isPlaying;
      this.playBtn.textContent = this.isPlaying ? '⏸ 暫停' : '▶ 播放';
    });

    this.speedSelect.addEventListener('change', (e) => {
      this.speed = parseFloat(e.target.value);
    });

    this.goPracticeBtn.addEventListener('click', () => {
      if (this.onGoPractice) this.onGoPractice(this.selectedId);
    });
  }

  get currentTech() {
    return TECHNIQUES.find((t) => t.id === this.selectedId) || TECHNIQUES[0];
  }

  renderList() {
    const items = TECHNIQUES.filter((t) => this.filter === 'all' || t.category === this.filter);
    this.listEl.innerHTML = '';

    items.forEach((tech) => {
      const btn = document.createElement('button');
      btn.className = `tech-item ${tech.id === this.selectedId ? 'active' : ''}`;
      const stars = '★'.repeat(tech.stars) + '☆'.repeat(3 - tech.stars);
      btn.innerHTML = `
        <div class="tech-item-top">
          <span class="tech-item-name">${tech.name}</span>
          <span class="tech-stars">${stars}</span>
        </div>
        <div class="tech-item-desc">${tech.shortDesc}</div>
      `;
      btn.addEventListener('click', () => {
        this.selectedId = tech.id;
        this.elapsedMs = 0;
        this.renderList();
        this.renderDetail();
      });
      this.listEl.appendChild(btn);
    });
  }

  renderDetail() {
    const tech = this.currentTech;
    const stars = '★'.repeat(tech.stars) + '☆'.repeat(3 - tech.stars);
    this.badgesEl.innerHTML = `
      <span class="badge cat">${tech.categoryLabel}</span>
      <span class="badge diff">難度 ${stars}</span>
      <span class="badge cat">${tech.englishName}</span>
    `;
    this.titleEl.textContent = tech.name;
    this.subtitleEl.textContent = tech.subtitle;

    // Steps
    this.stepsEl.innerHTML = '';
    tech.steps.forEach((s, idx) => {
      const row = document.createElement('div');
      row.className = 'step-row';
      row.dataset.index = idx;
      row.innerHTML = `
        <div class="step-num">${idx + 1}</div>
        <div class="step-text">
          <div class="step-keys">${s.keys}</div>
          <div><strong>${s.title}</strong> — ${s.desc}</div>
        </div>
      `;
      this.stepsEl.appendChild(row);
    });

    // Timeline Lanes (group by label)
    const lanes = new Map();
    tech.timeline.forEach((item) => {
      if (!lanes.has(item.label)) lanes.set(item.label, []);
      lanes.get(item.label).push(item);
    });

    this.timelineEl.innerHTML = '';
    lanes.forEach((bars, label) => {
      const row = document.createElement('div');
      row.className = 'tl-row';
      const barsHtml = bars
        .map((b) => {
          const leftPct = (b.startMs / tech.durationMs) * 100;
          const widthPct = ((b.endMs - b.startMs) / tech.durationMs) * 100;
          return `<div class="tl-bar ${b.type}" style="left:${leftPct}%;width:${widthPct}%"></div>`;
        })
        .join('');

      row.innerHTML = `
        <div class="tl-key">${label}</div>
        <div class="tl-lane">
          ${barsHtml}
          <div class="tl-playhead" style="left:0%"></div>
        </div>
      `;
      this.timelineEl.appendChild(row);
    });

    // Tips & Mistakes
    this.tipsEl.innerHTML = tech.tips.map((t) => `<li>${t}</li>`).join('');
    this.mistakesEl.innerHTML = tech.mistakes.map((m) => `<li>${m}</li>`).join('');
  }

  loop() {
    const now = performance.now();
    const dt = Math.min(now - this.lastFrame, 50);
    this.lastFrame = now;

    const tech = this.currentTech;
    if (this.isPlaying) {
      this.elapsedMs = (this.elapsedMs + dt * this.speed) % tech.durationMs;
    }

    this.updateActiveIndicators(tech);
    this.drawCanvas(tech, this.elapsedMs / tech.durationMs);

    requestAnimationFrame(() => this.loop());
  }

  updateActiveIndicators(tech) {
    const pct = (this.elapsedMs / tech.durationMs) * 100;
    this.clockEl.textContent = `${Math.round(this.elapsedMs)} / ${tech.durationMs} ms`;

    this.timelineEl.querySelectorAll('.tl-playhead').forEach((ph) => {
      ph.style.left = `${pct}%`;
    });

    const stepRows = this.stepsEl.querySelectorAll('.step-row');
    tech.steps.forEach((s, idx) => {
      const active = this.elapsedMs >= s.startMs && this.elapsedMs < s.endMs;
      if (stepRows[idx]) stepRows[idx].classList.toggle('active', active);
    });
  }

  drawCanvas(tech, t) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle track grid
    ctx.strokeStyle = 'rgba(51, 72, 107, 0.25)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // Draw road & path based on pathType
    const pt = tech.pathType;
    let x, y, heading, slipAngle = 0, isDrifting = false, isBoosting = false;

    if (pt === 'straight' || pt === 'tap') {
      // Road corridor
      ctx.fillStyle = '#141d2e';
      ctx.fillRect(0, 95, w, 80);
      ctx.strokeStyle = '#33486b';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 95); ctx.lineTo(w, 95); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 175); ctx.lineTo(w, 175); ctx.stroke();

      x = 40 + t * (w - 80);
      y = pt === 'tap' && t > 0.15 && t < 0.55 ? 135 + Math.sin(((t - 0.15) / 0.4) * Math.PI) * 14 : 135;
      heading = 0;
      if (pt === 'tap' && t > 0.15 && t < 0.45) {
        isDrifting = true;
        slipAngle = 0.35;
      }
      if ((pt === 'straight' && t > 0.4) || (pt === 'tap' && t > 0.58)) {
        isBoosting = true;
      }
    } else if (pt === 'cutting') {
      // Straight road for cutting double drift
      ctx.fillStyle = '#141d2e';
      ctx.fillRect(0, 85, w, 100);
      ctx.strokeStyle = '#33486b';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 85); ctx.lineTo(w, 85); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 185); ctx.lineTo(w, 185); ctx.stroke();

      x = 40 + t * (w - 80);
      y = 135 + (t > 0.12 && t < 0.5 ? Math.sin(((t - 0.12) / 0.38) * Math.PI) * 18 : 0);
      heading = 0;
      if (t > 0.12 && t < 0.42) {
        isDrifting = true;
        slipAngle = t < 0.28 ? 0.42 : -0.22;
      }
      if (t > 0.45) isBoosting = true;
    } else {
      // 90-degree / sweeping right turn road
      ctx.strokeStyle = '#141d2e';
      ctx.lineWidth = 92;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(45, 225);
      ctx.lineTo(190, 225);
      ctx.quadraticCurveTo(335, 225, 335, 80);
      ctx.lineTo(335, 25);
      ctx.stroke();

      // Ideal cyan racing line
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(45, 225);
      ctx.lineTo(185, 225);
      ctx.quadraticCurveTo(335, 225, 335, 80);
      ctx.lineTo(335, 25);
      ctx.stroke();
      ctx.setLineDash([]);

      // Quadratic Bezier interpolation for kart position
      if (t < 0.22) {
        const u = t / 0.22;
        x = 45 + u * 140;
        y = 225;
        heading = 0;
      } else if (t < 0.78) {
        const u = (t - 0.22) / 0.56;
        const inv = 1 - u;
        x = inv * inv * 185 + 2 * inv * u * 335 + u * u * 335;
        y = inv * inv * 225 + 2 * inv * u * 225 + u * u * 80;
        const dx = 2 * inv * (335 - 185) + 2 * u * (335 - 335);
        const dy = 2 * inv * (225 - 225) + 2 * u * (80 - 225);
        heading = Math.atan2(dy, dx);
        isDrifting = true;
        if (pt === 'chain') {
          slipAngle = -0.38 - Math.sin(u * Math.PI * 3) * 0.16;
          isBoosting = u > 0.35;
        } else if (pt === 'drag') {
          slipAngle = -0.48;
          isBoosting = true;
        } else {
          slipAngle = -0.42 * Math.sin(u * Math.PI);
        }
      } else {
        const u = (t - 0.78) / 0.22;
        x = 335;
        y = 80 - u * 55;
        heading = -Math.PI / 2;
        isBoosting = true;
      }
    }

    // Draw skidmark hint if drifting
    if (isDrifting) {
      ctx.fillStyle = 'rgba(255, 179, 0, 0.7)';
      ctx.beginPath();
      ctx.arc(x - Math.cos(heading) * 12, y - Math.sin(heading) * 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw Kart
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading + slipAngle);

    // Boost flame
    if (isBoosting) {
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.moveTo(-16, -5);
      ctx.lineTo(-34 - Math.random() * 8, 0);
      ctx.lineTo(-16, 5);
      ctx.closePath();
      ctx.fill();
    }

    // Kart body
    ctx.fillStyle = '#eef4ff';
    ctx.strokeStyle = isDrifting ? '#ffb300' : '#00e5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-14, -9, 28, 18, 4);
    ctx.fill();
    ctx.stroke();

    // Nose cone
    ctx.fillStyle = '#ff3b5c';
    ctx.fillRect(8, -5, 6, 10);

    ctx.restore();
  }
}
