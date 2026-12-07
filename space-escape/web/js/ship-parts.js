// ชิ้นส่วนยานที่ใช้ซ้ำได้ทุกด่าน: ห้อง, เทอร์มินัล, ประตู, ป้ายบนผนัง
import * as THREE from "three";
import { FONT_BODY, FONT_MONO } from "./world.js";

/** ห้องกล่องสี่เหลี่ยม ผนังหนา 0.2 ม. (เว้นช่องประตู/หน้าต่างได้) */
export function buildRoom(world, { minX, maxX, minZ, maxZ, height = 3.6, doorFront = null, windowBack = null }) {
  const { mat } = world;
  const w = maxX - minX, d = maxZ - minZ, cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  // พื้นและเพดาน
  const floor = world.box(w, 0.1, d, mat.floor, cx, -0.05, cz, { collide: false });
  floor.receiveShadow = true;
  world.box(w, 0.1, d, mat.hullDark, cx, height + 0.05, cz, { collide: false });
  // แผ่นพื้นแบ่งช่อง
  const grid = new THREE.GridHelper(Math.max(w, d), Math.max(w, d) / 1.2, 0x55606e, 0x3a434f);
  grid.position.set(cx, 0.005, cz);
  grid.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d));
  world.scene.add(grid);
  // ผนังซ้าย/ขวา
  world.box(0.2, height, d, mat.hull, minX - 0.1, height / 2, cz);
  world.box(0.2, height, d, mat.hull, maxX + 0.1, height / 2, cz);
  // ผนังหน้า (z น้อย) อาจมีช่องประตู
  wallWithGap(world, minX, maxX, minZ - 0.1, height, doorFront);
  // ผนังหลัง อาจมีหน้าต่าง
  if (windowBack) {
    const { x0, x1, y0, y1 } = windowBack;
    world.box(x0 - minX, height, 0.2, mat.hull, (minX + x0) / 2, height / 2, maxZ + 0.1);
    world.box(maxX - x1, height, 0.2, mat.hull, (x1 + maxX) / 2, height / 2, maxZ + 0.1);
    world.box(x1 - x0, y0, 0.2, mat.hull, (x0 + x1) / 2, y0 / 2, maxZ + 0.1);
    world.box(x1 - x0, height - y1, 0.2, mat.hull, (x0 + x1) / 2, (y1 + height) / 2, maxZ + 0.1);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat.glass);
    glass.position.set((x0 + x1) / 2, (y0 + y1) / 2, maxZ + 0.05);
    glass.rotation.y = Math.PI;
    world.scene.add(glass);
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 4)   // เสากรอบหน้าต่าง
      world.box(0.08, y1 - y0, 0.12, mat.hullDark, x, (y0 + y1) / 2, maxZ + 0.02, { collide: false });
  } else {
    wallWithGap(world, minX, maxX, maxZ + 0.1, height, null);
  }
  // แถบไฟบนเพดาน
  for (let x = minX + 1.5; x < maxX - 1; x += 3) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.04, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x222222, emissive: 0xffffff, emissiveIntensity: 0.0 }));
    strip.position.set(x + 0.3, height - 0.02, cz);
    world.scene.add(strip);
    (world.ceilingStrips ||= []).push(strip);
  }
}

export function wallWithGap(world, minX, maxX, z, height, gap) {
  const { mat } = world;
  if (!gap) { world.box(maxX - minX, height, 0.2, mat.hull, (minX + maxX) / 2, height / 2, z); return; }
  const { x0, x1, h } = gap;
  world.box(x0 - minX, height, 0.2, mat.hull, (minX + x0) / 2, height / 2, z);
  world.box(maxX - x1, height, 0.2, mat.hull, (x1 + maxX) / 2, height / 2, z);
  // คานเหนือประตู: ไม่ใส่ collider เพราะระบบชนเป็นแบบ 2 มิติ (ไม่สนความสูง) ไม่อย่างนั้นจะเดินผ่านประตูไม่ได้
  world.box(x1 - x0, height - h, 0.2, mat.hull, (x0 + x1) / 2, (h + height) / 2, z, { collide: false });
}

/**
 * เทอร์มินัลที่ผู้เล่นเดินไปกด E เพื่อเขียนโค้ด
 * จอของมันแสดงสถานะและผลลัพธ์ล่าสุดของโปรแกรม เพื่อนจึงเห็นผลการรันได้จากในฉาก
 */
