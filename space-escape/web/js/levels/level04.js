// ด่านที่ 4 (คู่กับบทเรียนที่ 4: รับและแสดงผล)
// สะพานเดินเรือ (Bridge): กู้ระบบให้ครบแล้วส่งรายงานถึงฐาน LUNA-3
// กลไกใหม่: โปรแกรมต้อง "รับ input" ด้วย Console.ReadLine() แล้วเกมป้อนข้อมูลทดสอบหลายชุด
//          รวมถึงข้อมูลที่ผิดรูปแบบหรือว่างเปล่า โปรแกรมต้องรับมือได้โดยไม่พัง
//          และเมื่อกู้ครบ ต้องเดินไปนั่งเก้าอี้กัปตันเพื่อรับสัญญาณ (จบด่าน)
import * as THREE from "three";
import { buildRoom, makeTerminal, wallSign, roomLights } from "../ship-parts.js";
import { FONT_BODY, FONT_MONO } from "../world.js";

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const lines = (...xs) => xs.join("\n") + "\n";

// รูปแบบตัวเลขให้ตรงกับ C# (InvariantCulture): N0 = คั่นหลักพัน, F2 = ทศนิยม 2 ตำแหน่ง
const n0 = (x) => Math.round(x).toLocaleString("en-US");
const f2 = (x) => x.toFixed(2);
const row = (a, b) => `${String(a).padEnd(10)}${String(b).padStart(5)}`;

const crewOut = (name, age) => `CREW: ${name}\nAGE NEXT YEAR: ${age + 1}`;
const navOut = (km, speed) => `DISTANCE: ${n0(km)} km\nETA: ${f2(km / speed / 3600)} h`;
const doorOut = (text) => {
  // ข้อมูลทดสอบมีแต่จำนวนเต็มบวก ข้อความที่ไม่ใช่ตัวเลข และค่าว่าง (int.TryParse ยอมให้มีช่องว่างหัวท้ายได้)
  const t = (text ?? "").trim();
  return /^\d+$/.test(t) ? `CODE: ${t.padStart(4, "0")}` : "CODE: INVALID";
};
const reportOut = (a, qa, b, qb) => [row("Item", "Qty"), row(a, qa), row(b, qb), row("TOTAL", qa + qb)].join("\n");

