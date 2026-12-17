import { TECHNIQUES } from './techniques.js';
import { KEY_DISPLAY } from './keyboard.js';
import { sound } from './audio.js';

const LANES = [
  { key: 'ArrowUp', label: '↑ 油門', color: '#38bdf8' },
  { key: 'ArrowRight', label: '→ 右轉', color: '#ffb300' },
  { key: 'ArrowLeft', label: '← 左轉', color: '#fb923c' },
  { key: 'Shift', label: 'Shift 甩尾', color: '#ff3b5c' },
  { key: 'Control', label: 'Ctrl 氮氣', color: '#a855f7' }
];

export class TrainerController {
  constructor(keyboardTracker) {
    this.kb = keyboardTracker;
    this.isActiveTab = false;
    this.running = false;
    this.selectedTechId = 'optimal-drift';
    this.speed = 1;
    this.direction = 'right';

    this.notes = [];
    this.startTime = 0;
    this.cycleLengthMs = 2600;
    this.nextCycleIndex = 0;
    this.lastBeatTick = -1;

    this.combo = 0;
    this.counts = { perfect: 0, good: 0, miss: 0 };
    this.verdictText = 'READY';
    this.verdictClass = 'verdict-idle';
    this.judgeFlashes = [];

    // Free-form key press duration log
    this.downTimestamps = new Map();
    this.logChips = [];

    // DOM
    this.techSelect = document.getElementById('trainer-tech-select');
    this.speedSelect = document.getElementById('trainer-speed-select');
    this.dirSelect = document.getElementById('trainer-dir-select');
    this.startBtn = document.getElementById('trainer-start-btn');
    this.stopBtn = document.getElementById('trainer-stop-btn');
    this.verdictEl = document.getElementById('trainer-verdict');
    this.comboEl = document.getElementById('trainer-combo');
    this.accuracyEl = document.getElementById('trainer-accuracy');
    this.countsEl = document.getElementById('trainer-counts');
    this.hintEl = document.getElementById('trainer-hint-text');
    this.logEl = document.getElementById('trainer-key-log');

    this.canvas = document.getElementById('trainer-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.populateSelect();
    this.bindEvents();
    this.loop();
  }

  populateSelect() {
    this.techSelect.innerHTML = TECHNIQUES.map(
      (t) => `<option value="${t.id}">${t.name} (${t.englishName})</option>`
    ).join('');
    this.techSelect.value = this.selectedTechId;
  }

  selectTechnique(techId) {
    this.selectedTechId = techId;
    this.techSelect.value = techId;
    if (this.running) {
      this.stop();
      this.start();
    }
  }

  bindEvents() {
    this.techSelect.addEventListener('change', (e) => {
      this.selectedTechId = e.target.value;
      if (this.running) {
        this.stop();
        this.start();
      }
    });

    this.speedSelect.addEventListener('change', (e) => {
      this.speed = parseFloat(e.target.value);
      if (this.running) {
        this.stop();
        this.start();
      }
    });

    this.dirSelect.addEventListener('change', (e) => {
      this.direction = e.target.value;
      if (this.running) {
        this.stop();
        this.start();
      }
    });

    this.startBtn.addEventListener('click', () => this.start());
    this.stopBtn.addEventListener('click', () => this.stop());

    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space' && this.isActiveTab) {
        e.preventDefault();
        if (this.running) this.stop();
        else this.start();
      }
    });

    this.kb.subscribe((type, key, now) => {
      if (!this.isActiveTab) return;

      if (type === 'down') {
        this.downTimestamps.set(key, now);
        if (this.running) {
          this.judgeKeyDown(key, now);
        }
      } else if (type === 'up') {
        const downAt = this.downTimestamps.get(key);
        if (downAt) {
          const dur = Math.round(now - downAt);
          this.downTimestamps.delete(key);
          this.pushKeyLog(key, dur);
        }
      }
    });
  }

  pushKeyLog(key, durationMs) {
    const label = KEY_DISPLAY[key] || key;
    this.logChips.unshift(`${label} ${durationMs}ms`);
    if (this.logChips.length > 14) this.logChips.pop();
    this.logEl.innerHTML = this.logChips
      .map((txt) => `<span class="log-chip">${txt}</span>`)
      .join('');
  }

  get currentTech() {
    return TECHNIQUES.find((t) => t.id === this.selectedTechId) || TECHNIQUES[0];
  }

  mirrorKey(key) {
    if (this.direction === 'right') return key;
    if (key === 'ArrowRight') return 'ArrowLeft';
    if (key === 'ArrowLeft') return 'ArrowRight';
    return key;
  }

  start() {
    const tech = this.currentTech;
    this.running = true;
    this.notes = [];
    this.combo = 0;
    this.counts = { perfect: 0, good: 0, miss: 0 };
    this.setVerdict('READY!', 'verdict-idle');
    this.updateStats();

    this.startTime = performance.now();
    this.cycleLengthMs = (tech.durationMs + 950) / this.speed;
    this.nextCycleIndex = 0;
    this.lastBeatTick = -1;

    this.spawnCycle(0);
    this.spawnCycle(1);
    this.nextCycleIndex = 2;

    this.startBtn.disabled = true;
    this.stopBtn.disabled = false;
    this.hintEl.textContent = `練習中：${tech.name} (${this.speed}x) — 按 Space 停止`;
    sound.ensureContext();
  }

  stop() {
    this.running = false;
    this.notes = [];
    this.startBtn.disabled = false;
    this.stopBtn.disabled = true;
    this.hintEl.textContent = '按 Space 或點擊「開始節奏挑戰」';
  }

  spawnCycle(cycleIdx) {
    const tech = this.currentTech;
    const leadIn = 1300;
    const cycleStart = this.startTime + leadIn + cycleIdx * this.cycleLengthMs;

    tech.timeline.forEach((item) => {
      const noteStart = cycleStart + item.startMs / this.speed;
      const noteEnd = cycleStart + item.endMs / this.speed;
      this.notes.push({
        key: this.mirrorKey(item.key),
        startTime: noteStart,
        endTime: noteEnd,
        hit: false,
        missed: false
      });
    });
  }

  judgeKeyDown(key, now) {
    const perfectWin = 95;
    const goodWin = 185;

    // Find earliest unhit, unmissed note for this key within window
    let target = null;
    let bestDiff = Infinity;

    for (const n of this.notes) {
      if (n.key !== key || n.hit || n.missed) continue;
      const diff = Math.abs(now - n.startTime);
      if (diff <= goodWin && diff < bestDiff) {
        bestDiff = diff;
        target = n;
      }
    }

    if (!target) return;

    target.hit = true;
    const laneIdx = LANES.findIndex((l) => l.key === key);

    if (bestDiff <= perfectWin) {
      this.counts.perfect++;
      this.combo++;
      this.setVerdict('PERFECT!', 'verdict-perfect');
      sound.perfect();
      this.addFlash(laneIdx, '#00e5ff');
    } else {
      this.counts.good++;
      this.combo++;
      this.setVerdict('GOOD', 'verdict-good');
      sound.good();
      this.addFlash(laneIdx, '#00e676');
    }

    this.updateStats();
  }

  addFlash(laneIdx, color) {
    if (laneIdx < 0) return;
    this.judgeFlashes.push({ laneIdx, color, alpha: 1 });
  }

  setVerdict(text, cls) {
    this.verdictText = text;
    this.verdictClass = cls;
    this.verdictEl.textContent = text;
    this.verdictEl.className = `stat-value ${cls}`;
  }

  updateStats() {
    this.comboEl.textContent = this.combo;
    const total = this.counts.perfect + this.counts.good + this.counts.miss;
    const acc = total === 0 ? 100 : Math.round(((this.counts.perfect + this.counts.good * 0.7) / total) * 100);
    this.accuracyEl.textContent = `${acc}%`;
    this.countsEl.textContent = `${this.counts.perfect} / ${this.counts.good} / ${this.counts.miss}`;
  }

  loop() {
    const now = performance.now();

    if (this.running) {
      const elapsed = now - this.startTime;
      const currentCycle = Math.floor(elapsed / this.cycleLengthMs);
      if (currentCycle + 2 > this.nextCycleIndex) {
        this.spawnCycle(this.nextCycleIndex++);
      }

      // Metronome tick every 500ms
      const beat = Math.floor(elapsed / 500);
      if (beat !== this.lastBeatTick) {
        this.lastBeatTick = beat;
        sound.tick();
      }

      // Check missed notes
      for (const n of this.notes) {
        if (!n.hit && !n.missed && now - n.startTime > 195) {
          n.missed = true;
          this.counts.miss++;
          this.combo = 0;
          this.setVerdict('MISS', 'verdict-miss');
          sound.miss();
          this.updateStats();
        }
      }

      // Prune old notes
      this.notes = this.notes.filter((n) => now - n.endTime < 1500);
    }

    this.drawCanvas(now);
    requestAnimationFrame(() => this.loop());
  }

  drawCanvas(now) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    const laneHeight = h / LANES.length;
    const judgeX = 160;
    const pxPerMs = 0.32 * this.speed;

    // Draw lanes
    LANES.forEach((lane, i) => {
      const y = i * laneHeight;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(15, 22, 35, 0.7)' : 'rgba(21, 31, 48, 0.55)';
      ctx.fillRect(0, y, w, laneHeight);

      ctx.strokeStyle = 'rgba(51, 72, 107, 0.4)';
      ctx.beginPath(); ctx.moveTo(0, y + laneHeight); ctx.lineTo(w, y + laneHeight); ctx.stroke();

      // Left label box
      ctx.fillStyle = '#0c121e';
      ctx.fillRect(0, y, 118, laneHeight - 1);
      ctx.fillStyle = this.kb.pressed.has(lane.key) ? lane.color : '#cbd5e1';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(lane.label, 106, y + laneHeight / 2);

      // Judge receptor circle
      ctx.strokeStyle = this.kb.pressed.has(lane.key) ? '#ffffff' : lane.color;
      ctx.lineWidth = this.kb.pressed.has(lane.key) ? 3 : 1.5;
      ctx.beginPath();
      ctx.arc(judgeX, y + laneHeight / 2, 15, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Judge Line
    const pulse = !this.running ? 0.45 + 0.35 * Math.sin(now * 0.005) : 0.7;
    ctx.strokeStyle = `rgba(0, 229, 255, ${pulse})`;
    ctx.lineWidth = !this.running ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(judgeX, 0); ctx.lineTo(judgeX, h); ctx.stroke();

    if (!this.running) {
      ctx.fillStyle = 'rgba(238, 244, 255, 0.85)';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('按 Space 或點擊「▶ 開始節奏挑戰」啟動音遊判定條', w / 2 + 50, h / 2);
    }

    // Judge Flashes
    for (let i = this.judgeFlashes.length - 1; i >= 0; i--) {
      const f = this.judgeFlashes[i];
      const cy = f.laneIdx * laneHeight + laneHeight / 2;
      ctx.fillStyle = f.color;
      ctx.globalAlpha = f.alpha * 0.5;
      ctx.beginPath();
      ctx.arc(judgeX, cy, 24 + (1 - f.alpha) * 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      f.alpha -= 0.06;
      if (f.alpha <= 0) this.judgeFlashes.splice(i, 1);
    }

    // Draw Notes
    this.notes.forEach((n) => {
      const laneIdx = LANES.findIndex((l) => l.key === n.key);
      if (laneIdx < 0) return;
      const lane = LANES[laneIdx];
      const cy = laneIdx * laneHeight + laneHeight / 2;

      const xStart = judgeX + (n.startTime - now) * pxPerMs;
      const xEnd = judgeX + (n.endTime - now) * pxPerMs;
      const barWidth = Math.max(22, xEnd - xStart);

      if (xStart > w + 40 || xStart + barWidth < 120) return;

      ctx.globalAlpha = n.missed ? 0.25 : n.hit ? 0.95 : 0.85;
      ctx.fillStyle = n.hit ? '#00e676' : lane.color;
      ctx.beginPath();
      ctx.roundRect(xStart, cy - 12, barWidth, 24, 6);
      ctx.fill();

      // Head marker
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(xStart, cy - 12, 8, 24, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
    });
  }
}
