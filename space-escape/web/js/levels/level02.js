// ด่านที่ 2 (คู่กับบทเรียนที่ 2: ตัวแปรและชนิดข้อมูล)
// คลังเสบียง (Supply Bay): ระบบบัญชีเสบียงถูกล้างตอนยานชน ต้องเดินอ่านค่าจากลังต่าง ๆ แล้วเก็บลงตัวแปรให้ถูกชนิด
// กลไกใหม่: ข้อมูลกระจายอยู่ทั่วห้อง (สุ่มใหม่ทุกห้อง) และเทอร์มินัลตรวจว่าใช้ชนิดข้อมูลถูกต้องด้วย
import * as THREE from "three";
import { buildRoom, makeTerminal, makeDoor, wallSign, crate, exitCorridor, dataSign, roomLights } from "../ship-parts.js";
import { FONT_BODY } from "../world.js";

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
/** ทศนิยม 1 ตำแหน่งที่ไม่ลงท้ายด้วย .0 และ .5 (กันปัญหาการปัดเศษตรงกึ่งกลาง) */
const dec1 = (a, b) => rnd(a, b) + [1, 2, 3, 4, 6, 7, 8, 9][rnd(0, 7)] / 10;
const need = (code, re, msg) => (re.test(code) ? null : msg);

