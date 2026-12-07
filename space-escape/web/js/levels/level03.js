// ด่านที่ 3 (คู่กับบทเรียนที่ 3: ตัวดำเนินการ)
// ห้องเครื่องยนต์ (Engine Room): ห้องแบ่งเป็น 2 ส่วน ต้องกู้ส่วนควบคุมก่อน ประตูกั้นถึงจะเปิดเข้าไปที่แกนเครื่องยนต์
// กลไกใหม่: "ค่าเซนเซอร์เปลี่ยนตลอดเวลา" เกมจะเปลี่ยนค่าในบรรทัดเซนเซอร์แล้วรันซ้ำหลายชุด
//          โปรแกรมต้องคำนวณจากตัวแปรจริง ถ้าพิมพ์คำตอบตายตัวจะไม่ผ่าน
import * as THREE from "three";
import { buildRoom, makeTerminal, makeDoor, wallSign, wallWithGap, exitCorridor, roomLights } from "../ship-parts.js";
import { FONT_BODY, FONT_MONO } from "../world.js";

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
/** ปัดทศนิยม 1 ตำแหน่งแล้วแสดงแบบเดียวกับ C# (ไม่มี .0 ต่อท้าย) */
const r1 = (x) => String(Math.round(x * 10) / 10);
const fmtVars = (v) => Object.entries(v).map(([k, x]) => `${k} = ${x}`).join(", ");

// ---------- ค่าที่ใช้คำนวณคำตอบ (ต้องตรงกับที่ C# คำนวณ) ----------
const fuelOut = ({ seconds }) => `FUEL LEFT: ${Math.floor(seconds / 3600)} h ${Math.floor(seconds % 3600 / 60)} min ${seconds % 60} s`;
const loadOut = ({ used, total }) => {
  const load = used * 100 / total;
  return `LOAD: ${r1(load)}%\nOVERLOAD: ${load > 90 ? "True" : "False"}`;
};
const coolOut = ({ temp, pressure, pumpOn }) => {
  const alarm = temp >= 450 || pressure < 150 || pressure > 220 || !pumpOn;
  return `ALARM: ${alarm ? "True" : "False"}\nSTATUS: ${alarm ? "DANGER" : "NORMAL"}`;
};
const engineOut = ({ t1, t2, t3 }) => {
  const spread = Math.max(t1, t2, t3) - Math.min(t1, t2, t3);
  return `AVERAGE: ${r1((t1 + t2 + t3) / 3)}\nSPREAD: ${spread}\nBALANCED: ${spread <= 20 ? "True" : "False"}`;
};

// ค่าในโค้ดเริ่มต้น = ชุดทดสอบที่ 1 (ผู้เล่นเห็นผลของชุดนี้ตอนกดรัน)
const START = {
  fuel: { seconds: 7385 },
  load: { used: 7, total: 8 },
  cool: { temp: 412.5, pressure: 180, pumpOn: true },
  engine: { t1: 412, t2: 398, t3: 405 },
};
const tests = (first, more, out) => [first, ...more].map((vars) => ({ vars, label: fmtVars(vars), expected: out(vars) }));