export default {
  id: "lesson04",
  lesson: 4,
  title: "ด่าน 4: สะพานเดินเรือ",
  lessonTitle: "บทที่ 4: รับและแสดงผล",
  lessonLink: "../course.html#lesson04",
  spawn: [{ x: -1.2, z: -4.2, yaw: Math.PI }, { x: 1.2, z: -4.2, yaw: Math.PI }],

  intro: [
    "MAYA: ยินดีต้อนรับสู่สะพานเดินเรือ ห้องนี้ใช้ติดต่อฐาน LUNA-3 ได้ ถ้าระบบทั้ง 4 กลับมาทำงาน",
    "MAYA: ระบบบนสะพานรับข้อมูลจากผู้ใช้ โปรแกรมต้องอ่าน input ด้วย Console.ReadLine() ฉันจะป้อนข้อมูลทดสอบให้หลายชุด",
    "MAYA: บางชุดเป็นข้อมูลผิดรูปแบบหรือว่างเปล่า โปรแกรมที่ดีต้องไม่พังเมื่อเจอข้อมูลแบบนั้น",
  ],

  outro: "ฐาน LUNA-3 ตอบกลับมาเป็นครั้งแรกนับตั้งแต่ยานชน ยานกู้ภัยจะมาถึงในอีก 72 ชั่วโมง และฐานส่งยานขนส่งไร้คนขับนำอะไหล่มาให้ก่อน ลูกเรือต้องไปเตรียมประตูเทียบยานที่ห้องปรับความดัน",

  makeState() {
    return {
      crew: [["Nok", 23], ["MAYA", 7], ["ต้นกล้า", 19], ["Ploy", rnd(20, 45)]],
      nav: [[384400, 30], [pick([54600000, 78340000, 225000000]), pick([17, 24, 28])], [pick([1500, 2250, 4200]), pick([0.75, 1.5, 2.5])]],
      door: ["42", pick(["abc", "12a", "สี่สอง"]), String(rnd(1000, 9999)), "", ` ${rnd(1, 9)} `],
      report: [
        ["Water", 12, "Battery", 3],
        [pick(["Oxygen", "Fuel"]), rnd(100, 400), pick(["Food", "Medkit"]), rnd(10, 99)],
        [pick(["Filter", "Wrench"]), rnd(1, 9), pick(["Cable", "Helmet"]), rnd(1, 9)],
      ],
    };
  },

  terminals: [
    {
      id: "crew",
      title: "ทะเบียนลูกเรือ",
      brief: `<p>ระบบทะเบียนต้องรับข้อมูลลูกเรือ 2 บรรทัดจาก input คือ <strong>ชื่อ</strong> และ <strong>อายุ</strong> แล้วแสดงชื่อกับอายุในปีหน้า</p>
        <p>ใช้ <code>Console.ReadLine()</code> สองครั้ง และแปลงอายุเป็น <code>int</code> ก่อนบวก 1</p>
        <p>เกมจะป้อน input ให้ 4 ชุด ชื่อไม่ซ้ำกัน และมีชื่อภาษาไทยด้วย</p>`,
      tests: (s) => s.crew.map(([name, age]) => ({ label: `${name} / ${age}`, stdin: lines(name, age), expected: crewOut(name, age) })),
      require: (code) => (/Console\s*\.\s*ReadLine\s*\(/.test(code) ? null : "ต้องอ่านข้อมูลด้วย Console.ReadLine()"),
      starter: "// ทะเบียนลูกเรือ: อ่านชื่อและอายุจาก input\n\n",
      hints: [
        "string name = Console.ReadLine() ?? \"\"; ใส่ ?? \"\" เพื่อกันกรณีได้ null",
        "int age = int.Parse(Console.ReadLine() ?? \"0\"); แล้วแสดง {age + 1}",
      ],
    },
    {
      id: "nav",
      title: "ระบบนำทาง",
      brief: `<p>ระบบนำทางรับ 2 บรรทัด: <strong>ระยะทาง</strong> (กิโลเมตร) และ <strong>ความเร็ว</strong> (กิโลเมตรต่อวินาที) ทั้งสองค่าอาจมีทศนิยม จึงใช้ <code>double</code></p>
        <ul>
          <li><code>DISTANCE:</code> ระยะทางแบบคั่นหลักพัน ไม่มีทศนิยม (รูปแบบ <code>N0</code>)</li>
          <li><code>ETA:</code> เวลาเดินทางเป็น <strong>ชั่วโมง</strong> ทศนิยม 2 ตำแหน่ง (รูปแบบ <code>F2</code>)</li>
        </ul>
        <p>เวลา (วินาที) = ระยะทาง ÷ ความเร็ว และ 1 ชั่วโมงมี 3600 วินาที</p>`,
      tests: (s) => s.nav.map(([km, sp]) => ({ label: `${km} km, ${sp} km/s`, stdin: lines(km, sp), expected: navOut(km, sp) })),
      require: (code) => (/Console\s*\.\s*ReadLine\s*\(/.test(code) ? null : "ต้องอ่านข้อมูลด้วย Console.ReadLine()"),
      starter: "// ระบบนำทาง\n\n",
      hints: [
        "double km = double.Parse(Console.ReadLine() ?? \"0\");",
        "ใส่รูปแบบหลังเครื่องหมาย : ในวงเล็บปีกกา เช่น {km:N0} และ {hours:F2}",
      ],
    },
    {
      id: "door",
      title: "ล็อกห้องหลบภัย",
      brief: `<p>แป้นรหัสห้องหลบภัยเสียหาย บางครั้งส่งตัวอักษรมั่ว ๆ หรือไม่ส่งอะไรมาเลย ระบบห้ามพัง</p>
        <p>อ่านรหัส 1 บรรทัด ถ้าแปลงเป็นจำนวนเต็มได้ ให้แสดงเป็นเลข <strong>4 หลักเติมศูนย์ข้างหน้า</strong> (รูปแบบ <code>D4</code>) ถ้าแปลงไม่ได้ให้แสดง <code>CODE: INVALID</code></p>
        <p>ข้อบังคับ: ต้องใช้ <code>int.TryParse</code> และตัวดำเนินการ <code>?:</code></p>
        <p>input บางชุดจะว่างเปล่า ซึ่งทำให้ <code>ReadLine()</code> คืนค่า <code>null</code></p>`,
      tests: (s) => s.door.map((t) => ({
        label: t === "" ? "(ไม่มี input)" : `"${t}"`, stdin: t === "" ? "" : lines(t), expected: doorOut(t === "" ? null : t),
      })),
      require: (code) =>
        (/int\s*\.\s*TryParse\s*\(/.test(code) ? null : "ต้องใช้ int.TryParse เพื่อแปลงอย่างปลอดภัย") ||
        (/\?[^?.;]*:/.test(code) ? null : "ต้องใช้ตัวดำเนินการ ?: เพื่อเลือกข้อความที่จะแสดง"),
      starter: "// ล็อกห้องหลบภัย\n\n",
      hints: [
        "bool ok = int.TryParse(Console.ReadLine(), out int code); ถ้าแปลงไม่ได้ ok จะเป็น false และไม่พัง",
        "Console.WriteLine(ok ? $\"CODE: {code:D4}\" : \"CODE: INVALID\");",
      ],
    },
    {
      id: "report",
      title: "รายงานถึงฐาน",
      brief: `<p>ฐาน LUNA-3 ต้องการรายงานเสบียงเป็นตาราง อ่าน input 4 บรรทัด คือ ชื่อของชิ้นที่ 1, จำนวน, ชื่อของชิ้นที่ 2, จำนวน แล้วแสดงตาราง 4 แถว</p>
        <ul>
          <li>คอลัมน์ชื่อกว้าง 10 ตัวอักษร ชิดซ้าย (<code>,-10</code>)</li>
          <li>คอลัมน์จำนวนกว้าง 5 ตัวอักษร ชิดขวา (<code>,5</code>)</li>
          <li>แถวแรกเป็นหัวตาราง <code>Item</code> กับ <code>Qty</code> และแถวสุดท้ายเป็น <code>TOTAL</code> ผลรวมของจำนวน</li>
        </ul>`,
      tests: (s) => s.report.map(([a, qa, b, qb]) => ({ label: `${a} ${qa}, ${b} ${qb}`, stdin: lines(a, qa, b, qb), expected: reportOut(a, qa, b, qb) })),
      require: (code) => (/Console\s*\.\s*ReadLine\s*\(/.test(code) ? null : "ต้องอ่านข้อมูลด้วย Console.ReadLine()"),
      starter: [
        "// รายงานถึงฐาน",
        "Console.WriteLine($\"{\"Item\",-10}{\"Qty\",5}\");",
        "",
        "",
      ].join("\n"),
      hints: [
        "อ่านทีละบรรทัดตามลำดับ: ชื่อ 1, จำนวน 1, ชื่อ 2, จำนวน 2 (จำนวนต้องแปลงเป็น int เพื่อนำมารวมกัน)",
        "แต่ละแถวเขียนแบบเดียวกับหัวตาราง เช่น $\"{item1,-10}{qty1,5}\"",
      ],
    },
  ],

  build(world, ctx) {
    world.starfield();
    // ดวงจันทร์ที่ตั้งฐาน LUNA-3 นอกหน้าต่าง
    const moon = new THREE.Mesh(new THREE.SphereGeometry(14, 48, 32), new THREE.MeshBasicMaterial({ color: 0xb9c2cc }));
    moon.position.set(30, 14, 150);
    world.scene.add(moon);
    const H = 3.8;
    buildRoom(world, { minX: -8, maxX: 8, minZ: -6, maxZ: 5, height: H, windowBack: { x0: -6, x1: 6, y0: 0.9, y1: 3.3 } });

    wallSign(world, { x: 0, y: 3.2, z: -5.98, rotY: 0, w: 3.6, h: 0.5, draw: (c, W, Hh) => {
      c.fillStyle = "#d9a640"; c.font = `700 72px ${FONT_BODY}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("BRIDGE · สะพานเดินเรือ", W / 2, Hh / 2);
    } });

    // จอหลักเหนือหน้าต่าง: แสดงสถานะการติดต่อฐาน
    const screen = wallSign(world, { x: 0, y: 3.55, z: 4.88, rotY: Math.PI, w: 4.2, h: 0.45 });
    const paintScreen = (n, done) => screen.draw((c, W, Hh) => {
      c.fillStyle = done ? "#0f3324" : "#06121a"; c.fillRect(0, 0, W, Hh);
      const text = done ? "LUNA-3 ตอบกลับแล้ว · นั่งเก้าอี้กัปตันเพื่อรับสัญญาณ" : `ระบบพร้อม ${n}/4 · ยังติดต่อฐาน LUNA-3 ไม่ได้`;
      c.fillStyle = done ? "#34d17f" : "#4fc3b8"; c.textAlign = "center"; c.textBaseline = "middle";
      let size = 60;   // ย่อตัวอักษรจนข้อความพอดีกับจอ
      do { c.font = `600 ${size}px ${FONT_BODY}`; size -= 2; } while (c.measureText(text).width > W * 0.92 && size > 20);
      c.fillText(text, W / 2, Hh / 2);
    });

    // แผงควบคุมหน้าหน้าต่าง (ตกแต่ง)
    world.box(10, 0.9, 0.8, world.mat.hullDark, 0, 0.45, 3.9);
    const consoleGlow = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.04, 0.6),
      new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0x2a6f8a, emissiveIntensity: 1 }));
    consoleGlow.position.set(0, 0.92, 3.9);
    world.scene.add(consoleGlow);

    // เก้าอี้กัปตันกลางห้อง และวงแหวนบนพื้นที่สว่างขึ้นเมื่อกู้ครบ
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.15, 0.8), world.mat.trim);
    seat.position.y = 0.55;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.12), world.mat.hullDark);
    back.position.set(0, 1.05, -0.4);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.5, 12), world.mat.hullDark);
    post.position.y = 0.25;
    chair.add(seat, back, post);
    chair.position.set(0, 0, 0.6);
    world.scene.add(chair);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x34d17f, transparent: true, opacity: 0 });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.1, 48), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.02, 0.6);
    world.scene.add(ring);

    const terms = {
      crew: makeTerminal(world, { id: "crew", title: "ทะเบียนลูกเรือ", x: -6.6, z: -2.4, rotY: Math.PI / 2 }),
      nav: makeTerminal(world, { id: "nav", title: "ระบบนำทาง", x: -4.2, z: 2.9, rotY: Math.PI }),
      door: makeTerminal(world, { id: "door", title: "ล็อกห้องหลบภัย", x: 6.6, z: -2.4, rotY: -Math.PI / 2 }),
      report: makeTerminal(world, { id: "report", title: "รายงานถึงฐาน", x: 4.2, z: 2.9, rotY: Math.PI }),
    };

    roomLights(world, [[-5, -3], [5, -3], [0, -1], [-5, 2], [5, 2]], { intensity: 1.5, ambient: 0.4, color: 0xcfe0ff });

    let allDone = false, ended = false;
    world.updaters.push((dt, t) => {
      ringMat.opacity = allDone ? 0.55 + Math.sin(t * 3) * 0.3 : 0;
      moon.rotation.y += dt * 0.01;
      const p = world.player.pos;
      if (allDone && !ended && Math.hypot(p.x - chair.position.x, p.z - chair.position.z) < 1.1) {
        ended = true;
        ctx.onLevelComplete();
      }
    });

    return {
      terminals: terms,
      apply(state) {
        const ids = ["crew", "nav", "door", "report"];
        const n = ids.filter((id) => state.terminals[id]?.solved).length;
        allDone = n === ids.length;
        paintScreen(n, allDone);
        consoleGlow.material.emissive.setHex(allDone ? 0x34d17f : 0x2a6f8a);
      },
    };
  },

  onSolved: {
    crew: "MAYA: ทะเบียนลูกเรือพร้อมแล้ว ระบบรับชื่อภาษาไทยได้ด้วย",
    nav: "MAYA: ระบบนำทางคำนวณเวลาเดินทางได้แล้ว",
    door: "MAYA: ล็อกห้องหลบภัยรับมือกับข้อมูลผิดรูปแบบได้แล้ว TryParse ช่วยให้โปรแกรมไม่พัง",
    report: "MAYA: รายงานเสบียงจัดรูปแบบเรียบร้อยแล้ว พร้อมส่งถึงฐาน",
  },
  allSolved: "MAYA: ทุกระบบบนสะพานพร้อมแล้ว ฐาน LUNA-3 กำลังตอบกลับ เดินไปนั่งที่เก้าอี้กัปตันกลางห้องเพื่อรับสัญญาณ",
};