export function makeTerminal(world, { id, title, x, z, rotY }) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  world.scene.add(g);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.5), world.mat.hullDark);
  base.position.set(0, 0.5, 0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.75, 0.08), world.mat.hullDark);
  top.position.set(0, 1.45, -0.05);
  top.rotation.x = -0.28;
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff3b30, emissiveIntensity: 1.5 }));
  lamp.position.set(0, 1.02, 0.24);
  g.add(base, top, lamp);

  const screen = world.textPanel(1.0, 0.66, { px: 768 });
  screen.mesh.position.set(0, 1.45, -0.005);
  screen.mesh.rotation.x = -0.28;
  g.add(screen.mesh);
  const glow = new THREE.PointLight(0x4fc3b8, 0.6, 2.5);
  glow.position.set(0, 1.5, 0.6);
  g.add(glow);

  // คอลลิชันแบบกล่องรอบฐาน (คำนวณตามการหมุน)
  const c = Math.abs(Math.cos(rotY)), s = Math.abs(Math.sin(rotY));
  const hw = 0.5 * c + 0.25 * s, hd = 0.5 * s + 0.25 * c;
  world.addCollider(x - hw, x + hw, z - hd, z + hd);

  // จอหันไปทาง +z ของกลุ่ม: หมุนด้วย rotY แล้วจะได้ทิศด้านหน้าในโลก
  const front = new THREE.Vector3(Math.sin(rotY), 0, Math.cos(rotY));
  world.addInteractable(id, new THREE.Vector3(x, 0, z).addScaledVector(front, 0.6), title);

  const view = { solved: false, lines: [], user: null, error: false };
  const redraw = () => screen.draw((ctx, W, H) => {
    ctx.fillStyle = "#06121a"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = view.solved ? "#1f7a4d" : (view.error ? "#7a2b1f" : "#123341");
    ctx.fillRect(0, 0, W, 92);
    ctx.fillStyle = "#e9f6f5"; ctx.font = `600 44px ${FONT_BODY}`; ctx.textBaseline = "middle";
    ctx.fillText(title, 28, 48);
    ctx.textAlign = "right"; ctx.font = `600 30px ${FONT_BODY}`;
    ctx.fillText(view.solved ? "✔ ผ่านแล้ว" : "รอโปรแกรม", W - 28, 48);
    ctx.textAlign = "left";
    ctx.font = `30px ${FONT_MONO}`;
    ctx.fillStyle = view.error ? "#ff9d8a" : "#9ff2c8";
    const lines = view.lines.length ? view.lines : ["> _"];
    lines.slice(0, 9).forEach((l, i) => ctx.fillText(l.replace(/\t/g, "    ").slice(0, 40), 28, 140 + i * 38));
    if (view.user) {
      ctx.fillStyle = "#ffd27a"; ctx.font = `600 28px ${FONT_BODY}`;
      ctx.fillText("✎ " + view.user + " กำลังเขียนโค้ด", 28, H - 30);
    }
  });
  redraw();

  return {
    id, group: g,
    set(patch) {
      Object.assign(view, patch);
      lamp.material.emissive.setHex(view.solved ? 0x34d17f : 0xff3b30);
      glow.color.setHex(view.solved ? 0x34d17f : 0x4fc3b8);
      redraw();
    },
  };
}

/** ประตูบานเลื่อนสองบาน */
export function makeDoor(world, { x, z, width = 2.4, height = 2.7 }) {
  const half = width / 2;
  const mat = new THREE.MeshStandardMaterial({ color: 0x5b6878, metalness: 0.7, roughness: 0.35 });
  const stripe = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff3b30, emissiveIntensity: 1.2 });
  const panels = [-1, 1].map((side) => {
    const p = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(half, height, 0.12), mat);
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, height * 0.8, 0.13), stripe);
    s.position.x = -side * (half / 2 - 0.05);
    p.add(slab, s);
    p.position.set(x + side * half / 2, height / 2, z);
    world.scene.add(p);
    return { p, side, closedX: x + side * half / 2 };
  });
  const collider = world.addCollider(x - half, x + half, z - 0.1, z + 0.1);
  let open = 0, target = 0;
  world.updaters.push((dt) => {
    open += Math.sign(target - open) * Math.min(Math.abs(target - open), dt * 0.8);
    for (const { p, side, closedX } of panels) p.position.x = closedX + side * open * (half - 0.05);
  });
  return {
    setOpen(v) {
      target = v ? 1 : 0;
      collider.enabled = !v;
      stripe.emissive.setHex(v ? 0x34d17f : 0xff3b30);
    },
  };
}

/** ป้ายบนผนัง (ข้อความภาษาไทยได้) */
export function wallSign(world, { x, y, z, rotY, w = 2, h = 0.6, draw }) {
  const panel = world.textPanel(w, h, { px: 1024, transparent: true });
  panel.mesh.position.set(x, y, z);
  panel.mesh.rotation.y = rotY;
  world.scene.add(panel.mesh);
  if (draw) panel.draw(draw);
  return panel;
}