export default {
  id: "lesson02",
  lesson: 2,
  title: "ด่าน 2: คลังเสบียง",
  lessonTitle: "บทที่ 2: ตัวแปรและชนิดข้อมูล",
  lessonLink: "../course.html#lesson02",
  spawn: [{ x: -1.2, z: 4.6, yaw: 0 }, { x: 1.2, z: 4.6, yaw: 0 }],

  intro: [
    "MAYA: นี่คือคลังเสบียง ระบบบัญชีถูกล้างหมดตอนยานชน ตอนนี้ยานไม่รู้เลยว่ามีน้ำ อาหาร และออกซิเจนเหลือเท่าไร",
    "MAYA: ตัวเลขทั้งหมดยังติดอยู่บนลังและผนังรอบห้อง เดินไปอ่านแล้วเก็บลงตัวแปรให้ถูกชนิดข้อมูล",
    "MAYA: ถ้าเล่นสองคน แบ่งกันได้: คนหนึ่งเดินอ่านค่า อีกคนพิมพ์โค้ดที่เทอร์มินัล",
  ],
  outro: "ระบบบัญชีเสบียงกลับมาแล้ว ทางเดินข้างหน้าพาไปห้องเครื่องยนต์ ซึ่งเซนเซอร์ยังส่งค่าเปลี่ยนไปมาตลอดเวลา",

  makeState() {
    return {
      water: rnd(18, 64),
      oxygen: dec1(55, 94),
      filter: Math.random() < 0.5,
      kcal: rnd(1850, 3400) + rnd(6, 9) / 10,   // เศษ .6–.9 เพื่อให้ตัดทิ้งกับปัดเศษได้ผลต่างกัน
      codeL: rnd(12, 89),
      codeR: rnd(12, 89),
    };
  },

  terminals: [
    {
      id: "manifest",
      title: "บัญชีเสบียง",
      brief: () => `<p>ระบบบัญชีต้องการค่าจาก 3 จุดในห้อง อ่านจาก <strong>ป้ายบนลังเสบียง</strong> ทางซ้ายและขวาของห้อง</p>
        <ul>
          <li>จำนวนถังน้ำดื่ม → เก็บใน <code>int</code></li>
          <li>ออกซิเจนสำรอง (%) → เก็บใน <code>double</code></li>
          <li>ระบบกรองอากาศทำงานหรือไม่ → เก็บใน <code>bool</code></li>
        </ul>
        <p>แล้วแสดงผล 3 บรรทัดตามรูปแบบนี้</p>
        <pre class="expected">WATER: 40\nOXYGEN: 61.3\nFILTER: False</pre>
        <p class="note">⚠ ตัวเลขข้างบนเป็นแค่ <strong>ตัวอย่างรูปแบบ</strong> ค่าจริงสุ่มใหม่ทุกห้อง ต้องเดินไปอ่านจากป้ายในห้องเอง</p>
        <p>สังเกต: C# แสดงค่า <code>bool</code> เป็น <code>True</code> หรือ <code>False</code> (ขึ้นต้นด้วยตัวพิมพ์ใหญ่)</p>`,
      expected: (s) => `WATER: ${s.water}\nOXYGEN: ${s.oxygen}\nFILTER: ${s.filter ? "True" : "False"}`,
      hideExpected: true,
      example: "WATER: 40\nOXYGEN: 61.3\nFILTER: False",
      wrongHint: "ค่าจริงอยู่บนป้ายที่ลังน้ำดื่ม (ซ้าย) ลังออกซิเจน (ขวา) และลังระบบกรองอากาศ (ขวาใกล้ประตู) ป้ายที่เขียนว่า \"ทำงาน\" หมายถึง true",
      require: (code) =>
        need(code, /\bint\s+\w+\s*=/, "ต้องประกาศตัวแปรชนิด int สำหรับจำนวนถังน้ำ") ||
        need(code, /\bdouble\s+\w+\s*=/, "ต้องประกาศตัวแปรชนิด double สำหรับออกซิเจน") ||
        need(code, /\bbool\s+\w+\s*=/, "ต้องประกาศตัวแปรชนิด bool สำหรับระบบกรองอากาศ"),
      starter: "// บัญชีเสบียง: ประกาศตัวแปร 3 ตัวให้ถูกชนิด แล้วแสดงผล\n\n",
      hints: [
        "ตัวอย่าง: int water = 40; แล้วแสดงด้วย Console.WriteLine($\"WATER: {water}\");",
        "ค่า bool เขียนเป็น true หรือ false (ตัวพิมพ์เล็ก ไม่ใส่เครื่องหมายคำพูด) ตอนแสดงผล C# จะแปลงเป็น True/False ให้เอง",
      ],
    },
    {
      id: "ration",
      title: "เครื่องแบ่งอาหาร",
      brief: () => `<p>กล่องอาหารฉุกเฉินระบุพลังงานเป็นทศนิยม (ดูป้ายบน <strong>กองลังอาหารกลางห้อง</strong>) แต่เครื่องแบ่งอาหารรับเฉพาะ <strong>จำนวนเต็ม</strong></p>
        <p>เก็บค่าพลังงานไว้ในตัวแปร <code>double</code> ก่อน แล้วแสดง 2 บรรทัด</p>
        <ul>
          <li><code>CUT:</code> แปลงเป็น <code>int</code> ด้วยการ cast ซึ่งตัดทศนิยมทิ้ง</li>
          <li><code>ROUND:</code> ปัดเศษให้ใกล้ที่สุดก่อน แล้วค่อยแปลงเป็น <code>int</code></li>
        </ul>
        <p>ตัวอย่าง ถ้าค่าคือ 1999.7 ต้องได้ <code>CUT: 1999</code> และ <code>ROUND: 2000</code></p>
        <p class="note">⚠ ตัวเลขข้างบนเป็นแค่ <strong>ตัวอย่างรูปแบบ</strong> ค่าจริงสุ่มใหม่ทุกห้อง ต้องเดินไปอ่านจากป้ายในห้องเอง</p>
        <p>ข้อบังคับ: ต้องใช้ <code>(int)</code> ในโค้ด</p>`,
      expected: (s) => `CUT: ${Math.trunc(s.kcal)}\nROUND: ${Math.round(s.kcal)}`,
      hideExpected: true,
      example: "CUT: 1999\nROUND: 2000",
      wrongHint: "ค่าพลังงานจริงอยู่บนป้ายที่กองลังอาหารกลางห้อง",
      require: (code) =>
        need(code, /\bdouble\s+\w+\s*=/, "ต้องเก็บค่าพลังงานไว้ในตัวแปรชนิด double ก่อน") ||
        need(code, /\(\s*int\s*\)/, "ต้องใช้ (int) เพื่อแปลง double เป็น int"),
      starter: "// เครื่องแบ่งอาหาร\n\n",
      hints: [
        "(int)ค่า จะตัดทศนิยมทิ้งเสมอ ไม่ได้ปัดเศษ",
        "ปัดเศษก่อนแปลงด้วย (int)Math.Round(ค่า)",
      ],
    },
    {
      id: "crewpanel",
      title: "แผงข้อมูลลูกเรือ",
      brief: `<p>โปรแกรมของแผงข้อมูลเสียหาย <strong>คอมไพล์ไม่ผ่าน</strong> ทุก error เกี่ยวกับตัวแปรและชนิดข้อมูล</p>
        <ul>
          <li>ตอนนี้มีลูกเรือที่ตื่นอยู่ 2 คน</li>
          <li><code>MaxCrew</code> เป็นค่าคงที่ ห้ามลบบรรทัด <code>const</code> และห้ามแก้ค่า</li>
          <li>ความเร็วต้อง <strong>ปัดเศษ</strong> ให้ใกล้ที่สุด ไม่ใช่ตัดทิ้ง</li>
        </ul>`,
      expected: () => "CREW: 2/4\nFUEL: 900\nSPEED: 13",
      require: (code) =>
        need(code, /const\s+int\s+MaxCrew\s*=\s*4\s*;/, "ห้ามลบหรือแก้บรรทัด const int MaxCrew = 4;") ||
        need(code, /string\s+fuelText\s*=\s*"850"\s*;/, "ห้ามแก้บรรทัด string fuelText = \"850\"; ให้แปลงข้อความเป็นตัวเลขแทน") ||
        need(code, /Math\.Round/, "ความเร็วต้องปัดเศษด้วย Math.Round"),
      starter: [
        "// แผงข้อมูลลูกเรือ: แก้ให้คอมไพล์ผ่านและแสดงค่าถูกต้อง",
        "const int MaxCrew = 4;",
        "int crew;",
        "string fuelText = \"850\";   // ค่าที่อ่านจากเซนเซอร์มาเป็นข้อความ",
        "int fuel = fuelText;",
        "double speed = 12.7;",
        "int speedRounded = speed;",
        "MaxCrew = 6;",
        "",
        "Console.WriteLine($\"CREW: {crew}/{MaxCrew}\");",
        "Console.WriteLine($\"FUEL: {fuel + 50}\");",
        "Console.WriteLine($\"SPEED: {speedRounded}\");",
        "",
      ].join("\n"),
      hints: [
        "มีจุดผิด 4 จุด: ตัวแปรที่ยังไม่มีค่า, ข้อความที่ต้องแปลงเป็นตัวเลข, double ที่ต้องแปลงเป็น int และการแก้ค่า const",
        "แปลงข้อความเป็นตัวเลขด้วย int.Parse(fuelText) และปัดเศษแล้วแปลงด้วย (int)Math.Round(speed)",
      ],
    },
    {
      id: "lockC",
      title: "ล็อกประตูคลัง",
      brief: () => `<p>รหัสประตูคลังแบ่งเป็น 2 ส่วน ติดอยู่บน <strong>ผนังซ้ายและผนังขวาใกล้ประตู</strong> ระบบล็อกรุ่นเก่านี้รับรหัสเป็น <strong>ข้อความ</strong></p>
        <p>เก็บรหัสทั้งสองส่วนในตัวแปร <code>string</code> แล้วแสดง 2 บรรทัด</p>
        <ul>
          <li><code>JOIN:</code> นำข้อความสองส่วนมาต่อกัน (ซ้ายก่อนขวา)</li>
          <li><code>SUM:</code> แปลงทั้งสองส่วนเป็นตัวเลขแล้วบวกกัน</li>
        </ul>
        <p>ตัวอย่าง ถ้ารหัสคือ "30" กับ "12" ต้องได้ <code>JOIN: 3012</code> และ <code>SUM: 42</code></p>
        <p class="note">⚠ ตัวเลขข้างบนเป็นแค่ <strong>ตัวอย่างรูปแบบ</strong> ค่าจริงสุ่มใหม่ทุกห้อง ต้องเดินไปอ่านจากป้ายในห้องเอง</p>
        <p>ข้อบังคับ: ต้องใช้ <code>int.Parse</code></p>`,
      expected: (s) => `JOIN: ${s.codeL}${s.codeR}\nSUM: ${s.codeL + s.codeR}`,
      hideExpected: true,
      example: "JOIN: 3012\nSUM: 42",
      wrongHint: "รหัสจริงอยู่บนป้ายที่ผนังซ้ายและผนังขวาใกล้ประตู ต่อข้อความโดยเอาส่วนซ้ายขึ้นก่อน",
      require: (code) =>
        need(code, /\bstring\s+\w+\s*=/, "ต้องเก็บรหัสในตัวแปรชนิด string") ||
        need(code, /int\.Parse\s*\(/, "ต้องใช้ int.Parse เพื่อแปลงข้อความเป็นตัวเลข"),
      starter: "// ล็อกประตูคลัง\n\n",
      hints: [
        "เครื่องหมาย + ระหว่าง string สองตัวคือการต่อข้อความ ไม่ใช่การบวกเลข",
        "บวกเลขต้องแปลงก่อน: int.Parse(left) + int.Parse(right)",
      ],
    },
  ],

  build(world, ctx) {
    world.starfield();
    const H = 3.8;
    buildRoom(world, { minX: -8, maxX: 8, minZ: -6, maxZ: 6, height: H, doorFront: { x0: -1.2, x1: 1.2, h: 2.7 } });
    const exit = exitCorridor(world, { doorZ: -6.1, title: "ด่าน 3: ห้องเครื่องยนต์", sub: "ใช้ความรู้บทที่ 3: ตัวดำเนินการ" });

    wallSign(world, { x: 0, y: 3.2, z: -5.98, rotY: 0, w: 3.6, h: 0.5, draw: (c, W, Hh) => {
      c.fillStyle = "#d9a640"; c.font = `700 72px ${FONT_BODY}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("SUPPLY BAY · คลังเสบียง", W / 2, Hh / 2);
    } });

    // ชั้นวางลังตามผนัง (ตกแต่ง)
    for (const z of [-4.2, 1.6, 4.4]) {
      crate(world, { x: -7.2, z, w: 1.2, h: 1.0, d: 1.4, color: 0x4d5b6b });
      crate(world, { x: 7.2, z, w: 1.2, h: 1.0, d: 1.4, color: 0x4d5b6b });
    }
    crate(world, { x: -7.2, z: 4.4, y: 1.0, w: 1.1, h: 0.8, d: 1.2, color: 0x6b5a3a });
    crate(world, { x: 7.2, z: -4.2, y: 1.0, w: 1.1, h: 0.8, d: 1.2, color: 0x6b5a3a });

    // ลังที่มีข้อมูล (ป้ายติดด้านที่หันเข้าหากลางห้อง)
    crate(world, { x: -4.6, z: 2.6, w: 1.4, h: 1.2, d: 1.4, color: 0x2f5f96 });          // น้ำ
    crate(world, { x: 4.6, z: 2.6, w: 1.4, h: 1.2, d: 1.4, color: 0x2f7a6a });           // ออกซิเจน
    crate(world, { x: 4.6, z: -1.6, w: 1.4, h: 1.2, d: 1.4, color: 0x5a5f6b });          // ระบบกรอง
    crate(world, { x: -0.7, z: 0.6, w: 1.2, h: 1.0, d: 1.2, color: 0x8a5a2a });          // อาหาร
    crate(world, { x: 0.7, z: 0.6, w: 1.2, h: 1.0, d: 1.2, color: 0x8a5a2a });
    crate(world, { x: 0, z: 0.6, y: 1.0, w: 1.2, h: 0.8, d: 1.2, color: 0x8a5a2a });

    const signs = {
      water: { x: -3.88, y: 1.55, z: 2.6, rotY: Math.PI / 2, label: "น้ำดื่ม", unit: "ถัง", color: "#5aa9ff" },
      oxygen: { x: 3.88, y: 1.55, z: 2.6, rotY: -Math.PI / 2, label: "ออกซิเจนสำรอง", unit: "เปอร์เซ็นต์ (%)", color: "#4fc3b8" },
      filter: { x: 3.88, y: 1.55, z: -1.6, rotY: -Math.PI / 2, label: "ระบบกรองอากาศ", unit: "", color: "#c9d4de" },
      kcal: { x: 0, y: 1.4, z: 1.22, rotY: 0, w: 1.6, label: "พลังงานต่อกล่อง", unit: "kcal", color: "#ffb547" },
      codeL: { x: -7.98, y: 2.1, z: -2.2, rotY: Math.PI / 2, label: "รหัสคลัง (ส่วนซ้าย)", unit: "ข้อความ", color: "#d9a640" },
      codeR: { x: 7.98, y: 2.1, z: -2.2, rotY: -Math.PI / 2, label: "รหัสคลัง (ส่วนขวา)", unit: "ข้อความ", color: "#d9a640" },
    };
    const painted = {};
    const paint = (s) => {
      for (const [k, o] of Object.entries(signs)) {
        let v = s[k];
        if (k === "filter") v = v ? "ทำงาน" : "ไม่ทำงาน";
        if (k === "codeL" || k === "codeR") v = `"${v}"`;
        painted[k] = dataSign(world, { ...o, value: v });
      }
    };

    const terms = {
      manifest: makeTerminal(world, { id: "manifest", title: "บัญชีเสบียง", x: -6.4, z: -0.6, rotY: Math.PI / 2 }),
      ration: makeTerminal(world, { id: "ration", title: "เครื่องแบ่งอาหาร", x: 0, z: 3.4, rotY: Math.PI }),
      crewpanel: makeTerminal(world, { id: "crewpanel", title: "แผงข้อมูลลูกเรือ", x: -3, z: -5.3, rotY: 0 }),
      lockC: makeTerminal(world, { id: "lockC", title: "ล็อกประตูคลัง", x: 3, z: -5.3, rotY: 0 }),
    };
    const door = makeDoor(world, { x: 0, z: -6.1 });

    roomLights(world, [[-4, -3], [4, -3], [-4, 3], [4, 3], [0, 0]], { intensity: 1.8, ambient: 0.45 });
    // ไฟเตือนสีส้มหมุนเหนือประตู จนกว่าประตูจะเปิด
    const beacon = new THREE.PointLight(0xff8a1a, 0, 7, 1.5);
    beacon.position.set(0, 3.2, -5.2);
    world.scene.add(beacon);
    let doorOpen = false;
    world.updaters.push((dt, t) => { beacon.intensity = doorOpen ? 0 : 1.2 + Math.sin(t * 5) * 0.9; });

    world.addTrigger(exit.minX, exit.maxX, exit.minZ, exit.maxZ, () => ctx.onLevelComplete());

    let first = true;
    return {
      terminals: terms,
      apply(state) {
        if (first) { first = false; paint(state.level); }
        const solved = (id) => !!state.terminals[id]?.solved;
        doorOpen = ["manifest", "ration", "crewpanel", "lockC"].every(solved);
        door.setOpen(doorOpen);
      },
    };
  },

  onSolved: {
    manifest: "MAYA: บันทึกบัญชีเสบียงแล้ว ตอนนี้ยานรู้ปริมาณน้ำและออกซิเจนที่เหลืออยู่",
    ration: "MAYA: เครื่องแบ่งอาหารทำงานแล้ว สังเกตว่าการ cast ตัดทศนิยมทิ้ง ส่วน Math.Round ปัดเศษให้",
    crewpanel: "MAYA: แผงข้อมูลลูกเรือกลับมาแสดงผลแล้ว",
    lockC: "MAYA: ปลดล็อกประตูคลังแล้ว จำไว้ว่าข้อความ \"12\" กับจำนวน 12 เป็นข้อมูลคนละชนิดกัน",
  },
  allSolved: "MAYA: ทุกระบบในคลังพร้อมแล้ว ประตูเปิดแล้ว เดินไปตามทางเดินเพื่อไปยังห้องเครื่องยนต์ได้เลย",
};
