// ด่านที่ 7 (คู่กับบทเรียนที่ 7: เมธอด)
// ดาดฟ้าวิศวกรรม (Engineering Deck): เตาปฏิกรณ์ร้อนเกินไป เพราะเมธอดควบคุมในระบบหายไป
// กลไกใหม่: เกม "เรียกเมธอด" ที่ผู้เล่นเขียนโดยตรง (tests แบบ call) และเตาปฏิกรณ์ในห้องเรียก Cooling(temp) ไปเรื่อย ๆ
//          ค่าที่เมธอดคืนมาคือระดับการเปิดวาล์วจริง ๆ ถ้าคืนค่าผิดจะเห็นเตาร้อนขึ้น
import * as THREE from "three";
import { buildRoom, makeTerminal, makeDoor, wallSign, exitCorridor, roomLights, crate } from "../ship-parts.js";
import { FONT_BODY, FONT_MONO } from "../world.js";

const lines = (...xs) => xs.join("\n") + "\n";
const print = (expr) => `Console.WriteLine(${expr});`;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const cooling = (t) => clamp((t - 50) * 2, 0, 100);
const noComments = (code) => code.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

const PROBE_MAX = 120;   // เตาเรียกเมธอดด้วยอุณหภูมิ 0 ถึง 120

export default {
  id: "lesson07",
  lesson: 7,
  title: "ด่าน 7: ดาดฟ้าวิศวกรรม",
  lessonTitle: "บทที่ 7: เมธอด",
  lessonLink: "../course.html#lesson07",
  spawn: [{ x: -1.2, z: 6.8, yaw: 0 }, { x: 1.2, z: 6.8, yaw: 0 }],

  intro: [
    "MAYA: นี่คือดาดฟ้าวิศวกรรม เตาปฏิกรณ์ร้อนเกินไป เพราะเมธอดที่ใช้ควบคุมระบบหายไปตอนยานชน",
    "MAYA: ห้องนี้ต่างจากห้องก่อน ๆ ยานจะเรียกเมธอดของคุณเอง ด้วยค่าที่คุณไม่ได้เขียนไว้ในโค้ด",
    "MAYA: ชื่อเมธอด พารามิเตอร์ และค่าที่ส่งกลับ ต้องตรงตามที่แต่ละเทอร์มินัลกำหนด",
  ],

  makeState: () => ({}),

  terminals: [
    {
      id: "alert",
      title: "ระบบแจ้งเตือน",
      brief: `<p>เขียนเมธอด <code>Alert</code> ที่รับข้อความ <code>message</code> และระดับ <code>level</code> แล้วแสดงผลแบบนี้</p>
        <pre class="expected">[LEVEL 3] COOLANT LEAK</pre>
        <p>ถ้าผู้เรียกไม่ส่ง <code>level</code> มา ให้ใช้ระดับ 1 เมธอดนี้ไม่ส่งค่ากลับ</p>
        <p>สองบรรทัดแรกคือการเรียกใช้ ไม่ต้องแก้ หลังจากนั้นยานจะเรียก <code>Alert</code> ด้วยข้อความอื่นด้วย</p>`,
      tests: () => [
        { label: "รันโปรแกรมของคุณ", expected: "[LEVEL 1] POWER LOW\n[LEVEL 3] COOLANT LEAK" },
        { label: 'ยานเรียก Alert("DOOR OPEN")', call: 'Alert("DOOR OPEN");', expected: "[LEVEL 1] DOOR OPEN" },
        { label: 'ยานเรียก Alert("FIRE", 5)', call: 'Alert("FIRE", 5);', expected: "[LEVEL 5] FIRE" },
      ],
      starter: [
        "// ระบบแจ้งเตือน",
        'Alert("POWER LOW");',
        'Alert("COOLANT LEAK", level: 3);',
        "",
        "// เขียนเมธอด Alert ตรงนี้",
        "",
      ].join("\n"),
      hints: [
        "เมธอดที่ไม่ส่งค่ากลับขึ้นต้นด้วย void แล้วตามด้วยชื่อและพารามิเตอร์ในวงเล็บ",
        "พารามิเตอร์เสริมเขียนแบบนี้: void Alert(string message, int level = 1)",
      ],
    },
    {
      id: "fuel",
      title: "เติมเชื้อเพลิง",
      brief: `<p>โปรแกรมนี้มีบั๊ก <strong>3 จุด</strong> แก้จุดแรกแล้วจะเจอจุดต่อไป</p>
        <ul>
          <li><code>int Refuel(int current, int amount)</code> ส่งปริมาณเชื้อเพลิงหลังเติมกลับไป</li>
          <li><code>double Percent(int part, int total)</code> ส่งร้อยละกลับไป ถ้า <code>total</code> เป็น 0 ให้ส่ง 0</li>
        </ul>
        <p>เริ่มจาก 10 เติม 50 ต้องได้ 60 จากถังขนาด 80</p>`,
      tests: () => [
        { label: "รันโปรแกรมของคุณ", expected: "FUEL: 60\nPERCENT: 75.0" },
        { label: "ยานเรียก Refuel(5, 7)", call: print("Refuel(5, 7)"), expected: "12" },
        { label: "ยานเรียก Percent(3, 8)", call: print('Percent(3, 8).ToString("F1")'), expected: "37.5" },
        { label: "ยานเรียก Percent(5, 0)", call: print('Percent(5, 0).ToString("F1")'), expected: "0.0" },
      ],
      starter: [
        "// เติมเชื้อเพลิง: มีบั๊ก 3 จุด",
        "int fuel = 10;",
        "Refuel(fuel, 50);",
        'Console.WriteLine($"FUEL: {fuel}");',
        'Console.WriteLine($"PERCENT: {Percent(fuel, 80):F1}");',
        "",
        "int Refuel(int current, int amount)",
        "{",
        "    current += amount;",
        "    return current;",
        "}",
        "",
        "double Percent(int part, int total)",
        "{",
        "    if (total > 0)",
        "    {",
        "        return part / total * 100;",
        "    }",
        "}",
        "",
      ].join("\n"),
      hints: [
        "CS0161 หมายความว่ามีบางเส้นทางที่ไม่มี return ถ้า total เป็น 0 เมธอด Percent ต้องส่งอะไรกลับ?",
        "Refuel ได้รับสำเนาของ fuel การแก้ current จึงไม่เปลี่ยน fuel ผู้เรียกต้องรับค่าที่ส่งกลับมาเก็บไว้",
        "int หาร int จะตัดเศษทิ้ง ให้แปลงเป็น double ก่อนหาร: (double)part / total * 100",
      ],
    },
    {
      id: "sensor",
      title: "อ่านค่าเซนเซอร์",
      brief: `<p>เขียนเมธอดให้สมบูรณ์ <code>bool TryReadTemp(string text, out int temp)</code></p>
        <ul>
          <li>ถ้า <code>text</code> เป็นจำนวนเต็มตั้งแต่ 0 ถึง 200 → ใส่ค่าลงใน <code>temp</code> แล้วส่ง <code>true</code> กลับ</li>
          <li>กรณีอื่นทั้งหมด → ให้ <code>temp</code> เป็น 0 แล้วส่ง <code>false</code> กลับ</li>
        </ul>
        <p>ส่วนที่อ่าน input และแสดงผลเขียนไว้ให้แล้ว</p>`,
      tests: () => [
        { label: "รันโปรแกรมของคุณ", stdin: lines(75, "abc", 0, 200, 201, -1), expected: "TEMP: 75\nSENSOR ERROR\nTEMP: 0\nTEMP: 200\nSENSOR ERROR\nSENSOR ERROR" },
        ...[["88", "True 88"], ["??", "False 0"], ["999", "False 0"], ["-5", "False 0"]].map(([text, expected]) => ({
          label: `ยานเรียก TryReadTemp("${text}", out int temp)`,
          call: `bool __ok = TryReadTemp("${text}", out int __temp); Console.WriteLine(__ok + " " + __temp);`, expected,
        })),
      ],
      starter: [
        "// อ่านค่าเซนเซอร์",
        "while (true)",
        "{",
        "    string? line = Console.ReadLine();",
        "    if (line is null) break;",
        "",
        "    if (TryReadTemp(line, out int value))",
        '        Console.WriteLine($"TEMP: {value}");',
        "    else",
        '        Console.WriteLine("SENSOR ERROR");',
        "}",
        "",
        "bool TryReadTemp(string text, out int temp)",
        "{",
        "    // เขียนส่วนนี้",
        "}",
        "",
      ].join("\n"),
      hints: [
        "ใช้ int.TryParse(text, out temp) ได้เลย เพราะ temp เป็นพารามิเตอร์ out อยู่แล้ว ถ้าแปลงไม่ได้ temp จะเป็น 0",
        "ถ้าแปลงได้แต่ค่าอยู่นอกช่วง 0 ถึง 200 ต้องตั้ง temp = 0; ก่อน return false;",
      ],
    },
    {
      id: "cooling",
      title: "ควบคุมเตาปฏิกรณ์",
      brief: `<p>เขียน <strong>2 เมธอด</strong> ที่ทำงานร่วมกัน</p>
        <ul>
          <li><code>int Clamp(int value, int min, int max)</code> ส่ง <code>value</code> กลับโดยไม่ให้ต่ำกว่า <code>min</code> หรือสูงกว่า <code>max</code></li>
          <li><code>int Cooling(int temp)</code> ส่งระดับการเปิดวาล์วกลับ คำนวณจาก <code>(temp - 50) * 2</code> แล้วเรียก <code>Clamp</code> ให้อยู่ในช่วง 0 ถึง 100</li>
        </ul>
        <p>ในบทเรียนนี้ให้เขียน <code>Clamp</code> เอง ไม่ใช้ <code>Math.Clamp</code></p>
        <p>รันแล้วปิดหน้าต่างนี้ เตาปฏิกรณ์จะเรียก <code>Cooling</code> ของคุณไปเรื่อย ๆ ดูผลได้ที่จอข้างเตา</p>`,
      tests: () => [
        { label: "รันโปรแกรมของคุณ", expected: "VALVE: 50" },
        ...[[7, 0, 10], [15, 0, 10], [-3, 0, 10], [5, 20, 30]].map((a) => ({
          label: `ยานเรียก Clamp(${a.join(", ")})`, call: print(`Clamp(${a.join(", ")})`), expected: String(clamp(...a)),
        })),
        ...[0, 51, 88, 120].map((t) => ({ label: `ยานเรียก Cooling(${t})`, call: print(`Cooling(${t})`), expected: String(cooling(t)) })),
      ],
      probe: `for (int __t = 0; __t <= ${PROBE_MAX}; __t++) Console.WriteLine(Cooling(__t));`,
      require: (code) => {
        const c = noComments(code);
        if (/\bMath\s*\.\s*(Clamp|Min|Max)\b/.test(c)) return "ต้องเขียนเมธอด Clamp เอง โดยไม่ใช้ Math.Clamp, Math.Min หรือ Math.Max";
        return (c.match(/\bClamp\s*\(/g) || []).length >= 2 ? null : "เมธอด Cooling ต้องเรียกใช้ Clamp";
      },
      starter: [
        "// ควบคุมเตาปฏิกรณ์",
        'Console.WriteLine($"VALVE: {Cooling(75)}");',
        "",
        "int Cooling(int temp)",
        "{",
        "    return 0;",
        "}",
        "",
        "// เขียนเมธอด Clamp ตรงนี้",
        "",
      ].join("\n"),
      hints: [
        "Clamp มี 3 กรณี: น้อยกว่า min ให้ return min; มากกว่า max ให้ return max; นอกนั้น return value;",
        "เมธอดหนึ่งเรียกอีกเมธอดได้: return Clamp((temp - 50) * 2, 0, 100);",
      ],
    },
  ],

  build(world, ctx) {
    world.starfield();
    const H = 4.6;
    buildRoom(world, { minX: -8, maxX: 8, minZ: -8, maxZ: 8, height: H, doorFront: { x0: -1.2, x1: 1.2, h: 2.7 } });
    const door = makeDoor(world, { x: 0, z: -8.1 });
    const exit = exitCorridor(world, { doorZ: -8.1, title: "ห้องเซิร์ฟเวอร์", sub: "ศูนย์รวมข้อมูลของยาน" });
    wallSign(world, { x: 0, y: 3.6, z: -7.98, rotY: 0, w: 5, h: 0.6, draw: (c, W, Hh) => {
      c.fillStyle = "#d9a640"; c.font = `700 66px ${FONT_BODY}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("ENGINEERING DECK · ดาดฟ้าวิศวกรรม", W / 2, Hh / 2);
    } });
    for (const [x, z] of [[-7.2, 7.2], [7.2, 7.2], [-7.2, -7.2]]) crate(world, { x, z, color: 0x7a4a2a });

    // ---------- เตาปฏิกรณ์กลางห้อง ----------
    const RZ = -1.6;
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); world.scene.add(m); return m; };
    add(new THREE.CylinderGeometry(1.8, 2, 0.6, 32), world.mat.hullDark, 0, 0.3, RZ);
    add(new THREE.CylinderGeometry(2, 1.8, 0.6, 32), world.mat.hullDark, 0, H - 0.3, RZ);
    add(new THREE.CylinderGeometry(1.45, 1.45, H - 1.2, 32, 1, true), world.mat.glass, 0, H / 2, RZ);
    world.addCollider(-1.8, 1.8, RZ - 1.8, RZ + 1.8);
    const coreMat = new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0xff3b30, emissiveIntensity: 1.6 });
    add(new THREE.CylinderGeometry(0.55, 0.55, H - 1.2, 24), coreMat, 0, H / 2, RZ);
    const rings = [1.3, 2.3, 3.3].map((y) => { const r = add(new THREE.TorusGeometry(1.0, 0.06, 10, 40), coreMat, 0, y, RZ); r.rotation.x = Math.PI / 2; return r; });
    const coreLight = new THREE.PointLight(0xff3b30, 3, 11, 1.3);
    coreLight.position.set(0, 2.3, RZ + 2.1);
    world.scene.add(coreLight);

    // ---------- ถังเชื้อเพลิงมุมขวา: ระดับขึ้นเมื่อซ่อมโปรแกรมเติมเชื้อเพลิง ----------
    const TX = 6.8, TZ = -6.6, TH = 2.6;
    add(new THREE.CylinderGeometry(0.75, 0.75, 0.2, 24), world.mat.hullDark, TX, 0.1, TZ);
    add(new THREE.CylinderGeometry(0.7, 0.7, TH, 24, 1, true), world.mat.glass, TX, 0.2 + TH / 2, TZ);
    add(new THREE.CylinderGeometry(0.75, 0.75, 0.2, 24), world.mat.hullDark, TX, 0.3 + TH, TZ);
    world.addCollider(TX - 0.75, TX + 0.75, TZ - 0.75, TZ + 0.75);
    const fuelMesh = add(new THREE.CylinderGeometry(0.6, 0.6, TH, 24),
      new THREE.MeshStandardMaterial({ color: 0x2a1c05, emissive: 0xffb547, emissiveIntensity: 0.9 }), TX, 0, TZ);
    let fuel = 10 / 80, fuelTarget = fuel;

    // ---------- จอข้างเตา: แสดงการเรียกเมธอดแต่ละครั้ง ----------
    const MX = 3.6, MZ = 1.2, MR = -0.35;
    world.box(0.12, 1.3, 0.12, world.mat.trim, MX, 0.65, MZ - 0.08);
    const back = world.box(2.3, 1.5, 0.08, world.mat.hullDark, MX, 1.95, MZ - 0.06, { collide: false });
    back.rotation.y = MR;
    const monitor = world.textPanel(2.2, 1.4, { px: 1024 });
    monitor.mesh.position.set(MX, 1.95, MZ);
    monitor.mesh.rotation.y = MR;
    world.scene.add(monitor.mesh);

    const sim = { temp: 112, phase: 0, table: null, log: [], callIn: 0, sensorOk: false, valve: 0 };
    const drawMonitor = () => monitor.draw((c, W, Hh) => {
      const hot = sim.temp >= 100;
      c.fillStyle = "#06121a"; c.fillRect(0, 0, W, Hh);
      c.fillStyle = hot ? "#7a2b1f" : "#1f7a4d"; c.fillRect(0, 0, W, 110);
      c.fillStyle = "#fff"; c.textBaseline = "middle"; c.textAlign = "left"; c.font = `700 52px ${FONT_BODY}`;
      c.fillText(hot ? "เตาปฏิกรณ์: ร้อนเกินไป" : "เตาปฏิกรณ์: ปกติ", 36, 56);
      c.font = `700 60px ${FONT_MONO}`; c.fillStyle = hot ? "#ff9d8a" : "#9ff2c8";
      c.fillText(`TEMP  ${sim.sensorOk ? Math.round(sim.temp) : "???"}`, 36, 180);
      c.fillText(`VALVE ${Math.round(sim.valve)}%`, 540, 180);
      c.font = `600 32px ${FONT_BODY}`; c.fillStyle = "#9fb3c4";
      c.fillText(sim.table ? "ยานเรียกเมธอดของคุณ" : "ยังเรียกเมธอดไม่ได้", 36, 258);
      c.font = `42px ${FONT_MONO}`;
      sim.log.forEach((l, i) => { c.fillStyle = i === sim.log.length - 1 ? "#ffd27a" : "#5f7f92"; c.fillText(l, 36, 320 + i * 60); });
    });
    const cold = new THREE.Color(0x35c9ff), warm = new THREE.Color(0xff3b30);
    world.updaters.push((dt) => {
      sim.phase += dt;
      sim.callIn -= dt;
      if (sim.callIn <= 0) {
        sim.callIn = 0.9;
        const t = Math.round(clamp(sim.temp, 0, PROBE_MAX));
        const r = sim.table ? sim.table[t] : null;
        sim.log.push(r === null ? `Cooling(${t}) → ?` : `Cooling(${t}) → ${r}`);
        if (sim.log.length > 5) sim.log.shift();
        sim.valve = r === null ? 0 : clamp(r, 0, 100);
        drawMonitor();
      }
      // ความร้อนที่เตาสร้างแกว่งขึ้นลง 30 ถึง 80 ส่วนวาล์วระบายออกตามค่าที่เมธอดคืนมา
      const load = 55 + 25 * Math.sin(sim.phase * 0.5);
      sim.temp = clamp(sim.temp + (load - sim.valve) * 0.22 * dt, 10, 118);
      const k = clamp((sim.temp - 60) / 45, 0, 1);
      coreMat.emissive.copy(cold).lerp(warm, k);
      coreLight.color.copy(coreMat.emissive);
      const pulse = sim.temp >= 100 ? 0.5 + 0.5 * Math.sin(sim.phase * 5) : 0.5;
      coreMat.emissiveIntensity = 1.1 + pulse;
      coreLight.intensity = 2 + pulse * 2;
      rings.forEach((r, i) => (r.position.y = 1.3 + i + Math.sin(sim.phase * 1.4 + i) * 0.12));
      fuel += (fuelTarget - fuel) * Math.min(1, dt * 1.5);
      fuelMesh.scale.y = fuel;
      fuelMesh.position.y = 0.2 + TH * fuel / 2;
    });

    const terms = {
      alert: makeTerminal(world, { id: "alert", title: "ระบบแจ้งเตือน", x: -7.2, z: 4, rotY: Math.PI / 2 }),
      fuel: makeTerminal(world, { id: "fuel", title: "เติมเชื้อเพลิง", x: 7.2, z: -3.6, rotY: -Math.PI / 2 }),
      sensor: makeTerminal(world, { id: "sensor", title: "อ่านค่าเซนเซอร์", x: -7.2, z: -3.6, rotY: Math.PI / 2 }),
      cooling: makeTerminal(world, { id: "cooling", title: "ควบคุมเตาปฏิกรณ์", x: 0, z: 1.3, rotY: 0 }),
    };
    const { lights } = roomLights(world, [[-5, 4], [5, 4], [-5, -4], [5, -4]], { intensity: 1.8, ambient: 0.45, height: 4 });
    world.addTrigger(exit.minX, exit.maxX, exit.minZ, exit.maxZ, () => ctx.onLevelComplete());

    return {
      terminals: terms,
      apply(state) {
        const solved = (id) => !!state.terminals[id]?.solved;
        lights.forEach((l) => l.color.setHex(solved("alert") ? 0xe8f1ff : 0xffb09a));
        fuelTarget = solved("fuel") ? 60 / 80 : 10 / 80;
        sim.sensorOk = solved("sensor");
        // ใช้โค้ดล่าสุด แต่ถ้าผ่านแล้วและลองแก้จนผิด เตาจะยังใช้เมธอดเดิมที่ถูกต้อง
        const last = state.terminals.cooling.last;
        if (last && (last.verdict.pass || !solved("cooling"))) {
          const t = (last.verdict.probe || "").trim().split("\n").map(Number);
          sim.table = t.length === PROBE_MAX + 1 && t.every(Number.isFinite) ? t : null;
        }
        door.setOpen(["alert", "fuel", "sensor", "cooling"].every(solved));
      },
    };
  },

  onSolved: {
    alert: "MAYA: ระบบแจ้งเตือนกลับมาแล้ว เขียนเมธอดครั้งเดียว ทั้งยานเรียกใช้ได้",
    fuel: "MAYA: เติมเชื้อเพลิงแล้ว เมธอดได้รับแค่สำเนาของค่า ผู้เรียกจึงต้องรับค่าที่ส่งกลับมาเก็บไว้เอง",
    sensor: "MAYA: อ่านอุณหภูมิของเตาได้แล้ว แม้เซนเซอร์จะส่งค่าที่ใช้ไม่ได้มาบ้าง โปรแกรมก็ไม่พัง",
    cooling: "MAYA: เตาปฏิกรณ์เรียกเมธอดของคุณได้แล้ว อุณหภูมิกำลังลดลง ดูได้ที่จอข้างเตา",
  },
  allSolved: "MAYA: ระบบของดาดฟ้าวิศวกรรมทำงานครบแล้ว ประตูเปิดแล้ว เดินตามทางเดินออกไปได้เลย",

  // ฉากจบ (แสดงเมื่อเป็นด่านสุดท้ายใน levels/index.js)
  ending: {
    title: "เตาปฏิกรณ์กลับมาทำงาน",
    html: `<p>เตาปฏิกรณ์ทำงานที่อุณหภูมิปกติ ยานมีพลังงานพอสำหรับทุกระบบ โดยเรียกใช้เมธอดที่คุณเขียนตลอดเวลา</p>
      <blockquote>“ฐาน LUNA-3 ถึง NORTHSTAR-7: ตรวจพบพลังงานจากยานเต็มกำลังแล้ว ยานกู้ภัยจะใช้สัญญาณนี้นำทางไปหาพวกคุณ”</blockquote>
      <p>MAYA: ขอบคุณที่ช่วยกันกู้ยานมาถึงตรงนี้ งานใหญ่ทั้งลำสำเร็จได้ เพราะแบ่งเป็นงานย่อยที่แต่ละเมธอดทำได้ดี</p>`,
  },
};
