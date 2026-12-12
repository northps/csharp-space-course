// ด่านที่ 6 (คู่กับบทเรียนที่ 6: การวนซ้ำ)
// ห้องซ่อมบำรุง (Maintenance Bay): นำอะไหล่จากยานขนส่งมาซ่อมยาน โดยปลุกหุ่นยนต์ซ่อม PIP ให้กลับมาทำงาน
// กลไกใหม่: ข้อความที่โปรแกรมแสดงออกมาคือ "คำสั่งเดิน" ของหุ่นยนต์ในห้องจริง ๆ
//          ถ้าลูปผิด จะเห็นหุ่นยนต์เดินหลุดเส้นทางหรือหยุดก่อนถึงปลายทาง
import * as THREE from "three";
import { buildRoom, makeTerminal, makeDoor, wallSign, exitCorridor, roomLights, crate } from "../ship-parts.js";
import { FONT_BODY } from "../world.js";

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const lines = (...xs) => xs.join("\n") + "\n";
const readsInput = (code) => (/Console\s*\.\s*ReadLine\s*\(/.test(code) ? null : "ต้องอ่านข้อมูลด้วย Console.ReadLine()");
const usesLoop = (code) => (/\b(for|while|foreach)\b/.test(code) ? null : "ต้องใช้ลูป (for หรือ while) ในโค้ด");
const loopAndInput = (code) => readsInput(code) || usesLoop(code);

// ---------- คำตอบของแต่ละเทอร์มินัล ----------
const countOut = (n) => [...Array.from({ length: n }, (_, i) => n - i), "START"].join("\n");
const cellsOut = (xs) => {
  let cells = 0, total = 0;
  for (const x of xs) { if (x === "end") break; if (x < 0) continue; cells++; total += x; }
  return `CELLS: ${cells}\nTOTAL: ${total}`;
};
const fansOut = (n) => {
  const rows = Array.from({ length: n }, (_, i) => `FAN ${i + 1}: ${(i + 1) * 10} W`);
  return [...rows, `TOTAL: ${5 * n * (n + 1)} W`].join("\n");
};
const robotOut = (steps, len) =>
  Array.from({ length: steps }, () => [...Array(len).fill("FORWARD"), "RIGHT", "FORWARD", "LEFT"].join("\n")).join("\n");

// ---------- ลานเดินหุ่นยนต์ ----------
const CELL = 0.7;
const START_X = -3.15, START_Z = -2.6;       // ช่องเริ่มต้น หุ่นยนต์หันไปทาง +x
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // เรียงตามเข็มนาฬิกาเมื่อมองจากด้านบน: RIGHT = +1
const MAX_COMMANDS = 120;

/** เส้นทางที่ถูกต้อง เป็นรายการช่อง [col, row] */
function pathCells(steps, len) {
  const cells = [[0, 0]];
  let c = 0, r = 0;
  for (let s = 0; s < steps; s++) {
    for (let i = 0; i < len; i++) cells.push([++c, r]);
    cells.push([c, ++r]);
  }
  return cells;
}

export default {
  id: "lesson06",
  lesson: 6,
  title: "ด่าน 6: ห้องซ่อมบำรุง",
  lessonTitle: "บทที่ 6: การวนซ้ำ",
  lessonLink: "../course.html#lesson06",
  spawn: [{ x: -1.2, z: 5.6, yaw: 0 }, { x: 1.2, z: 5.6, yaw: 0 }],

  intro: [
    "MAYA: อะไหล่จากฐานมาถึงแล้ว แต่รอยรั่วที่ตัวยานอยู่ในจุดที่คนเข้าไปไม่ได้ ต้องให้หุ่นยนต์ซ่อม PIP ไปแทน",
    "MAYA: งานในห้องนี้ต้องทำซ้ำหลายรอบ และจำนวนรอบไม่เท่ากันในแต่ละครั้ง โปรแกรมจึงต้องใช้ลูป",
    "MAYA: PIP จะเดินตามข้อความที่โปรแกรมแสดงออกมาทีละบรรทัด รันโค้ดแล้วปิดหน้าต่าง เพื่อดูว่ามันเดินถูกทางหรือไม่",
  ],

  makeState() {
    const steps = rnd(3, 4);
    return {
      steps, len: steps === 4 ? 2 : rnd(2, 3),
      cells: [rnd(10, 40), -rnd(1, 9), rnd(10, 40), rnd(10, 40), "end"],
      n: rnd(6, 12),
    };
  },

  terminals: [
    {
      id: "countdown",
      title: "นับถอยหลังเปิดระบบ",
      brief: `<p>อ่านจำนวนเต็ม <code>n</code> จาก input แล้วนับถอยหลังจาก <code>n</code> ถึง 1 บรรทัดละหนึ่งตัวเลข ปิดท้ายด้วย <code>START</code></p>
        <p>ถ้า <code>n</code> เป็น 0 ให้แสดง <code>START</code> ทันทีโดยไม่มีตัวเลข</p>`,
      tests: (s) => [5, 1, 0, s.n].map((n) => ({ label: `n = ${n}`, stdin: lines(n), expected: countOut(n) })),
      require: loopAndInput,
      starter: "// นับถอยหลังเปิดระบบ\nint n = int.Parse(Console.ReadLine() ?? \"0\");\n\n",
      hints: [
        "ลูปนับลงเขียนได้แบบนี้: for (int i = n; i >= 1; i--)",
        "บรรทัด START ต้องอยู่หลังวงเล็บปีกกาปิดของลูป ไม่อย่างนั้นจะแสดงทุกรอบ",
      ],
    },
    {
      id: "fans",
      title: "พัดลมระบายความร้อน",
      brief: `<p>โปรแกรมคุมพัดลมมีบั๊ก <strong>3 จุด</strong> แก้จุดแรกแล้วจะเจอจุดต่อไป</p>
        <p>อ่านจำนวนพัดลม <code>n</code> พัดลมตัวที่ <code>i</code> ใช้ไฟ <code>i × 10</code> วัตต์ แสดงทุกตัวตั้งแต่ 1 ถึง <code>n</code> แล้วปิดท้ายด้วยผลรวม</p>
        <p>ถ้าเห็นข้อความว่าโปรแกรมรันนานเกินไป แปลว่าลูปไม่มีวันจบ เกมจะหยุดโปรแกรมให้เอง รอคอมไพเลอร์โหลดใหม่สักครู่แล้วแก้ต่อได้</p>`,
      tests: (s) => [3, 1, 0, s.n].map((n) => ({ label: `n = ${n}`, stdin: lines(n), expected: fansOut(n) })),
      require: loopAndInput,
      starter: [
        "// พัดลมระบายความร้อน: มีบั๊ก 3 จุด",
        "int n = int.Parse(Console.ReadLine() ?? \"0\");",
        "int i = 1;",
        "",
        "while (i < n)",
        "{",
        "    int total = 0;",
        "    int watt = i * 10;",
        "    Console.WriteLine($\"FAN {i}: {watt} W\");",
        "    total += watt;",
        "}",
        "Console.WriteLine($\"TOTAL: {total} W\");",
        "",
      ].join("\n"),
      hints: [
        "ตัวสะสมผลรวม (total) ต้องประกาศนอกลูป ไม่อย่างนั้นจะเริ่มที่ 0 ใหม่ทุกรอบ และใช้หลังลูปไม่ได้",
        "ในลูปไม่มีบรรทัดไหนเปลี่ยนค่า i เงื่อนไขจึงเป็นจริงตลอดไป ต้องเพิ่ม i++;",
        "ลองไล่ค่าเมื่อ n = 1: ต้องแสดงพัดลม 1 ตัว เงื่อนไขควรเป็น < หรือ <= ?",
      ],
    },
    {
      id: "cells",
      title: "ตรวจเซลล์แบตเตอรี่",
      brief: `<p>อ่านค่าพลังงานของเซลล์บรรทัดละหนึ่งค่า <strong>โดยไม่รู้ล่วงหน้าว่ามีกี่เซลล์</strong></p>
        <ul>
          <li>เจอคำว่า <code>end</code> → หยุดอ่าน</li>
          <li>ค่าติดลบ → เซลล์เสีย ให้ข้ามไป ไม่นับและไม่รวม</li>
          <li>สัญญาณอาจขาดก่อนถึง <code>end</code> ทำให้ <code>ReadLine()</code> คืน <code>null</code> ต้องหยุดเช่นกัน</li>
        </ul>
        <p>แสดงจำนวนเซลล์ที่ใช้ได้ และพลังงานรวม</p>`,
      tests: (s) => [
        ["มีเซลล์เสีย 1 เซลล์", s.cells], ["ไม่มีเซลล์เลย", ["end"]], ["สัญญาณขาดก่อนถึง end", [7, 5]], ["มีข้อมูลหลัง end", [20, "end", 99]], ["เซลล์ที่มีค่า 0", [0, -1, 9, "end"]],
      ].map(([label, xs]) => ({ label, stdin: lines(...xs), expected: cellsOut(xs) })),
      require: loopAndInput,
      starter: "// ตรวจเซลล์แบตเตอรี่\nint cells = 0;\nint total = 0;\n\n\nConsole.WriteLine($\"CELLS: {cells}\");\nConsole.WriteLine($\"TOTAL: {total}\");\n",
      hints: [
        "ใช้ while (true) แล้วอ่านหนึ่งบรรทัดในลูป: string? line = Console.ReadLine(); if (line is null or \"end\") break;",
        "แปลงด้วย int.Parse(line) ถ้าค่าน้อยกว่า 0 ใช้ continue; เพื่อข้ามไปรอบถัดไป",
      ],
    },
    {
      id: "robot",
      title: "หุ่นยนต์ซ่อม PIP",
      brief: (s) => `<p>เขียนโปรแกรมให้ PIP เดินตามทางขั้นบันไดบนพื้นไปถึงจุดซ่อม PIP เข้าใจ 3 คำสั่ง บรรทัดละหนึ่งคำสั่ง: <code>FORWARD</code> <code>LEFT</code> <code>RIGHT</code></p>
        <p>input มี 2 บรรทัด: จำนวน <strong>ขั้น</strong> และ <strong>ความยาว</strong> ของแต่ละขั้น ทางในห้องนี้มี ${s.steps} ขั้น ขั้นละ ${s.len} ช่อง</p>
        <p>แต่ละขั้นทำแบบนี้</p>
        <ol>
          <li><code>FORWARD</code> ซ้ำตามความยาวของขั้น</li>
          <li><code>RIGHT</code></li>
          <li><code>FORWARD</code> หนึ่งครั้ง</li>
          <li><code>LEFT</code></li>
        </ol>
        <p>รันแล้วปิดหน้าต่างนี้ PIP จะเดินตาม output ของชุดที่ 1 ให้ดู</p>`,
      tests: (s) => [[s.steps, s.len], [1, 1], [2, 5], [5, 1]].map(([a, b]) => ({ label: `${a} ขั้น ขั้นละ ${b} ช่อง`, stdin: lines(a, b), expected: robotOut(a, b) })),
      require: loopAndInput,
      starter: [
        "// หุ่นยนต์ซ่อม PIP",
        "int steps = int.Parse(Console.ReadLine() ?? \"0\");    // จำนวนขั้น",
        "int length = int.Parse(Console.ReadLine() ?? \"0\");   // ความยาวของแต่ละขั้น",
        "",
        "",
      ].join("\n"),
      hints: [
        "ลูปนอกทำหนึ่งรอบต่อหนึ่งขั้น ส่วนลูปในทำ FORWARD ซ้ำตาม length",
        "ตั้งชื่อตัวแปรนับของสองลูปให้ต่างกัน เช่น step กับ i และวาง RIGHT, FORWARD, LEFT ไว้หลังลูปใน แต่ยังอยู่ในลูปนอก",
      ],
    },
  ],

  build(world, ctx) {
    world.starfield();
    const H = 3.8;
    buildRoom(world, { minX: -7, maxX: 7, minZ: -8, maxZ: 7, height: H, doorFront: { x0: -1.2, x1: 1.2, h: 2.7 } });
    const door = makeDoor(world, { x: 0, z: -8.1 });
    const exit = exitCorridor(world, { doorZ: -8.1, title: "ดาดฟ้าวิศวกรรม", sub: "เส้นทางไปยังจุดซ่อมตัวยาน" });
    wallSign(world, { x: 0, y: 3.2, z: -7.98, rotY: 0, w: 4, h: 0.5, draw: (c, W, Hh) => {
      c.fillStyle = "#d9a640"; c.font = `700 66px ${FONT_BODY}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("MAINTENANCE BAY · ห้องซ่อมบำรุง", W / 2, Hh / 2);
    } });
    for (const [x, z] of [[-6.2, 6.2], [6.2, 6.2], [6.2, -6.8]]) crate(world, { x, z, color: 0x2f5f96 });

    // ลานหุ่นยนต์: พื้นยกขอบ คนเดินเข้าไม่ได้ แต่มองเห็นทั้งลาน
    const px0 = -3.7, px1 = 3.85, pz0 = -3.15, pz1 = 0.75;
    world.box(px1 - px0, 0.04, pz1 - pz0, world.mat.hullDark, (px0 + px1) / 2, 0.02, (pz0 + pz1) / 2, { collide: false });
    world.addCollider(px0, px1, pz0, pz1);
    for (const z of [pz0, pz1]) world.box(px1 - px0, 0.22, 0.08, world.mat.trim, (px0 + px1) / 2, 0.11, z, { collide: false });
    for (const x of [px0, px1]) world.box(0.08, 0.22, pz1 - pz0, world.mat.trim, x, 0.11, (pz0 + pz1) / 2, { collide: false });
    const cellPos = (c, r) => [START_X + c * CELL, START_Z + r * CELL];

    // หุ่นยนต์ PIP (หันหน้าไปทาง +x ของตัวเอง)
    const pip = new THREE.Group();
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x4fc3b8, emissiveIntensity: 2 });
    const part = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); pip.add(m); return m; };
    part(new THREE.BoxGeometry(0.42, 0.26, 0.36), new THREE.MeshStandardMaterial({ color: 0xe0a93f, roughness: 0.5 }), 0, 0.27, 0);
    part(new THREE.BoxGeometry(0.22, 0.18, 0.28), new THREE.MeshStandardMaterial({ color: 0xe8ecf1, roughness: 0.5 }), 0.06, 0.49, 0);
    for (const z of [-0.07, 0.07]) part(new THREE.SphereGeometry(0.035, 10, 8), eyeMat, 0.18, 0.5, z);
    for (const z of [-0.21, 0.21]) part(new THREE.BoxGeometry(0.46, 0.14, 0.08), new THREE.MeshStandardMaterial({ color: 0x15191f, roughness: 0.9 }), 0, 0.13, z);
    const pipLight = new THREE.PointLight(0x4fc3b8, 0.8, 2.5);
    pipLight.position.set(0, 0.9, 0);
    pip.add(pipLight);
    world.scene.add(pip);

    let cells = [], goal = [0, 0];
    const goalMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xffb547, emissiveIntensity: 1.2 });
    const layPath = (s) => {
      cells = pathCells(s.steps, s.len);
      goal = cells[cells.length - 1];
      const tile = new THREE.BoxGeometry(CELL * 0.9, 0.03, CELL * 0.9);
      const mat = new THREE.MeshStandardMaterial({ color: 0x123341, emissive: 0x1d6f7a, emissiveIntensity: 0.7 });
      for (const [c, r] of cells) {
        const [x, z] = cellPos(c, r);
        const isGoal = c === goal[0] && r === goal[1];
        const m = new THREE.Mesh(tile, isGoal ? goalMat : mat);
        m.position.set(x, 0.055, z);
        world.scene.add(m);
      }
    };

    // ---------- เล่นคำสั่งของหุ่นยนต์ทีละบรรทัด ----------
    const bot = { c: 0, r: 0, dir: 0, yaw: 0, queue: null, i: 0, wait: 0, fail: null, resetIn: 0 };
    const place = () => { const [x, z] = cellPos(bot.c, bot.r); pip.position.set(x, 0.06, z); pip.rotation.y = bot.yaw; };
    const home = () => { Object.assign(bot, { c: 0, r: 0, dir: 0, yaw: 0, queue: null, i: 0, wait: 0, fail: null, resetIn: 0 }); eyeMat.emissive.setHex(0x4fc3b8); place(); };
    const play = (output) => {
      home();
      bot.queue = output.replace(/\r/g, "").split("\n").filter((l) => l !== "").slice(0, MAX_COMMANDS);
      bot.wait = 0.6;
    };
    const fail = (msg) => { bot.queue = null; bot.resetIn = 3; eyeMat.emissive.setHex(0xff3b30); ctx.toast(`PIP: ${msg}`); };
    const step = () => {
      if (bot.i >= bot.queue.length) {
        bot.queue = null;
        if (bot.c === goal[0] && bot.r === goal[1]) { eyeMat.emissive.setHex(0x34d17f); ctx.toast("PIP: ถึงจุดซ่อมแล้ว"); }
        else fail("คำสั่งหมดแล้ว แต่ยังไม่ถึงจุดซ่อม");
        return;
      }
      const cmd = bot.queue[bot.i++];
      if (cmd === "RIGHT") { bot.dir = (bot.dir + 1) % 4; bot.yaw -= Math.PI / 2; }
      else if (cmd === "LEFT") { bot.dir = (bot.dir + 3) % 4; bot.yaw += Math.PI / 2; }
      else if (cmd === "FORWARD") {
        bot.c += DIRS[bot.dir][0]; bot.r += DIRS[bot.dir][1];
        if (!cells.some(([c, r]) => c === bot.c && r === bot.r)) fail(`หลุดเส้นทางที่คำสั่งบรรทัดที่ ${bot.i}`);
      } else fail(`ไม่รู้จักคำสั่งบรรทัดที่ ${bot.i}: ${cmd.slice(0, 20)}`);
      bot.wait = 0.42;
    };
    let pending = null;      // output ที่รอเล่น (รอจนปิดหน้าต่างโค้ดก่อน จะได้เห็นหุ่นยนต์เดิน)
    world.updaters.push((dt) => {
      if (pending !== null && world.controlsEnabled) { play(pending); pending = null; }
      if (bot.queue) { bot.wait -= dt; if (bot.wait <= 0) step(); }
      else if (bot.resetIn > 0) { bot.resetIn -= dt; if (bot.resetIn <= 0) home(); }
      const [x, z] = cellPos(bot.c, bot.r), k = Math.min(1, dt * 9);
      pip.position.x += (x - pip.position.x) * k;
      pip.position.z += (z - pip.position.z) * k;
      pip.rotation.y += (bot.yaw - pip.rotation.y) * k;
    });

    // พัดลมบนผนัง หมุนเมื่อซ่อมแล้ว
    const fans = [-5.2, 5.2].map((x) => {
      const g = new THREE.Group();
      g.position.set(x, 2.5, -7.9);
      g.add(new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 10, 32), world.mat.trim));
      for (let i = 0; i < 4; i++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.05, 0.04), world.mat.hull);
        b.rotation.z = i * Math.PI / 4;
        g.add(b);
      }
      world.scene.add(g);
      return g;
    });
    let fansOn = false;
    world.updaters.push((dt) => { if (fansOn) fans.forEach((f) => (f.rotation.z += dt * 7)); });

    const terms = {
      countdown: makeTerminal(world, { id: "countdown", title: "นับถอยหลังเปิดระบบ", x: -6.2, z: 3.2, rotY: Math.PI / 2 }),
      cells: makeTerminal(world, { id: "cells", title: "ตรวจเซลล์แบตเตอรี่", x: 6.2, z: 3.2, rotY: -Math.PI / 2 }),
      fans: makeTerminal(world, { id: "fans", title: "พัดลมระบายความร้อน", x: -6.2, z: -5, rotY: Math.PI / 2 }),
      robot: makeTerminal(world, { id: "robot", title: "หุ่นยนต์ซ่อม PIP", x: -2.6, z: 1.3, rotY: 0 }),
    };
    roomLights(world, [[-4, 4], [4, 4], [0, -1], [-4, -6], [4, -6]], { intensity: 1.7, ambient: 0.45 });
    world.addTrigger(exit.minX, exit.maxX, exit.minZ, exit.maxZ, () => ctx.onLevelComplete());

    let first = true, lastRun = null;
    return {
      terminals: terms,
      apply(state) {
        if (first) { first = false; layPath(state.level); home(); }
        const solved = (id) => !!state.terminals[id]?.solved;
        fansOn = solved("fans");
        goalMat.emissive.setHex(solved("robot") ? 0x34d17f : 0xffb547);
        const last = state.terminals.robot.last;
        if (last && last !== lastRun) {
          lastRun = last;
          // เดินตามชุดที่ 1 เสมอ เพราะเป็นชุดที่ตรงกับเส้นทางในห้อง
          if (last.verdict.firstOutput != null) pending = last.verdict.firstOutput;
        }
        door.setOpen(["countdown", "fans", "cells", "robot"].every(solved));
      },
    };
  },

  onSolved: {
    countdown: "MAYA: ระบบของห้องซ่อมบำรุงเริ่มทำงานแล้ว",
    fans: "MAYA: พัดลมหมุนครบทุกตัวแล้ว ลูปที่ดีต้องมีจุดเริ่ม เงื่อนไข และการเปลี่ยนแปลงค่า",
    cells: "MAYA: รู้พลังงานรวมของแบตเตอรี่แล้ว ไม่ว่าจะมีกี่เซลล์ก็ตาม",
    robot: "MAYA: โปรแกรมของ PIP ถูกต้องแล้ว ดูมันเดินไปที่จุดซ่อมได้เลย",
  },
  allSolved: "MAYA: ทุกระบบพร้อมแล้ว PIP จะออกไปซ่อมตัวยานให้ ประตูเปิดแล้ว เดินตามทางเดินออกไปได้เลย",

  // ฉากจบ (แสดงเมื่อเป็นด่านสุดท้ายใน levels/index.js)
  ending: {
    title: "ปิดรอยรั่วสำเร็จ",
    html: `<p>PIP นำอะไหล่จากยานขนส่งไปปิดรอยรั่วที่ตัวยานได้ครบทุกจุด ความดันภายในยานกลับมาคงที่เป็นครั้งแรกนับตั้งแต่ยานชน</p>
      <blockquote>“ฐาน LUNA-3 ถึง NORTHSTAR-7: สัญญาณของยานเสถียรขึ้นมาก ยานกู้ภัยยังเดินทางตามแผน ขอให้ลูกเรือดูแลระบบที่ซ่อมแล้วให้ทำงานต่อเนื่อง”</blockquote>
      <p>MAYA: ขอบคุณที่ช่วยกันกู้ยานมาถึงตรงนี้ งานที่ต้องทำซ้ำเป็นร้อยครั้ง ตอนนี้โปรแกรมของคุณทำแทนได้แล้ว</p>`,
  },
};
