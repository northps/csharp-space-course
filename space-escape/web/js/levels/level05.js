// ด่านที่ 5 (คู่กับบทเรียนที่ 5: เงื่อนไข)
// ห้องปรับความดัน (Airlock): เตรียมประตูเทียบยานให้พร้อมรับยานขนส่งจากฐาน LUNA-3
// กลไกใหม่: โดรนรักษาความปลอดภัยลาดตระเวนขวางทาง ต้องเดินหลบไปให้ถึงเทอร์มินัลของมัน
//          แล้วแก้โปรแกรมให้โดรนแยกแยะลูกเรือได้ และเกมตรวจ "ค่าขอบ" ของเงื่อนไขทุกข้อ
import * as THREE from "three";
import { buildRoom, makeTerminal, makeDoor, wallSign, wallWithGap, exitCorridor, dataSign, roomLights, crate } from "../ship-parts.js";
import { FONT_BODY } from "../world.js";

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const lines = (...xs) => xs.join("\n") + "\n";
const readsInput = (code) => (/Console\s*\.\s*ReadLine\s*\(/.test(code) ? null : "ต้องอ่านข้อมูลด้วย Console.ReadLine()");

// ---------- คำตอบของแต่ละเทอร์มินัล ----------
const oxygenOut = (o) => "OXYGEN: " + (o < 0 || o > 100 ? "SENSOR ERROR" : o >= 60 ? "NORMAL" : o >= 20 ? "WARNING" : "DANGER");
const droneOut = (card, d) => {
  if (card.trim().toLowerCase() === "crew") return "DRONE: PASS";
  if (d < 5) return "DRONE: STOP\nLIGHT: RED\nALARM: ON";
  return d < 15 ? "DRONE: WARN" : "DRONE: PATROL";
};
const commandOut = (c) => ({ open: "DOOR: OPENING", close: "DOOR: CLOSING", scan: "SCAN: RUNNING", check: "SCAN: RUNNING" }[c] || "UNKNOWN COMMAND");
const airlockOut = (power, code, pressure, real) => "AIRLOCK: " + (
  power !== "on" ? "NO POWER" : code !== real ? "WRONG CODE" : pressure < 95 ? "LOW PRESSURE" : pressure > 105 ? "HIGH PRESSURE" : "OPEN");

const DRONE_Z = [0.1, -2.1];     // แนวลาดตระเวนของโดรนแต่ละตัว
const DRONE_RADIUS = 1.05;
const CHECKPOINT = { x: 0, z: 3.2 };

export default {
  id: "lesson05",
  lesson: 5,
  title: "ด่าน 5: ห้องปรับความดัน",
  lessonTitle: "บทที่ 5: เงื่อนไข",
  lessonLink: "../course.html#lesson05",
  spawn: [{ x: -1.2, z: 6.8, yaw: 0 }, { x: 1.2, z: 6.8, yaw: 0 }],

  intro: [
    "MAYA: ฐาน LUNA-3 ส่งยานขนส่งไร้คนขับนำอะไหล่มาให้ก่อนยานกู้ภัย เราต้องเปิดประตูเทียบยานให้ทัน",
    "MAYA: ระบบในห้องนี้ต้องตัดสินใจเองตามสถานการณ์ โปรแกรมจึงต้องใช้เงื่อนไขให้ครบทุกทาง",
    "MAYA: ระวังโดรนรักษาความปลอดภัยหลังประตูแรก มันจำลูกเรือไม่ได้ ถ้าเข้าไปในวงแสงสีแดง จะถูกพากลับมาที่จุดเริ่ม",
  ],

  makeState() {
    const code = rnd(1000, 9998);
    return { code, wrong: code + 1, far: rnd(16, 60), mid: rnd(6, 13), ok: rnd(97, 103) };
  },

  terminals: [
    {
      id: "oxygen",
      title: "ระบบเตือนออกซิเจน",
      brief: `<p>อ่านระดับออกซิเจนเป็นจำนวนเต็ม 1 บรรทัด แล้วแสดงสถานะตามตาราง</p>
        <ul>
          <li>ต่ำกว่า 0 หรือสูงกว่า 100 → <code>SENSOR ERROR</code></li>
          <li>ตั้งแต่ 60 ขึ้นไป → <code>NORMAL</code></li>
          <li>ตั้งแต่ 20 ขึ้นไป → <code>WARNING</code></li>
          <li>ต่ำกว่า 20 → <code>DANGER</code></li>
        </ul>
        <p>เกมจะตรวจ <strong>ค่าขอบ</strong> เช่น 59 กับ 60 และ 19 กับ 20 ด้วย</p>`,
      tests: () => [75, 60, 59, 20, 19, 0, 100, 101, -1].map((o) => ({ label: `ออกซิเจน ${o}`, stdin: lines(o), expected: oxygenOut(o) })),
      require: (code) => readsInput(code) || (/\b(if|switch)\b/.test(code) ? null : "ต้องใช้ if หรือ switch ในการตัดสินใจ"),
      starter: [
        "// ระบบเตือนออกซิเจน",
        "int oxygen = int.Parse(Console.ReadLine() ?? \"0\");",
        "",
        "",
      ].join("\n"),
      hints: [
        "ตรวจค่าที่เป็นไปไม่ได้ก่อน: if (oxygen < 0 || oxygen > 100) { ... }",
        "ต่อด้วย else if (oxygen >= 60) แล้ว else if (oxygen >= 20) และปิดท้ายด้วย else โปรแกรมจะทำเฉพาะทางแรกที่เป็นจริง",
      ],
    },
    {
      id: "drone",
      title: "โดรนรักษาความปลอดภัย",
      brief: `<p>โปรแกรมของโดรนคอมไพล์ผ่าน แต่ <strong>ตัดสินใจผิด</strong> มันอ่านข้อมูล 2 บรรทัด คือ บัตรของคนที่พบ และระยะห่างเป็นเมตร</p>
        <p>พฤติกรรมที่ถูกต้อง</p>
        <ul>
          <li>บัตรเป็น <code>crew</code> → แสดงแค่ <code>DRONE: PASS</code> โดยไม่สนตัวพิมพ์เล็ก/ใหญ่และช่องว่างหัวท้าย</li>
          <li>ใกล้กว่า 5 เมตร → <code>DRONE: STOP</code> ตามด้วย <code>LIGHT: RED</code> และ <code>ALARM: ON</code></li>
          <li>ใกล้กว่า 15 เมตร → <code>DRONE: WARN</code></li>
          <li>นอกนั้น → <code>DRONE: PATROL</code></li>
        </ul>`,
      tests: (s) => [["crew", 3], ["guest", s.far], ["guest", 15], ["guest", s.mid], ["guest", 5], ["guest", 4], [" CREW ", 2]]
        .map(([card, d]) => ({ label: `บัตร "${card}" ระยะ ${d}`, stdin: lines(card, d), expected: droneOut(card, d) })),
      require: readsInput,
      starter: [
        "// โดรนรักษาความปลอดภัย: คอมไพล์ผ่าน แต่ตัดสินใจผิด ช่วยแก้ให้ถูก",
        "string card = Console.ReadLine() ?? \"\";",
        "int distance = int.Parse(Console.ReadLine() ?? \"0\");",
        "bool isCrew = card == \"crew\";",
        "",
        "if (isCrew)",
        "{",
        "    Console.WriteLine(\"DRONE: PASS\");",
        "}",
        "else if (distance < 15)",
        "{",
        "    Console.WriteLine(\"DRONE: WARN\");",
        "}",
        "else if (distance < 5)",
        "{",
        "    Console.WriteLine(\"DRONE: STOP\");",
        "}",
        "else",
        "{",
        "    Console.WriteLine(\"DRONE: PATROL\");",
        "}",
        "",
        "if (!isCrew && distance < 5)",
        "    Console.WriteLine(\"LIGHT: RED\");",
        "    Console.WriteLine(\"ALARM: ON\");",
        "",
      ].join("\n"),
      hints: [
        "มีจุดผิด 3 จุด: if ที่ไม่มีปีกกา, ลำดับของเงื่อนไขระยะทาง และการเทียบข้อความบนบัตร",
        "if ที่ไม่มี { } คุมแค่คำสั่งเดียว และเงื่อนไขที่แคบกว่า (< 5) ต้องอยู่ก่อนเงื่อนไขที่กว้างกว่า (< 15)",
        "เทียบข้อความโดยไม่สนช่องว่างและตัวพิมพ์ด้วย card.Trim().ToLower() == \"crew\"",
      ],
    },
    {
      id: "command",
      title: "แผงสั่งงานด้วยข้อความ",
      brief: `<p>อ่านคำสั่ง 1 บรรทัด แล้วตอบตามตาราง</p>
        <ul>
          <li><code>open</code> → <code>DOOR: OPENING</code></li>
          <li><code>close</code> → <code>DOOR: CLOSING</code></li>
          <li><code>scan</code> หรือ <code>check</code> → <code>SCAN: RUNNING</code></li>
          <li>คำสั่งอื่นทั้งหมด → <code>UNKNOWN COMMAND</code></li>
        </ul>
        <p>ข้อบังคับ: ต้องใช้ <code>switch</code> (แบบปกติหรือ switch expression ก็ได้)</p>`,
      tests: () => ["open", "close", "scan", "check", "dance"].map((c) => ({ label: c, stdin: lines(c), expected: commandOut(c) })),
      require: (code) => readsInput(code) || (/\bswitch\b/.test(code) ? null : "ต้องใช้ switch ในโค้ด"),
      starter: "// แผงสั่งงานด้วยข้อความ\nstring command = Console.ReadLine() ?? \"\";\n\n",
      hints: [
        "switch (command) { case \"open\": ...; break; } ทุกกรณีต้องจบด้วย break;",
        "เขียน case \"scan\": กับ case \"check\": ติดกันเพื่อใช้โค้ดร่วมกัน และใช้ default: สำหรับคำสั่งอื่น",
      ],
    },
    {
      id: "airlock",
      title: "ประตูเทียบยาน",
      brief: `<p>อ่านข้อมูล 3 บรรทัด: ไฟ (<code>on</code> หรือ <code>off</code>), รหัส (จำนวนเต็ม) และความดัน (จำนวนเต็ม) แล้วแสดง <strong>เหตุผลแรกที่พบ</strong> ตามลำดับนี้</p>
        <ol>
          <li>ไฟไม่ใช่ <code>on</code> → <code>AIRLOCK: NO POWER</code></li>
          <li>รหัสไม่ตรง → <code>AIRLOCK: WRONG CODE</code></li>
          <li>ความดันต่ำกว่า 95 → <code>AIRLOCK: LOW PRESSURE</code></li>
          <li>ความดันสูงกว่า 105 → <code>AIRLOCK: HIGH PRESSURE</code></li>
          <li>ผ่านทุกข้อ → <code>AIRLOCK: OPEN</code></li>
        </ol>
        <p>รหัสที่ถูกต้องอยู่บน <strong>ป้ายที่ผนังด้านขวา</strong> ของห้องนี้ (สุ่มใหม่ทุกห้อง)</p>`,
      tests: (s) => [
        ["ไฟดับ รหัสผิด", "off", s.wrong, 50], ["รหัสผิด", "on", s.wrong, s.ok], ["ความดัน 94", "on", s.code, 94], ["ความดัน 95", "on", s.code, 95],
        ["ความดัน 105", "on", s.code, 105], ["ความดัน 106", "on", s.code, 106], ["ไฟดับ อย่างอื่นปกติ", "off", s.code, s.ok], ["ปกติทุกอย่าง", "on", s.code, s.ok],
      ].map(([label, p, c, pr]) => ({ label, stdin: lines(p, c, pr), expected: airlockOut(p, c, pr, s.code) })),
      hideExpected: true,
      wrongHint: "ตรวจลำดับของเงื่อนไข ค่าขอบ 95 กับ 105 และรหัสบนป้ายที่ผนังด้านขวา",
      require: (code) => readsInput(code) || (/\b(if|switch)\b/.test(code) ? null : "ต้องใช้ if หรือ switch ในการตัดสินใจ"),
      starter: [
        "// ประตูเทียบยาน: ตรวจเหตุที่เปิดไม่ได้ก่อน ทีละข้อ",
        "string power = Console.ReadLine() ?? \"\";",
        "int code = int.Parse(Console.ReadLine() ?? \"0\");",
        "int pressure = int.Parse(Console.ReadLine() ?? \"0\");",
        "",
        "",
      ].join("\n"),
      hints: [
        "เริ่มจากเหตุที่เปิดไม่ได้: if (power != \"on\") { ... } else if (code != รหัสบนป้าย) { ... }",
        "ปิดท้ายด้วย else สำหรับกรณีที่ผ่านทุกข้อ ไม่ต้องซ้อน if หลายชั้น",
      ],
    },
  ],

  build(world, ctx) {
    world.starfield();
    const H = 3.8;
    buildRoom(world, { minX: -5, maxX: 5, minZ: -12, maxZ: 8, height: H, doorFront: { x0: -1.2, x1: 1.2, h: 2.7 } });
    const gap = { x0: -1.2, x1: 1.2, h: 2.7 };
    wallWithGap(world, -5, 5, 2, H, gap);
    wallWithGap(world, -5, 5, -5.4, H, gap);
    const doorA = makeDoor(world, { x: 0, z: 2 });
    const doorB = makeDoor(world, { x: 0, z: -5.4 });
    const outer = makeDoor(world, { x: 0, z: -12.1 });
    const exit = exitCorridor(world, { doorZ: -12.1, title: "ท่าเทียบยาน", sub: "ยานขนส่งจากฐาน LUNA-3" });

    const label = (z, text) => wallSign(world, { x: 0, y: 3.25, z, rotY: 0, w: 3.8, h: 0.45, draw: (c, W, Hh) => {
      c.fillStyle = "#d9a640"; c.font = `700 62px ${FONT_BODY}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(text, W / 2, Hh / 2);
    } });
    label(2.12, "SECURITY ZONE · เขตโดรนลาดตระเวน");
    label(-5.28, "AIRLOCK · ห้องปรับความดัน");
    label(-11.98, "DOCKING PORT · ประตูเทียบยาน");

    crate(world, { x: 4.2, z: 6.8, color: 0x4d5b6b });
    crate(world, { x: -4.2, z: -10.8, color: 0x4d5b6b });

    const terms = {
      oxygen: makeTerminal(world, { id: "oxygen", title: "ระบบเตือนออกซิเจน", x: -3.9, z: 4.4, rotY: Math.PI / 2 }),
      drone: makeTerminal(world, { id: "drone", title: "โดรนรักษาความปลอดภัย", x: -3.2, z: -4.7, rotY: 0 }),
      command: makeTerminal(world, { id: "command", title: "แผงสั่งงานด้วยข้อความ", x: 3.2, z: -4.7, rotY: 0 }),
      airlock: makeTerminal(world, { id: "airlock", title: "ประตูเทียบยาน", x: -3.9, z: -8.6, rotY: Math.PI / 2 }),
    };

    roomLights(world, [[0, 5], [0, -1.5], [0, -8.8]], { intensity: 1.9, ambient: 0.45, distance: 11 });

    // โดรน: ลอยไปมาซ้าย-ขวา มีวงแสงบนพื้นบอกเขตตรวจจับ
    const drones = DRONE_Z.map((z, i) => {
      const g = new THREE.Group();
      const eye = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff3b30, emissiveIntensity: 2 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), world.mat.hull);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 10, 28), world.mat.trim);
      ring.rotation.x = Math.PI / 2;
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), eye);
      lens.position.set(0, -0.05, 0.22);
      const lamp = new THREE.PointLight(0xff3b30, 1.2, 4);
      const spotMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.32, depthWrite: false });
      const spot = new THREE.Mesh(new THREE.CircleGeometry(DRONE_RADIUS, 40), spotMat);
      spot.rotation.x = -Math.PI / 2;
      spot.position.y = -2.08;
      g.add(body, ring, lens, lamp, spot);
      g.position.set(0, 2.1, z);
      world.scene.add(g);
      return { g, eye, lamp, spotMat, phase: i * Math.PI * 0.7, dir: i ? -1 : 1 };
    });
    let safe = false, clock = 0;
    world.updaters.push((dt) => {
      clock += dt;
      drones.forEach((d, i) => {
        const homeX = i ? 4.3 : -4.3;
        // ซ่อมแล้ว: กลับไปจอดข้างผนัง
        if (safe) d.g.position.x += (homeX - d.g.position.x) * Math.min(1, dt * 1.5);
        else d.g.position.x = d.dir * 3.7 * Math.sin(clock * 0.85 + d.phase);
        d.g.position.y = 2.1 + Math.sin(clock * 2 + i) * 0.01;
        const p = world.player.pos;
        // ไม่จับขณะเปิดหน้าต่างเขียนโค้ด เพื่อไม่ให้ตำแหน่งเปลี่ยนโดยไม่รู้ตัว
        if (!safe && world.controlsEnabled && Math.hypot(p.x - d.g.position.x, p.z - d.g.position.z) < DRONE_RADIUS) {
          p.set(CHECKPOINT.x, 0, CHECKPOINT.z);
          world.player.yaw = 0;
          ctx.toast("โดรนตรวจพบ! กลับมาที่จุดเริ่มหน้าประตู");
        }
      });
    });

    world.addTrigger(exit.minX, exit.maxX, exit.minZ, exit.maxZ, () => ctx.onLevelComplete());

    let first = true;
    return {
      terminals: terms,
      apply(state) {
        if (first) {
          first = false;
          dataSign(world, { x: 4.98, y: 1.9, z: -8.6, rotY: -Math.PI / 2, label: "รหัสประตูเทียบยาน", value: state.level.code, unit: "จำนวนเต็ม", color: "#d9a640" });
        }
        const solved = (id) => !!state.terminals[id]?.solved;
        safe = solved("drone");
        drones.forEach((d) => {
          d.eye.emissive.setHex(safe ? 0x34d17f : 0xff3b30);
          d.lamp.color.setHex(safe ? 0x34d17f : 0xff3b30);
          d.spotMat.opacity = safe ? 0 : 0.32;
        });
        doorA.setOpen(solved("oxygen"));
        doorB.setOpen(solved("drone") && solved("command"));
        outer.setOpen(["oxygen", "drone", "command", "airlock"].every(solved));
      },
    };
  },

  onSolved: {
    oxygen: "MAYA: ระบบเตือนออกซิเจนทำงานแล้ว ประตูเขตโดรนเปิดแล้ว รอจังหวะแล้วเดินหลบวงแสงสีแดงไปให้ถึงเทอร์มินัลด้านใน",
    drone: "MAYA: โดรนจำลูกเรือได้แล้ว และกลับไปจอดที่เดิม ตอนนี้เดินผ่านได้อย่างปลอดภัย",
    command: "MAYA: แผงสั่งงานเข้าใจคำสั่งแล้ว",
    airlock: "MAYA: ประตูเทียบยานตรวจสอบเงื่อนไขครบทุกข้อแล้ว",
  },
  afterSolved(state, id) {
    const s = (t) => !!state.terminals[t]?.solved;
    return (id === "drone" || id === "command") && s("drone") && s("command")
      ? "MAYA: ประตูห้องปรับความดันเปิดแล้ว เข้าไปเตรียมประตูเทียบยานได้เลย" : null;
  },
  allSolved: "MAYA: ประตูเทียบยานเปิดแล้ว เดินไปที่ท่าเทียบยานเพื่อรับอะไหล่จากฐาน LUNA-3 ได้เลย",

  // ฉากจบ (แสดงเมื่อเป็นด่านสุดท้ายใน levels/index.js)
  ending: {
    title: "ยานขนส่งเทียบท่าสำเร็จ",
    html: `<p>ยานขนส่งไร้คนขับจากฐาน LUNA-3 เทียบท่ากับ NORTHSTAR-7 อย่างปลอดภัย ลูกเรือได้รับอะไหล่ อาหาร และถังออกซิเจนสำรองแล้ว</p>
      <blockquote>“ฐาน LUNA-3 ถึง NORTHSTAR-7: ยืนยันการเทียบท่าแล้ว ยานกู้ภัยกำลังเดินทางตามมา ขอให้ใช้อะไหล่ชุดนี้ซ่อมระบบที่เหลือระหว่างรอ”</blockquote>
      <p>MAYA: ขอบคุณที่ช่วยกันกู้ยานมาถึงตรงนี้ ตอนนี้ระบบของยานตัดสินใจเองได้แล้ว เพราะโปรแกรมที่คุณเขียน</p>`,
  },
};
