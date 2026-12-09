// โลก 3 มิติ: ฉาก, กล้องมุมมองบุคคลที่หนึ่ง, การเดิน/ชนกำแพง, ตัวละครของเพื่อน และเครื่องมือสร้างห้อง
import * as THREE from "three";

export const FONT_BODY = '"IBM Plex Sans Thai", "Leelawadee UI", Tahoma, sans-serif';
export const FONT_MONO = '"JetBrains Mono", Consolas, monospace';

const EYE = 1.6;
const RADIUS = 0.3;
const SPEED = 3.2;

export class World {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x01030a);
    this.camera = new THREE.PerspectiveCamera(70, 1, 0.05, 600);
    this.camera.rotation.order = "YXZ";

    this.colliders = [];     // กล่องที่เดินทะลุไม่ได้ {minX,maxX,minZ,maxZ,enabled}
    this.interactables = []; // จุดที่กด E ได้ {id, position, label}
    this.triggers = [];      // พื้นที่ที่เดินเข้าแล้วเกิดเหตุการณ์ {minX,maxX,minZ,maxZ,fn,fired}
    this.updaters = [];      // ฟังก์ชันที่เรียกทุกเฟรม (dt, time)
    this.player = { pos: new THREE.Vector3(0, 0, 0), yaw: 0, pitch: 0 };
    this.keys = {};
    this.controlsEnabled = false;
    this.focused = null;
    this.onFocusChange = () => {};
    this.remote = null;

    this.mat = {
      hull: new THREE.MeshStandardMaterial({ color: 0x8a96a6, metalness: 0.55, roughness: 0.45 }),
      hullDark: new THREE.MeshStandardMaterial({ color: 0x3c4552, metalness: 0.6, roughness: 0.5 }),
      floor: new THREE.MeshStandardMaterial({ color: 0x2a313b, metalness: 0.4, roughness: 0.7 }),
      trim: new THREE.MeshStandardMaterial({ color: 0xd9a640, metalness: 0.3, roughness: 0.5 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0 }),
    };

    this.bindInput();
    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  // ---------------- input ----------------
  bindInput() {
    const c = this.canvas;
    addEventListener("keydown", (e) => {
      if (!this.controlsEnabled) return;
      this.keys[e.code] = true;
      if (e.code === "KeyE" && this.focused) this.onInteract?.(this.focused);
    });
    addEventListener("keyup", (e) => { this.keys[e.code] = false; });
    addEventListener("blur", () => { this.keys = {}; });

    c.addEventListener("click", () => {
      if (!this.controlsEnabled) return;
      if (document.pointerLockElement === c) return;
      // unadjustedMovement = ใช้การขยับเมาส์ดิบ ไม่ผ่านการเร่งความเร็วของระบบปฏิบัติการ (มุมกล้องนิ่งกว่า)
      // เบราว์เซอร์ที่ไม่รองรับจะปฏิเสธ จึงลองแบบธรรมดาอีกครั้ง
      const p = c.requestPointerLock?.({ unadjustedMovement: true });
      p?.catch?.(() => c.requestPointerLock?.()?.catch?.(() => {}));
    });
    // มองด้วยเมาส์: ใช้ pointer lock ถ้าได้, ถ้าไม่ได้ให้ลากเมาส์แทน
    let dragging = false;
    let skip = 0;   // จำนวน event ที่ต้องทิ้งหลังล็อก/ปล่อยเมาส์ (event แรก ๆ มักมีระยะกระโดดจากการย้ายเคอร์เซอร์)
    c.addEventListener("mousedown", () => { dragging = true; skip = Math.max(skip, 1); });
    addEventListener("mouseup", () => { dragging = false; });
    document.addEventListener("pointerlockchange", () => { skip = 2; });
    addEventListener("mousemove", (e) => {
      if (!this.controlsEnabled) return;
      const locked = document.pointerLockElement === c;
      if (!locked && !dragging) return;
      if (skip > 0) { skip--; return; }
      const dx = e.movementX, dy = e.movementY;
      // Chrome บน Windows ส่งค่าขยับผิดปกติขนาดใหญ่มาเป็นครั้งคราวตอนล็อกเมาส์ ทำให้กล้องสะบัด: ทิ้ง event นั้นไปเลย
      if (Math.abs(dx) > 250 || Math.abs(dy) > 250) return;
      const s = 0.0022;
      this.player.yaw -= Math.max(-80, Math.min(80, dx)) * s;
      this.player.pitch = Math.max(-1.35, Math.min(1.35, this.player.pitch - Math.max(-80, Math.min(80, dy)) * s));
    });
  }

  setControls(on) {
    this.controlsEnabled = on;
    if (!on) {
      this.keys = {};
      if (document.pointerLockElement) document.exitPointerLock();
    }
  }

  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // ---------------- building helpers ----------------
  box(w, h, d, mat, x, y, z, { collide = true, parent = this.scene } = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    if (collide) this.addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    return m;
  }

  addCollider(minX, maxX, minZ, maxZ) {
    const c = { minX, maxX, minZ, maxZ, enabled: true };
    this.colliders.push(c);
    return c;
  }

  addTrigger(minX, maxX, minZ, maxZ, fn) {
    this.triggers.push({ minX, maxX, minZ, maxZ, fn, fired: false });
  }

  addInteractable(id, position, label) {
    this.interactables.push({ id, position: position.clone(), label });
  }

  /** แผ่นป้ายที่วาดด้วย canvas 2D (ใช้แสดงข้อความภาษาไทย/ผลลัพธ์โปรแกรมบนจอในฉาก) */
  textPanel(width, height, { px = 512, transparent = false } = {}) {
    const canvas = document.createElement("canvas");
    canvas.width = px;
    canvas.height = Math.round(px * height / width);
    const ctx = canvas.getContext("2d");
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: tex, transparent, toneMapped: false }),
    );
    const draw = (fn) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      fn(ctx, canvas.width, canvas.height);
      tex.needsUpdate = true;
    };
    return { mesh, draw, canvas, ctx };
  }

  starfield() {
    const n = 2500, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(250 + Math.random() * 150);
      pos.set([v.x, v.y, v.z], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.1, sizeAttenuation: false })));
  }

  // ---------------- remote player ----------------
  ensureRemote(name, color) {
    if (this.remote) { this.remote.setName(name); return this.remote; }
    const g = new THREE.Group();
    const suit = new THREE.MeshStandardMaterial({ color: 0xe8ecf1, roughness: 0.6 });
    const accent = new THREE.MeshStandardMaterial({ color: color || 0x4fc3b8, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.75, 6, 12), suit);
    body.position.y = 0.85;
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.2), accent);
    pack.position.set(0, 1.0, 0.27);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 16), suit);
    head.position.y = 1.55;
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2.2),
      new THREE.MeshStandardMaterial({ color: 0x111820, metalness: 0.9, roughness: 0.1, emissive: color || 0x4fc3b8, emissiveIntensity: 0.25 }));
    visor.rotation.x = Math.PI / 2;
    visor.position.set(0, 1.56, -0.08);
    const lamp = new THREE.PointLight(color || 0x4fc3b8, 0.8, 3);
    lamp.position.set(0, 1.6, -0.3);
    g.add(body, pack, head, visor, lamp);

    const tag = this.textPanel(1.2, 0.3, { px: 512, transparent: true });
    tag.mesh.position.y = 2.05;
    g.add(tag.mesh);
    this.scene.add(g);

    const target = { pos: new THREE.Vector3(0, 0, 0), yaw: 0 };
    const remote = {
      group: g, target,
      setName: (n) => tag.draw((ctx, W, H) => {
        ctx.fillStyle = "rgba(5,10,18,.7)";
        ctx.beginPath(); ctx.roundRect(0, 0, W, H, 30); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = `600 64px ${FONT_BODY}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(n, W / 2, H / 2 + 4);
      }),
      setState: (s) => { target.pos.set(s.x, 0, s.z); target.yaw = s.yaw; g.visible = true; },
    };
    remote.setName(name);
    g.visible = false;
    this.remoteUpdater = (dt) => {
      g.position.lerp(target.pos, Math.min(1, dt * 10));
      let d = target.yaw - g.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      g.rotation.y += d * Math.min(1, dt * 10);
      tag.mesh.quaternion.copy(this.camera.quaternion);
    };
    this.updaters.push(this.remoteUpdater);
    this.remote = remote;
    return remote;
  }

  removeRemote() {
    if (!this.remote) return;
    this.remote.group.visible = false;
  }

  /** ล้างฉากของด่านเดิมทิ้งทั้งหมด (เก็บตัวละครของเพื่อนไว้) เพื่อสร้างด่านใหม่โดยไม่ต้องโหลดหน้าใหม่ */
  clearLevel() {
    const keep = this.remote ? this.remote.group : null;
    const shared = new Set(Object.values(this.mat));
    for (const obj of [...this.scene.children]) {
      if (obj === keep) continue;
      this.scene.remove(obj);
      obj.traverse((o) => {
        o.geometry?.dispose?.();
        for (const m of [].concat(o.material || [])) {
          if (shared.has(m)) continue;
          m.map?.dispose?.();
          m.dispose?.();
        }
      });
    }
    this.colliders = [];
    this.interactables = [];
    this.triggers = [];
    this.updaters = this.remoteUpdater ? [this.remoteUpdater] : [];
    this.ceilingStrips = [];
    this.keys = {};
    this.player.pitch = 0;
    if (this.focused) { this.focused = null; this.onFocusChange(null); }
  }

  // ---------------- loop ----------------
  start() {
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.update(dt, now / 1000);
      this.renderer.render(this.scene, this.camera);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  update(dt, t) {
    const p = this.player;
    if (this.controlsEnabled) {
      const k = this.keys;
      let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0);
      let s = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0);
      if (k.ArrowLeft) p.yaw += dt * 2.2;
      if (k.ArrowRight) p.yaw -= dt * 2.2;
      if (f || s) {
        const len = Math.hypot(f, s); f /= len; s /= len;
        const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
        const dx = (-sin * f + cos * s) * SPEED * dt;
        const dz = (-cos * f - sin * s) * SPEED * dt;
        this.tryMove(dx, 0);
        this.tryMove(0, dz);
      }
    }
    this.camera.position.set(p.pos.x, EYE, p.pos.z);
    this.camera.rotation.set(p.pitch, p.yaw, 0);

    for (const tr of this.triggers) {
      if (!tr.fired && p.pos.x > tr.minX && p.pos.x < tr.maxX && p.pos.z > tr.minZ && p.pos.z < tr.maxZ) {
        tr.fired = true; tr.fn();
      }
    }
    for (const u of this.updaters) u(dt, t);
    this.updateFocus();
  }

  tryMove(dx, dz) {
    const p = this.player.pos;
    const nx = p.x + dx, nz = p.z + dz;
    for (const c of this.colliders) {
      if (!c.enabled) continue;
      if (nx > c.minX - RADIUS && nx < c.maxX + RADIUS && nz > c.minZ - RADIUS && nz < c.maxZ + RADIUS) return;
    }
    p.x = nx; p.z = nz;
  }

  updateFocus() {
    let best = null, bestD = 2.0;
    const fwd = new THREE.Vector3(-Math.sin(this.player.yaw), 0, -Math.cos(this.player.yaw));
    for (const it of this.interactables) {
      const to = new THREE.Vector3(it.position.x - this.player.pos.x, 0, it.position.z - this.player.pos.z);
      const d = to.length();
      if (d < bestD && to.normalize().dot(fwd) > 0.45) { best = it; bestD = d; }
    }
    const id = best ? best.id : null;
    if (id !== (this.focused && this.focused.id)) {
      this.focused = best;
      this.onFocusChange(best);
    }
  }
}