export default {
  id: "lesson03",
  lesson: 3,
  title: "ด่าน 3: ห้องเครื่องยนต์",
  lessonTitle: "บทที่ 3: ตัวดำเนินการ",
  lessonLink: "../course.html#lesson03",
  spawn: [{ x: -1.2, z: 4.8, yaw: 0 }, { x: 1.2, z: 4.8, yaw: 0 }],

  intro: [
    "MAYA: ห้องเครื่องยนต์แบ่งเป็น 2 ส่วน ประตูกั้นแกนเครื่องยนต์จะเปิดเมื่อส่วนควบคุมด้านหน้ากลับมาทำงาน",
    "MAYA: ระวัง เซนเซอร์ในห้องนี้ส่งค่าเปลี่ยนไปมาตลอดเวลา ตอนตรวจ ฉันจะเปลี่ยนค่าในบรรทัดเซนเซอร์แล้วรันโปรแกรมซ้ำหลายชุด",
    "MAYA: โปรแกรมจึงต้องคำนวณจากตัวแปรจริง ถ้าพิมพ์คำตอบตายตัวไว้ จะผ่านแค่ชุดแรกเท่านั้น",
  ],
  outro: "เครื่องยนต์หลักกลับมาทำงานแล้ว ทางเดินข้างหน้าพาขึ้นไปยังสะพานเดินเรือ ห้องสุดท้ายก่อนติดต่อฐานได้",

  makeState() {
    return {
      fuel: shuffle([{ seconds: rnd(3601, 35999) }, { seconds: rnd(1, 59) }, { seconds: 3600 * rnd(1, 9) }, { seconds: rnd(60, 3599) }]),
      load: shuffle([pick([[37, 40], [19, 20], [47, 50]]), pick([[3, 40], [11, 20], [1, 8]]), pick([[13, 20], [27, 30]])])
        .map(([used, total]) => ({ used, total })),
      cool: shuffle([
        { temp: pick([455.0, 471.5, 450]), pressure: rnd(160, 210), pumpOn: true },
        { temp: pick([401.5, 425.0, 438.5]), pressure: pick([120, 149, 236]), pumpOn: true },
        { temp: pick([398.5, 410.0]), pressure: rnd(160, 210), pumpOn: false },
        { temp: pick([449.5, 430.0]), pressure: pick([150, 220]), pumpOn: true },
      ]),
      engine: shuffle([
        { t1: 430, t2: 395, t3: 401 },
        { t1: rnd(386, 392), t2: rnd(386, 392), t3: rnd(386, 392) },
        { t1: rnd(470, 520), t2: rnd(440, 465), t3: rnd(475, 500) },
      ]),
    };
  },

  terminals: [
    {
      id: "fuel",
      title: "ตัวจับเวลาเชื้อเพลิง",
      brief: `<p>เซนเซอร์บอกเวลาที่เชื้อเพลิงจะหมดเป็น <strong>วินาที</strong> แปลงเป็นชั่วโมง นาที และวินาที</p>
        <p>ตัวอย่าง 7385 วินาที = 2 ชั่วโมง 3 นาที 5 วินาที</p>
        <p>ใช้ <code>/</code> (หารจำนวนเต็ม) กับ <code>%</code> (เศษจากการหาร) ห้ามพิมพ์ตัวเลขคำตอบลงไปตรง ๆ เพราะเกมจะเปลี่ยนค่า <code>seconds</code> แล้วตรวจซ้ำ 5 ชุด</p>`,
      tests: (s) => tests(START.fuel, s.fuel, fuelOut),
      starter: [
        "// ตัวจับเวลาเชื้อเพลิง",
        "// บรรทัดค่าเซนเซอร์ห้ามลบ เกมจะเปลี่ยนค่านี้ตอนตรวจ",
        "int seconds = 7385;   // ค่าเซนเซอร์: เวลาที่เหลือ (วินาที)",
        "",
        "",
      ].join("\n"),
      hints: [
        "1 ชั่วโมง = 3600 วินาที ดังนั้นชั่วโมง = seconds / 3600",
        "นาที = (seconds % 3600) / 60 และวินาทีที่เหลือ = seconds % 60",
      ],
    },
    {
      id: "load",
      title: "มาตรวัดภาระเครื่องยนต์",
      brief: `<p>คำนวณว่าเครื่องยนต์ใช้กำลังไปกี่เปอร์เซ็นต์ (<code>used</code> ÷ <code>total</code> × 100) แล้ว <strong>ปัดทศนิยม 1 ตำแหน่ง</strong> ด้วย <code>Math.Round(ค่า, 1)</code></p>
        <p>บรรทัดที่ 2 บอกว่าภาระเกิน 90% หรือไม่ (มากกว่า 90 เท่านั้น ถ้าเท่ากับ 90 ยังไม่เกิน)</p>
        <p>ระวังกับดัก: <code>int</code> หาร <code>int</code> จะได้ <code>int</code> เสมอ</p>`,
      tests: (s) => tests(START.load, s.load, loadOut),
      starter: [
        "// มาตรวัดภาระเครื่องยนต์",
        "int used = 7;    // ค่าเซนเซอร์: กำลังที่ใช้อยู่",
        "int total = 8;   // ค่าเซนเซอร์: กำลังสูงสุด",
        "",
        "double load = used / total * 100;",
        "Console.WriteLine($\"LOAD: {load}%\");",
        "",
      ].join("\n"),
      hints: [
        "7 / 8 ได้ 0 เพราะเป็นการหารจำนวนเต็ม ให้แปลงตัวหนึ่งเป็น double ก่อน เช่น (double)used / total",
        "บรรทัดที่ 2 ใช้การเปรียบเทียบได้เลย เช่น {load > 90} จะแสดง True หรือ False",
      ],
    },
    {
      id: "coolant",
      title: "วาล์วน้ำหล่อเย็น",
      brief: `<p>แกนเครื่องยนต์ร้อนเกิน ระบบสัญญาณเตือนต้องตัดสินจากค่าเซนเซอร์ 3 ค่า</p>
        <p>สัญญาณเตือน (<code>ALARM</code>) ต้องเป็น <code>True</code> เมื่อเกิด <strong>อย่างน้อยหนึ่งข้อ</strong></p>
        <ul>
          <li>อุณหภูมิตั้งแต่ 450 องศาขึ้นไป</li>
          <li>แรงดันต่ำกว่า 150 หรือสูงกว่า 220</li>
          <li>ปั๊มไม่ทำงาน</li>
        </ul>
        <p>บรรทัดที่ 2 แสดง <code>DANGER</code> ถ้ามีสัญญาณเตือน ไม่อย่างนั้นแสดง <code>NORMAL</code> (ใช้ <code>?:</code>)</p>`,
      tests: (s) => tests(START.cool, s.cool, coolOut),
      starter: [
        "// วาล์วน้ำหล่อเย็น",
        "double temp = 412.5;   // ค่าเซนเซอร์: อุณหภูมิแกนเครื่อง (องศาเซลเซียส)",
        "int pressure = 180;    // ค่าเซนเซอร์: แรงดันน้ำหล่อเย็น (kPa)",
        "bool pumpOn = true;    // ค่าเซนเซอร์: ปั๊มทำงานอยู่หรือไม่",
        "",
        "",
      ].join("\n"),
      hints: [
        "รวมเงื่อนไขแบบ \"อย่างน้อยหนึ่งข้อ\" ด้วย || และกลับค่า bool ด้วย ! เช่น !pumpOn",
        "bool alarm = temp >= 450 || ...; แล้วใช้ alarm ? \"DANGER\" : \"NORMAL\"",
      ],
    },
    {
      id: "engine",
      title: "เครื่องยนต์หลัก",
      brief: `<p>โปรแกรมตรวจสมดุลเครื่องยนต์ทั้ง 3 ตัวมีบั๊ก ทั้งคอมไพล์ไม่ผ่านและคำนวณผิด</p>
        <ul>
          <li><code>AVERAGE</code> ค่าเฉลี่ยของอุณหภูมิ 3 ตัว ปัดทศนิยม 1 ตำแหน่ง</li>
          <li><code>SPREAD</code> ค่ามากสุดลบค่าน้อยสุด</li>
          <li><code>BALANCED</code> เป็น <code>True</code> เมื่อ SPREAD ไม่เกิน 20</li>
        </ul>`,
      tests: (s) => tests(START.engine, s.engine, engineOut),
      starter: [
        "// เครื่องยนต์หลัก: แก้บั๊กให้หมด (ห้ามลบบรรทัดค่าเซนเซอร์)",
        "int t1 = 412;   // ค่าเซนเซอร์: อุณหภูมิเครื่องยนต์ 1",
        "int t2 = 398;   // ค่าเซนเซอร์: อุณหภูมิเครื่องยนต์ 2",
        "int t3 = 405;   // ค่าเซนเซอร์: อุณหภูมิเครื่องยนต์ 3",
        "",
        "double average = t1 + t2 + t3 / 3;",
        "int spread = Math.Max(t1, t2, t3) - Math.Min(t1, t2, t3);",
        "",
        "Console.WriteLine($\"AVERAGE: {Math.Round(average, 1)}\");",
        "Console.WriteLine($\"SPREAD: {spread}\");",
        "Console.WriteLine($\"BALANCED: {spread <= 20}\");",
        "",
      ].join("\n"),
      hints: [
        "Math.Max และ Math.Min รับได้ครั้งละ 2 ค่า ซ้อนกันได้ เช่น Math.Max(t1, Math.Max(t2, t3))",
        "การหารทำก่อนการบวก ต้องใส่วงเล็บ และหารด้วย 3.0 เพื่อไม่ให้ทศนิยมหาย: (t1 + t2 + t3) / 3.0",
      ],
    },
  ],

  build(world, ctx) {
    world.starfield();
    const H = 4.2;
    buildRoom(world, { minX: -7, maxX: 7, minZ: -8, maxZ: 6, height: H, doorFront: { x0: -1.2, x1: 1.2, h: 2.7 } });
    // ผนังกั้นกลางห้องพร้อมประตู
    wallWithGap(world, -7, 7, -0.6, H, { x0: -1.2, x1: 1.2, h: 2.7 });
    const bulkhead = makeDoor(world, { x: 0, z: -0.6 });
    const door = makeDoor(world, { x: 0, z: -8.1 });
    const exit = exitCorridor(world, { doorZ: -8.1, title: "ด่าน 4: สะพานเดินเรือ", sub: "ใช้ความรู้บทที่ 4: รับและแสดงผล" });

    const label = (x, z, rotY, text) => wallSign(world, { x, y: 3.5, z, rotY, w: 4, h: 0.5, draw: (c, W, Hh) => {
      c.fillStyle = "#d9a640"; c.font = `700 68px ${FONT_BODY}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(text, W / 2, Hh / 2);
    } });
    label(0, -0.48, 0, "ENGINE CONTROL · ส่วนควบคุม");
    label(0, -7.98, 0, "REACTOR CORE · แกนเครื่องยนต์");

    // แกนเครื่องยนต์ (ทรงกระบอกเรืองแสง) ในส่วนหลังประตูกั้น
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x220a06, emissive: 0xff4a1a, emissiveIntensity: 1.6 });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, H, 32), coreMat);
    core.position.set(0, H / 2, -4.3);
    world.scene.add(core);
    for (const y of [0.4, H - 0.4]) world.box(2.4, 0.3, 2.4, world.mat.hullDark, 0, y, -4.3, { collide: false });
    world.addCollider(-1.2, 1.2, -5.5, -3.1);
    const coreLight = new THREE.PointLight(0xff4a1a, 3, 10, 1.4);
    coreLight.position.set(0, 2.2, -4.3);
    world.scene.add(coreLight);
    // ท่อตามผนัง
    for (const x of [-6.7, 6.7]) for (const y of [0.6, 1.4, 3.0])
      world.box(0.18, 0.18, 13.6, world.mat.hullDark, x, y, -1, { collide: false });

    // จอแสดงค่าเซนเซอร์ที่เปลี่ยนไปเรื่อย ๆ (บอกใบ้ว่าค่าไม่ได้คงที่)
    const board = wallSign(world, { x: -6.88, y: 2.3, z: 3.2, rotY: Math.PI / 2, w: 2.6, h: 1.3 });
    let boardSets = [];
    let boardT = 0, boardI = 0;
    const drawBoard = () => board.draw((c, W, Hh) => {
      const v = boardSets[boardI % boardSets.length] || START;
      c.fillStyle = "#06121a"; c.fillRect(0, 0, W, Hh);
      c.fillStyle = "#4fc3b8"; c.font = `600 44px ${FONT_BODY}`; c.fillText("ค่าเซนเซอร์ (สด)", 30, 66);
      c.font = `40px ${FONT_MONO}`; c.fillStyle = "#9ff2c8";
      const rows = [
        `seconds  = ${v.fuel.seconds}`, `used/total = ${v.load.used}/${v.load.total}`,
        `temp = ${v.cool.temp}  pressure = ${v.cool.pressure}`, `pumpOn = ${v.cool.pumpOn}`,
        `t1 t2 t3 = ${v.engine.t1} ${v.engine.t2} ${v.engine.t3}`,
      ];
      rows.forEach((r, i) => c.fillText(r, 30, 150 + i * 64));
      c.fillStyle = "#ffd27a"; c.font = `32px ${FONT_BODY}`;
      c.fillText("ค่าเปลี่ยนตลอดเวลา โปรแกรมต้องคำนวณจากตัวแปรเสมอ", 30, Hh - 30);
    });
    world.updaters.push((dt) => {
      boardT += dt;
      if (boardT > 2.5) { boardT = 0; boardI++; drawBoard(); }
    });

    const terms = {
      fuel: makeTerminal(world, { id: "fuel", title: "ตัวจับเวลาเชื้อเพลิง", x: -4.2, z: 1.0, rotY: Math.PI / 2 }),
      load: makeTerminal(world, { id: "load", title: "มาตรวัดภาระเครื่องยนต์", x: 4.2, z: 1.0, rotY: -Math.PI / 2 }),
      coolant: makeTerminal(world, { id: "coolant", title: "วาล์วน้ำหล่อเย็น", x: -4.2, z: -4.3, rotY: Math.PI / 2 }),
      engine: makeTerminal(world, { id: "engine", title: "เครื่องยนต์หลัก", x: 4.2, z: -4.3, rotY: -Math.PI / 2 }),
    };

    roomLights(world, [[-4, 3], [4, 3], [0, 1.5], [-4, -6], [4, -6]], { intensity: 1.6, ambient: 0.4 });
    const alarm = new THREE.PointLight(0xff2a1a, 0, 9, 1.5);
    alarm.position.set(0, 3.8, -6.5);
    world.scene.add(alarm);
    let cooled = false;
    world.updaters.push((dt, t) => {
      alarm.intensity = cooled ? 0 : 1.4 + Math.sin(t * 4) * 1.1;
      coreMat.emissiveIntensity = cooled ? 1.1 : 1.6 + Math.sin(t * 6) * 0.5;
      core.rotation.y += dt * (cooled ? 0.3 : 1.2);
    });

    world.addTrigger(exit.minX, exit.maxX, exit.minZ, exit.maxZ, () => ctx.onLevelComplete());

    let first = true;
    return {
      terminals: terms,
      apply(state) {
        if (first) {
          first = false;
          const L = state.level;
          boardSets = L.fuel.map((_, i) => ({ fuel: L.fuel[i], load: L.load[i % L.load.length], cool: L.cool[i % L.cool.length], engine: L.engine[i % L.engine.length] }));
          drawBoard();
        }
        const solved = (id) => !!state.terminals[id]?.solved;
        bulkhead.setOpen(solved("fuel") && solved("load"));
        const nowCooled = solved("coolant");
        if (nowCooled !== cooled) {
          cooled = nowCooled;
          coreMat.emissive.setHex(cooled ? 0x3ad0ff : 0xff4a1a);
          coreLight.color.setHex(cooled ? 0x3ad0ff : 0xff4a1a);
        }
        door.setOpen(["fuel", "load", "coolant", "engine"].every(solved));
      },
    };
  },

  onSolved: {
    fuel: "MAYA: ตัวจับเวลาเชื้อเพลิงคำนวณถูกทุกชุดแล้ว",
    load: "MAYA: มาตรวัดภาระกลับมาแล้ว",
    coolant: "MAYA: วาล์วน้ำหล่อเย็นเปิดแล้ว แกนเครื่องยนต์เริ่มเย็นลง",
    engine: "MAYA: เครื่องยนต์หลักสมดุลแล้ว",
  },
  // ข้อความเพิ่มเติมเมื่อกู้ส่วนควบคุมครบสองระบบ (ประตูกั้นเปิด)
  afterSolved(state, id) {
    const s = (t) => !!state.terminals[t]?.solved;
    if ((id === "fuel" || id === "load") && s("fuel") && s("load"))
      return "MAYA: ส่วนควบคุมพร้อมแล้ว ประตูกั้นแกนเครื่องยนต์เปิดแล้ว เข้าไปกู้ระบบด้านในต่อได้";
    return null;
  },
  allSolved: "MAYA: เครื่องยนต์พร้อมทุกระบบ ประตูทางออกเปิดแล้ว เดินไปตามทางเดินเพื่อขึ้นสะพานเดินเรือได้เลย",
};
