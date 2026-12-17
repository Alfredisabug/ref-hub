import { sound } from './audio.js';

let THREE = null;

export class Kart3DLab {
  constructor(keyboardTracker) {
    this.kb = keyboardTracker;
    this.isActiveTab = false;
    this.initialized = false;

    this.container = document.getElementById('lab3d-container');
    this.trackSelect = document.getElementById('lab3d-track-select');
    this.camSelect = document.getElementById('lab3d-cam-select');
    this.resetBtn = document.getElementById('lab3d-reset-btn');

    this.hudSpeed = document.getElementById('hud-speed');
    this.hudDrift = document.getElementById('hud-drift-state');
    this.hudBoost = document.getElementById('hud-boost-badge');
    this.hudCharge = document.getElementById('hud-charge-fill');
    this.hudSlots = document.getElementById('hud-nitro-slots');

    this.camMode = 'chase';
    this.trackType = 'hairpin';

    // Vehicle physics state
    this.state = {
      x: 0,
      z: 0,
      heading: 0,       // velocity direction (rad, 0 = -Z)
      slipAngle: 0,     // visual yaw offset during drift
      speed: 0,         // units/sec
      isDrifting: false,
      driftDir: 0,
      canMiniBoostUntil: 0,
      upReleasedDuringWindow: false,
      miniBoostUntil: 0,
      nitroUntil: 0,
      charge: 0,        // 0..100
      n2oCards: 1       // start with 1 N2O card so user can test Drag Drift right away!
    };

    this.skidMeshes = [];
    this.skidPoints = [];
    this.lastSkidTime = 0;
    this.trackGroup = null;
    this.fallback2D = false;

    this.bindEvents();
  }

  bindEvents() {
    this.trackSelect.addEventListener('change', (e) => {
      this.trackType = e.target.value;
      if (this.initialized) {
        this.buildTrack();
        this.resetKart();
      }
    });

    this.camSelect.addEventListener('change', (e) => {
      this.camMode = e.target.value;
    });

    this.resetBtn.addEventListener('click', () => this.resetKart());

    this.kb.subscribe((type, key, now) => {
      if (!this.isActiveTab || !this.initialized) return;

      if (type === 'down') {
        if (key === 'r') {
          this.resetKart();
        } else if (key === 'Control') {
          this.triggerNitro(now);
        } else if (key === 'ArrowUp') {
          if (this.state.upReleasedDuringWindow && now < this.state.canMiniBoostUntil) {
            this.state.miniBoostUntil = now + 750;
            this.state.upReleasedDuringWindow = false;
            this.state.canMiniBoostUntil = 0;
            sound.boost();
          }
        }
      } else if (type === 'up') {
        if (key === 'ArrowUp' && now < this.state.canMiniBoostUntil) {
          this.state.upReleasedDuringWindow = true;
        }
      }
    });
  }

  async activate() {
    this.isActiveTab = true;
    if (!this.initialized && !this.initializing) {
      await this.initThree();
    } else if (this.initialized) {
      this.onResize();
    }
  }

  deactivate() {
    this.isActiveTab = false;
  }

  async initThree() {
    this.initializing = true;
    try {
      if (!THREE) {
        THREE = await import('https://unpkg.com/three@0.169.0/build/three.module.js');
      }
    } catch (err) {
      this.initFallback2D('無法載入 Three.js CDN，已自動切換 2D 俯視練習模式');
      return;
    }

    const width = this.container.clientWidth || 900;
    const height = this.container.clientHeight || 460;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060a12);
    this.scene.fog = new THREE.FogExp2(0x060a12, 0.0045);

    this.camera = new THREE.PerspectiveCamera(62, width / height, 0.5, 500);
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch (err) {
      this.initFallback2D('WebGL 未啟用，已自動切換 2D 俯視練習模式');
      return;
    }

    this.initialized = true;
    this.initializing = false;
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // Lights
    const ambient = new THREE.AmbientLight(0xb8d4ff, 0.75);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(40, 80, 30);
    this.scene.add(dirLight);