/** ฝักนอนจำศีล (cryo pod) ไว้ตกแต่ง */
export function cryoPod(world, x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.4, 2.1), world.mat.hullDark);
  base.position.y = 0.2;
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.3, 6, 16), world.mat.glass);
  shell.rotation.x = Math.PI / 2;
  shell.position.y = 0.75;
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 1.8), new THREE.MeshStandardMaterial({ color: 0xc9d4de, roughness: 0.8 }));
  bed.position.y = 0.45;
  g.add(base, shell, bed);
  world.scene.add(g);
  const c = Math.abs(Math.cos(rotY)), s = Math.abs(Math.sin(rotY));
  const hw = 0.45 * c + 1.05 * s, hd = 0.45 * s + 1.05 * c;
  world.addCollider(x - hw, x + hw, z - hd, z + hd);
  return g;
}

/** ลังสินค้า (ชนได้) */
export function crate(world, { x, z, w = 1.1, h = 0.9, d = 1.1, y = 0, color = 0x6b5a3a }) {
  const m = new THREE.MeshStandardMaterial({ color, metalness: 0.3, roughness: 0.75 });
  const box = world.box(w, h, d, m, x, y + h / 2, z, { collide: y === 0 });
  const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.08, d + 0.02), world.mat.trim);
  band.position.set(x, y + h * 0.8, z);
  world.scene.add(band);
  return box;
}

/**
 * ทางเดินออกจากห้อง ต่อจากประตูที่ผนังหน้า (z = doorZ) ยาวไปทาง -z พร้อมป้ายบอกด่านถัดไปที่ปลายทาง
 * คืนค่าขอบเขตของพื้นที่ปลายทางเดิน ใช้เป็น trigger จบด่าน
 */
export function exitCorridor(world, { x = 0, doorZ, length = 7, title, sub }) {
  const cz = doorZ - length / 2 - 0.1, endZ = doorZ - length - 0.1;
  world.box(0.2, 3, length, world.mat.hull, x - 1.4, 1.5, cz);
  world.box(0.2, 3, length, world.mat.hull, x + 1.4, 1.5, cz);
  world.box(2.8, 0.1, length, world.mat.floor, x, -0.05, cz, { collide: false });
  world.box(2.8, 0.1, length, world.mat.hullDark, x, 3.05, cz, { collide: false });
  world.box(3, 3, 0.2, world.mat.hullDark, x, 1.5, endZ - 0.1);
  wallSign(world, { x, y: 1.9, z: endZ + 0.02, rotY: 0, w: 2.4, h: 0.9, draw: (c, W, H) => {
    c.fillStyle = "#0b1620"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffd27a"; c.font = `700 70px ${FONT_BODY}`; c.textAlign = "center";
    c.fillText(title, W / 2, 150);
    c.fillStyle = "#9fb3c4"; c.font = `40px ${FONT_BODY}`;
    c.fillText(sub, W / 2, 250);
  } });
  const lamp = new THREE.PointLight(0xffd27a, 1.2, 6, 1.5);
  lamp.position.set(x, 2.6, endZ + 1.5);
  world.scene.add(lamp);
  return { minX: x - 1.4, maxX: x + 1.4, minZ: endZ, maxZ: endZ + length * 0.55 };
}

/** ป้ายข้อมูลบนผนัง/ลัง: หัวข้อ + ค่าตัวใหญ่ (ใช้แสดงค่าที่ผู้เล่นต้องอ่านไปใส่ในโปรแกรม) */
export function dataSign(world, { x, y, z, rotY, w = 1.4, h = 0.8, label, value, unit = "", color = "#4fc3b8" }) {
  return wallSign(world, { x, y, z, rotY, w, h, draw: (c, W, H) => {
    c.fillStyle = "rgba(6,14,22,.92)"; c.fillRect(0, 0, W, H);
    c.strokeStyle = color; c.lineWidth = 10; c.strokeRect(8, 8, W - 16, H - 16);
    c.fillStyle = color; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `600 ${Math.round(H * 0.15)}px ${FONT_BODY}`; c.fillText(label, W / 2, H * 0.24);
    c.fillStyle = "#e9f6f5"; c.font = `700 ${Math.round(H * 0.34)}px ${FONT_MONO}`;
    c.fillText(String(value), W / 2, H * 0.6);
    if (unit) { c.fillStyle = "#9fb3c4"; c.font = `${Math.round(H * 0.11)}px ${FONT_BODY}`; c.fillText(unit, W / 2, H * 0.86); }
  } });
}

/** ไฟห้องแบบมาตรฐาน: แสงรอบตัว + หลอดไฟบนเพดาน คืนค่า lights สำหรับปรับความสว่างภายหลัง */
export function roomLights(world, points, { color = 0xe8f1ff, intensity = 2, distance = 12, height = 3.3, ambient = 0.5 } = {}) {
  const hemi = new THREE.HemisphereLight(0x8899aa, 0x111111, ambient);
  world.scene.add(hemi);
  const lights = points.map(([x, z]) => {
    const l = new THREE.PointLight(color, intensity, distance, 1.2);
    l.position.set(x, height, z);
    world.scene.add(l);
    return l;
  });
  (world.ceilingStrips || []).forEach((s) => (s.material.emissiveIntensity = 2));
  return { hemi, lights };
}