    // Ground Grid
    const grid = new THREE.GridHelper(400, 80, 0x1e3a5f, 0x0f1a2b);
    this.scene.add(grid);

    this.buildKart();
    this.buildTrack();
    this.resetKart();

    window.addEventListener('resize', () => this.onResize());
    this.lastTime = performance.now();
    this.loop();
  }

  initFallback2D(noticeText) {
    this.fallback2D = true;
    this.initialized = true;
    this.initializing = false;

    const width = this.container.clientWidth || 900;
    const height = this.container.clientHeight || 460;
    this.container.innerHTML = '';

    this.canvas2d = document.createElement('canvas');
    this.canvas2d.width = width;
    this.canvas2d.height = height;
    this.canvas2d.style.display = 'block';
    this.canvas2d.style.width = '100%';
    this.canvas2d.style.height = '100%';
    this.ctx2d = this.canvas2d.getContext('2d');
    this.container.appendChild(this.canvas2d);

    const badge = document.createElement('div');
    badge.style.cssText = 'position:absolute;top:12px;right:12px;background:rgba(255,179,0,0.16);border:1px solid #ffb300;color:#ffb300;padding:4px 10px;border-radius:6px;font-size:12px;font-weight:700;pointer-events:none;';
    badge.textContent = noticeText;
    this.container.appendChild(badge);

    this.resetKart();
    window.addEventListener('resize', () => this.onResize());
    this.lastTime = performance.now();
    this.loop();
  }

  onResize() {
    if (!this.initialized || !this.container) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w === 0 || h === 0) return;
    if (this.fallback2D) {
      this.canvas2d.width = w;
      this.canvas2d.height = h;
      return;
    }
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  buildKart() {
    this.kartGroup = new THREE.Group();

    // Main chassis
    const bodyGeo = new THREE.BoxGeometry(2.1, 0.65, 3.6);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xeef4ff, roughness: 0.3, metalness: 0.4 });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.y = 0.65;
    this.kartGroup.add(body);

    // Nose cone (red arcade accent)
    const noseGeo = new THREE.BoxGeometry(1.5, 0.45, 1.0);
    const noseMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, roughness: 0.3 });
    const nose = new THREE.Mesh(noseGeo, noseMat);
    nose.position.set(0, 0.58, -1.9);
    this.kartGroup.add(nose);

    // Rear spoiler
    const wingGeo = new THREE.BoxGeometry(2.3, 0.15, 0.65);
    const wingMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, emissive: 0x004466 });
    const wing = new THREE.Mesh(wingGeo, wingMat);
    wing.position.set(0, 1.25, 1.5);
    this.kartGroup.add(wing);

    // 4 Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.38, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
    const wheelPos = [
      [-1.15, 0.45, -1.2],
      [1.15, 0.45, -1.2],
      [-1.2, 0.45, 1.2],
      [1.2, 0.45, 1.2]
    ];
    wheelPos.forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, wy, wz);
      this.kartGroup.add(w);
    });

    // Nitro Flame Cone
    const flameGeo = new THREE.ConeGeometry(0.42, 2.2, 12);
    flameGeo.rotateX(Math.PI / 2);
    const flameMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.85 });
    this.flameMesh = new THREE.Mesh(flameGeo, flameMat);
    this.flameMesh.position.set(0, 0.65, 2.8);
    this.flameMesh.visible = false;
    this.kartGroup.add(this.flameMesh);

    this.scene.add(this.kartGroup);
  }

  buildTrack() {
    if (this.fallback2D) return;
    if (this.trackGroup) {
      this.scene.remove(this.trackGroup);
    }
    this.trackGroup = new THREE.Group();

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x162032, roughness: 0.85 });
    const lineMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c });

    const addRoadSeg = (x, z, w, l, rotY = 0) => {
      const geo = new THREE.PlaneGeometry(w, l);
      geo.rotateX(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, roadMat);
      mesh.position.set(x, 0.02, z);
      mesh.rotation.y = rotY;
      this.trackGroup.add(mesh);

      // Center guide stripe
      const stripeGeo = new THREE.PlaneGeometry(0.35, l * 0.85);
      stripeGeo.rotateX(-Math.PI / 2);
      const stripe = new THREE.Mesh(stripeGeo, lineMat);
      stripe.position.set(x, 0.04, z);
      stripe.rotation.y = rotY;
      this.trackGroup.add(stripe);
    };

    if (this.trackType === 'plaza') {
      // Wide open plaza with marker cones
      const plazaGeo = new THREE.PlaneGeometry(240, 240);
      plazaGeo.rotateX(-Math.PI / 2);
      const plaza = new THREE.Mesh(plazaGeo, roadMat);
      plaza.position.y = 0.01;
      this.trackGroup.add(plaza);

      const coneGeo = new THREE.ConeGeometry(0.7, 1.8, 12);
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        const cone = new THREE.Mesh(coneGeo, curbMat);
        cone.position.set(i * 18, 0.9, -45);
        this.trackGroup.add(cone);
      }
    } else if (this.trackType === 'hairpin') {
      // Straight -> 90 right -> Straight -> 180 hairpin
      addRoadSeg(0, -35, 18, 90, 0);
      addRoadSeg(45, -80, 18, 90, Math.PI / 2);
      addRoadSeg(90, -35, 18, 90, 0);
      addRoadSeg(45, 10, 18, 90, Math.PI / 2);
    } else if (this.trackType === 'scurve') {
      addRoadSeg(0, -30, 18, 70, 0);
      addRoadSeg(22, -78, 18, 60, -Math.PI / 4);
      addRoadSeg(22, -124, 18, 60, Math.PI / 4);
      addRoadSeg(0, -172, 18, 70, 0);
    }

    this.scene.add(this.trackGroup);
  }

  resetKart() {
    this.state.x = 0;
    this.state.z = 0;
    this.state.heading = 0;
    this.state.slipAngle = 0;
    this.state.speed = 0;
    this.state.isDrifting = false;
    this.state.miniBoostUntil = 0;
    this.state.nitroUntil = 0;
    this.state.charge = 0;
    this.state.n2oCards = 1;

    if (this.scene) {
      this.skidMeshes.forEach((m) => this.scene.remove(m));
    }
    this.skidMeshes = [];
    this.skidPoints = [];
    this.updateHUD(performance.now());
  }

  triggerNitro(now) {
    if (this.state.n2oCards > 0 && now > this.state.nitroUntil) {
      this.state.n2oCards--;
      this.state.nitroUntil = now + 2800;
      sound.boost();
    }
  }

  spawnSkidmark(x, z, angle) {
    if (this.fallback2D) {
      this.skidPoints.push({ x, z, angle });
      if (this.skidPoints.length > 220) this.skidPoints.shift();
      return;
    }
    const geo = new THREE.PlaneGeometry(0.32, 1.1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, opacity: 0.45 });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, 0.05, z);
    m.rotation.y = angle;
    this.scene.add(m);
    this.skidMeshes.push(m);
    if (this.skidMeshes.length > 140) {
      const old = this.skidMeshes.shift();
      this.scene.remove(old);
    }
  }

  stepPhysics(dt, now) {
    const s = this.state;
    const up = this.kb.pressed.has('ArrowUp');
    const down = this.kb.pressed.has('ArrowDown');
    const left = this.kb.pressed.has('ArrowLeft');
    const right = this.kb.pressed.has('ArrowRight');
    const shift = this.kb.pressed.has('Shift');

    const isNitro = now < s.nitroUntil;
    const isMini = now < s.miniBoostUntil;
    const maxSpeed = isNitro ? 74 : isMini ? 60 : 50; // ~275 / 225 / 190 km/h scaled

    if (up) {
      const accel = isNitro ? 65 : isMini ? 55 : 32;
      s.speed = Math.min(maxSpeed, s.speed + accel * dt);
    } else if (down) {
      s.speed = Math.max(-18, s.speed - 40 * dt);
    } else {
      s.speed *= Math.pow(0.25, dt);
      if (Math.abs(s.speed) < 0.2) s.speed = 0;
    }

    // Drift state transitions
    const turnInput = (left ? 1 : 0) - (right ? 1 : 0); // +1 left, -1 right

    if (shift && Math.abs(s.speed) > 15 && turnInput !== 0 && !s.isDrifting) {
      s.isDrifting = true;
      s.driftDir = turnInput;
    } else if (!shift && s.isDrifting) {
      // Ending drift -> open Mini-Boost window!
      s.isDrifting = false;
      s.canMiniBoostUntil = now + 420;
      s.upReleasedDuringWindow = false;
    }

    // Steering & Slip Angle
    if (s.isDrifting) {
      const driftTurnRate = 2.05;
      s.heading += (turnInput !== 0 ? turnInput : s.driftDir * 0.4) * driftTurnRate * dt;
      const targetSlip = s.driftDir * 0.52;
      s.slipAngle += (targetSlip - s.slipAngle) * Math.min(1, dt * 8);
      // Slight drift speed drag
      s.speed *= Math.pow(0.72, dt);

      // Charge N2O gauge
      s.charge += 42 * dt;
      if (s.charge >= 100) {
        if (s.n2oCards < 2) {
          s.n2oCards++;
          s.charge -= 100;
          sound.perfect();
        } else {
          s.charge = 100;
        }
      }

      if (now - this.lastSkidTime > 45) {
        this.lastSkidTime = now;
        this.spawnSkidmark(s.x, s.z, s.heading + s.slipAngle);
      }
    } else {
      const steerRate = 1.65;
      if (Math.abs(s.speed) > 1) {
        s.heading += turnInput * steerRate * dt * (s.speed >= 0 ? 1 : -1);
      }
      s.slipAngle += (0 - s.slipAngle) * Math.min(1, dt * 10);
    }

    // Move kart along heading
    s.x -= Math.sin(s.heading) * s.speed * dt;
    s.z -= Math.cos(s.heading) * s.speed * dt;

    if (!this.fallback2D) {
      // Update 3D mesh (with subtle idle engine vibration so scene feels alive)
      const idleBob = Math.abs(s.speed) < 0.5 ? Math.sin(now * 0.025) * 0.025 : 0;
      this.kartGroup.position.set(s.x, idleBob, s.z);
      this.kartGroup.rotation.y = s.heading + s.slipAngle;
      this.flameMesh.visible = isNitro || isMini;
      if (this.flameMesh.visible) {
        this.flameMesh.scale.setScalar(isNitro ? 1.15 + Math.random() * 0.2 : 0.75 + Math.random() * 0.15);
      }

      // Update Camera
      if (this.camMode === 'chase') {
        const camDist = isNitro ? 11.5 : 10;
        const targetX = s.x + Math.sin(s.heading) * camDist;
        const targetZ = s.z + Math.cos(s.heading) * camDist;
        this.camera.position.lerp(new THREE.Vector3(targetX, 5.2, targetZ), Math.min(1, dt * 8));
        this.camera.lookAt(s.x, 1.2, s.z);
      } else {
        this.camera.position.set(s.x, 58, s.z + 18);
        this.camera.lookAt(s.x, 0, s.z);
      }
    }

    this.updateHUD(now);
  }

  updateHUD(now) {
    const s = this.state;
    const kmh = Math.round(Math.abs(s.speed) * 3.8);
    this.hudSpeed.textContent = kmh;

    if (s.isDrifting) {
      this.hudDrift.textContent = '🔥 甩尾中 (DRIFTING)';
    } else if (kmh === 0) {
      this.hudDrift.textContent = '待命 — 按住 ↑ 開始加速 · Shift 甩尾';
    } else {
      this.hudDrift.textContent = '正常行駛';
    }
    this.hudDrift.classList.toggle('drifting', s.isDrifting);

    const isNitro = now < s.nitroUntil;
    const isMini = now < s.miniBoostUntil;
    this.hudBoost.style.display = isNitro || isMini ? 'block' : 'none';
    this.hudBoost.textContent = isNitro ? '⚡ N2O 氮氣噴射!' : '🔥 小噴加速!';

    this.hudCharge.style.width = `${Math.min(100, s.charge)}%`;

    const cards = this.hudSlots.querySelectorAll('.n2o-card');
    cards.forEach((c, idx) => {
      c.className = `n2o-card ${idx < s.n2oCards ? 'ready' : 'empty'}`;
    });
  }

  renderFallback2D(now) {
    const ctx = this.ctx2d;
    const w = this.canvas2d.width;
    const h = this.canvas2d.height;
    const s = this.state;
    const scale = 4.2;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2 - s.x * scale, h / 2 - s.z * scale);

    // World grid
    const gridStep = 10 * scale;
    const startX = Math.floor((s.x * scale - w / 2) / gridStep) * gridStep;
    const endX = startX + w + gridStep * 2;
    const startZ = Math.floor((s.z * scale - h / 2) / gridStep) * gridStep;
    const endZ = startZ + h + gridStep * 2;
    ctx.strokeStyle = 'rgba(30, 58, 95, 0.35)';
    ctx.lineWidth = 1;
    for (let gx = startX; gx <= endX; gx += gridStep) {
      ctx.beginPath(); ctx.moveTo(gx, startZ); ctx.lineTo(gx, endZ); ctx.stroke();
    }
    for (let gz = startZ; gz <= endZ; gz += gridStep) {
      ctx.beginPath(); ctx.moveTo(startX, gz); ctx.lineTo(endX, gz); ctx.stroke();
    }

    // Track segments
    const drawSeg = (rx, rz, rw, rl, rotY = 0) => {
      ctx.save();
      ctx.translate(rx * scale, rz * scale);
      ctx.rotate(-rotY);
      ctx.fillStyle = '#162032';
      ctx.fillRect((-rw / 2) * scale, (-rl / 2) * scale, rw * scale, rl * scale);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(-1.5, (-rl * 0.42) * scale, 3, rl * 0.84 * scale);
      ctx.restore();
    };

    if (this.trackType === 'plaza') {
      ctx.fillStyle = 'rgba(22, 32, 50, 0.7)';
      ctx.fillRect(-120 * scale, -120 * scale, 240 * scale, 240 * scale);
    } else if (this.trackType === 'hairpin') {
      drawSeg(0, -35, 18, 90, 0);
      drawSeg(45, -80, 18, 90, Math.PI / 2);
      drawSeg(90, -35, 18, 90, 0);
      drawSeg(45, 10, 18, 90, Math.PI / 2);
    } else if (this.trackType === 'scurve') {
      drawSeg(0, -30, 18, 70, 0);
      drawSeg(22, -78, 18, 60, -Math.PI / 4);
      drawSeg(22, -124, 18, 60, Math.PI / 4);
      drawSeg(0, -172, 18, 70, 0);
    }

    // Skidmarks
    ctx.fillStyle = 'rgba(255, 179, 0, 0.5)';
    for (const p of this.skidPoints) {
      ctx.beginPath();
      ctx.arc(p.x * scale, p.z * scale, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Kart
    ctx.save();
    ctx.translate(s.x * scale, s.z * scale);
    ctx.rotate(-(s.heading + s.slipAngle));

    const isNitro = now < s.nitroUntil;
    const isMini = now < s.miniBoostUntil;
    if (isNitro || isMini) {
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.moveTo(-4, 8);
      ctx.lineTo(0, 18 + Math.random() * 7);
      ctx.lineTo(4, 8);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = '#eef4ff';
    ctx.strokeStyle = s.isDrifting ? '#ffb300' : '#00e5ff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-7, -11, 14, 22, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff3b5c';
    ctx.fillRect(-4, -12, 8, 5);
    ctx.restore();

    ctx.restore();
  }

  loop() {
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (this.isActiveTab && this.initialized) {
      this.stepPhysics(dt, now);
      if (this.fallback2D) {
        this.renderFallback2D(now);
      } else {
        this.renderer.render(this.scene, this.camera);
      }
    }

    requestAnimationFrame(() => this.loop());
  }
}
