// ด่านที่ 1 (คู่กับบทเรียนที่ 1: Hello World)
// ห้องจำศีล (Cryo Bay) ของยาน NORTHSTAR-7: ตื่นมาในห้องมืด ต้องกู้ระบบทีละอย่างด้วยการเขียนโปรแกรม
import * as THREE from "three";
import { buildRoom, makeTerminal, makeDoor, wallSign, cryoPod } from "../ship-parts.js";
import { FONT_BODY, FONT_MONO } from "../world.js";

const CODE_CHARS = "ACDEFHJKLMNPRTUVWXY3479";

export default {
  id: "lesson01",
  lesson: 1,
  title: "ด่าน 1: ห้องจำศีล",
  lessonTitle: "บทที่ 1: โปรแกรมคืออะไร และ Hello World",
  lessonLink: "../course.html#lesson01",
  spawn: [{ x: -1.2, z: 3.2, yaw: 0 }, { x: 1.2, z: 3.2, yaw: 0 }],

  intro: [
    "MAYA: …ระบบปลุกฉุกเฉินทำงาน ลูกเรือ 2 คนตื่นแล้ว",
    "MAYA: ยาน NORTHSTAR-7 ชนเศษอุกกาบาต ไฟดับ วิทยุพัง และประตูห้องจำศีลล็อกตาย",
    "MAYA: ฉันสั่งงานได้แค่ผ่านโปรแกรม C# เท่านั้น เดินไปที่เทอร์มินัลแล้วกด E เพื่อเขียนโค้ด",
  ],

  // ข้อมูลสุ่มต่อห้อง (โฮสต์สุ่มแล้วส่งให้เพื่อน จะได้เห็นรหัสเดียวกัน)
  makeState() {
    const pick = () => Array.from({ length: 4 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");
    return { codeA: pick(), codeB: pick() };
  },

  terminals: [
    {
      id: "lights",
      title: "แผงไฟฉุกเฉิน",
      brief: `<p>ไฟทั้งห้องดับ ระบบไฟรอรับคำสั่งเป็นข้อความ 2 บรรทัด</p>
        <p>เขียนโปรแกรมให้แสดงผล <strong>ตรงตามนี้ทุกตัวอักษร</strong> (ตัวพิมพ์ใหญ่ เว้นวรรค และเครื่องหมาย <code>:</code> ต้องตรง)</p>`,
      expected: () => "POWER: ON\nLIGHTS: EMERGENCY",
      starter: "// แผงไฟฉุกเฉิน NORTHSTAR-7\n// เขียนโค้ดของคุณใต้บรรทัดนี้\n\n",
      hints: [
        "ใช้ Console.WriteLine(\"ข้อความ\"); หนึ่งครั้งต่อหนึ่งบรรทัดของผลลัพธ์",
        "อย่าลืม ; ท้ายคำสั่ง และ C# แยกตัวพิมพ์เล็ก/ใหญ่: Console ไม่ใช่ console",
      ],
    },
    {
      id: "comms",
      title: "วิทยุฉุกเฉิน",
      brief: `<p>โปรแกรมวิทยุพังตอนยานกระแทก <strong>คอมไพล์ไม่ผ่าน</strong> ช่วยหาจุดผิดแล้วแก้ให้ส่งสัญญาณได้</p>
        <p>กด <strong>รัน</strong> ดูก่อน แล้วอ่าน error ทีละตัว เริ่มจากตัวแรกสุด (ดูเลขบรรทัดและคอลัมน์)</p>`,
      expected: () => "MAYDAY MAYDAY\nNORTHSTAR-7 calling base\ncrew: 2 awake",
      starter: [
        "// วิทยุฉุกเฉิน: โปรแกรมนี้พังตอนยานชน ช่วยแก้ให้คอมไพล์ผ่าน",
        "console.WriteLine(\"MAYDAY MAYDAY\")",
        "Console.Writeline(\"NORTHSTAR-7 calling base\");",
        "Console.WriteLine(\"crew: 2 awake);",
        "",
      ].join("\n"),
      hints: [
        "มีจุดผิด 4 จุด: ตัวพิมพ์เล็ก/ใหญ่ 2 จุด, ขาด ; 1 จุด, ขาด \" ปิดข้อความ 1 จุด",
        "error ที่บอกว่า Newline in constant แปลว่าข้อความยังไม่ได้ปิดด้วย \" ก่อนจบบรรทัด",
      ],
    },
    {
      id: "lockA",
      title: "ล็อกประตู A",
      brief: (s, lit) => `<p>ล็อก A ต้องการรหัสที่อยู่ <strong>ในเครื่องหมายคำพูด</strong></p>
        <p>รหัสเขียนอยู่บน <strong>ผนังด้านซ้าย</strong> ของห้อง ${lit ? "" : "(ตอนนี้มืดอยู่ ต้องกู้ไฟก่อนถึงจะมองเห็น)"}</p>
        <p>ผลลัพธ์ต้องเป็น <code>CODE A: "รหัส"</code> เช่น ถ้ารหัสคือ ZZZZ ต้องแสดง <code>CODE A: "ZZZZ"</code></p>`,
      expected: (s) => `CODE A: "${s.codeA}"`,
      hideExpected: true,
      example: 'CODE A: "ZZZZ"',
      wrongHint: "รหัสจริงเขียนอยู่บนผนังด้านซ้ายของห้อง (ต้องกู้ไฟก่อนจึงจะมองเห็น)",
      starter: "// ล็อกประตู A\n\n",
      hints: [
        "เครื่องหมาย \" ในข้อความต้องเขียนเป็น \\\" (escape sequence)",
        "ตัวอย่าง: Console.WriteLine(\"เขาพูดว่า \\\"สวัสดี\\\"\");",
      ],
    },
    {
      id: "lockB",
      title: "ล็อกประตู B",
      brief: (s, lit) => `<p>ล็อก B ต้องการ 2 บรรทัด: path ของห้อง กับรหัสที่คั่นด้วย <strong>แท็บ</strong></p>
        <p>รหัสเขียนอยู่บน <strong>ผนังด้านขวา</strong> ของห้อง ${lit ? "" : "(ตอนนี้มืดอยู่ ต้องกู้ไฟก่อน)"}</p>
        <p>บรรทัด 1: <code>PATH: C:\\NS7\\CRYO</code><br>บรรทัด 2: <code>KEY:</code> ตามด้วยแท็บ 1 ตัว แล้วตามด้วยรหัส</p>
        <p>ข้อบังคับ: ต้องใช้ <code>\\t</code> ในโค้ดเพื่อสร้างแท็บ</p>`,
      expected: (s) => `PATH: C:\\NS7\\CRYO\nKEY:\t${s.codeB}`,
      hideExpected: true,
      wrongHint: "รหัสจริงเขียนอยู่บนผนังด้านขวาของห้อง (ต้องกู้ไฟก่อนจึงจะมองเห็น)",
      require: (code) => (/\\t/.test(code) ? null : "ต้องใช้ \\t ในโค้ดเพื่อสร้างแท็บ"),
      starter: "// ล็อกประตู B\n\n",
      hints: [
        "เครื่องหมาย \\ หนึ่งตัวต้องเขียนเป็น \\\\ ในข้อความ",
        "แท็บเขียนเป็น \\t เช่น \"KEY:\\tABCD\"",
      ],
    },
  ],

  /** สร้างฉาก คืนค่าฟังก์ชัน apply(state) สำหรับอัปเดตฉากตามสถานะเกม */
  build(world, ctx) {
    world.starfield();
    // ดาวเคราะห์นอกหน้าต่าง
    const planet = new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32),
      new THREE.MeshBasicMaterial({ color: 0x2f5f96 }));
    planet.position.set(-35, -20, 120);
    world.scene.add(planet);
    // ไม่ใส่แสงอาทิตย์ เพราะจะส่องเข้ามาในห้องจนห้องไม่มืด

    buildRoom(world, {
      minX: -7, maxX: 7, minZ: -5, maxZ: 5, height: 3.6,
      doorFront: { x0: -1.2, x1: 1.2, h: 2.7 },
      windowBack: { x0: -4, x1: 4, y0: 0.9, y1: 2.8 },
    });
    // ทางเดินหลังประตู
    world.box(0.2, 3, 7, world.mat.hull, -1.4, 1.5, -8.6);
    world.box(0.2, 3, 7, world.mat.hull, 1.4, 1.5, -8.6);
    world.box(2.8, 0.1, 7, world.mat.floor, 0, -0.05, -8.6, { collide: false });
    world.box(2.8, 0.1, 7, world.mat.hullDark, 0, 3.05, -8.6, { collide: false });
    world.box(3, 3, 0.2, world.mat.hullDark, 0, 1.5, -12.1);
    wallSign(world, { x: 0, y: 1.9, z: -11.98, rotY: 0, w: 2.4, h: 0.9, draw: (c, W, H) => {
      c.fillStyle = "#0b1620"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#ffd27a"; c.font = `700 70px ${FONT_BODY}`; c.textAlign = "center";
      c.fillText("ด่าน 2: คลังเสบียง", W / 2, 150);
      c.fillStyle = "#9fb3c4"; c.font = `40px ${FONT_BODY}`;
      c.fillText("ใช้ความรู้บทที่ 2: ตัวแปรและชนิดข้อมูล", W / 2, 250);
    } });

    for (const [x, z] of [[-5, 3.2], [-5, 0.6], [5, 3.2], [5, 0.6]]) cryoPod(world, x, z, 0);

    // ป้ายชื่อห้อง
    wallSign(world, { x: 0, y: 3.05, z: -4.98, rotY: 0, w: 3.2, h: 0.5, draw: (c, W, H) => {
      c.fillStyle = "#d9a640"; c.font = `700 72px ${FONT_BODY}`; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("CRYO BAY · ห้องจำศีล", W / 2, H / 2);
    } });

    // รหัสบนผนัง: วาดเมื่อไฟติดเท่านั้น
    const codeSign = (x, rotY) => wallSign(world, { x, y: 2.2, z: -2.6, rotY, w: 1.8, h: 0.9 });
    const signA = codeSign(-6.98, Math.PI / 2);
    const signB = codeSign(6.98, -Math.PI / 2);
    const paintCode = (panel, label, code) => panel.draw((c, W, H) => {
      c.strokeStyle = "#d9a640"; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20);
      c.fillStyle = "#d9a640"; c.textAlign = "center";
      c.font = `600 60px ${FONT_BODY}`; c.fillText(label, W / 2, 130);
      c.font = `700 170px ${FONT_MONO}`; c.fillText(code, W / 2, 360);
    });

    const terms = {
      lights: makeTerminal(world, { id: "lights", title: "แผงไฟฉุกเฉิน", x: -6.2, z: -1.4, rotY: Math.PI / 2 }),
      comms: makeTerminal(world, { id: "comms", title: "วิทยุฉุกเฉิน", x: 6.2, z: -1.4, rotY: -Math.PI / 2 }),
      lockA: makeTerminal(world, { id: "lockA", title: "ล็อกประตู A", x: -2.6, z: -4.3, rotY: 0 }),
      lockB: makeTerminal(world, { id: "lockB", title: "ล็อกประตู B", x: 2.6, z: -4.3, rotY: 0 }),
    };
    const door = makeDoor(world, { x: 0, z: -5.1 });

    // แสง: เริ่มจากไฟฉุกเฉินสีแดงกะพริบ
    const ambient = new THREE.HemisphereLight(0x8899aa, 0x111111, 0.08);
    world.scene.add(ambient);
    const alarms = [[-4, -3], [4, -3], [0, 2.5]].map(([x, z]) => {
      const l = new THREE.PointLight(0xff2a1a, 2, 9, 1.5);
      l.position.set(x, 3.2, z);
      world.scene.add(l);
      return l;
    });
    const mains = [[-4, 0], [4, 0], [0, -3], [0, 3]].map(([x, z]) => {
      const l = new THREE.PointLight(0xe8f1ff, 0, 12, 1.2);
      l.position.set(x, 3.3, z);
      world.scene.add(l);
      return l;
    });
    let lit = false;
    world.updaters.push((dt, t) => {
      const pulse = lit ? 0 : 1.2 + Math.sin(t * 4) * 1.0;
      alarms.forEach((l) => (l.intensity = pulse));
    });

    world.addTrigger(-1.4, 1.4, -12, -7.5, () => ctx.onLevelComplete());

    return {
      terminals: terms,
      apply(state, prev) {
        const solved = (id) => !!state.terminals[id]?.solved;
        const nowLit = solved("lights");
        if (nowLit !== lit) {
          lit = nowLit;
          ambient.intensity = lit ? 0.55 : 0.08;
          mains.forEach((l) => (l.intensity = lit ? 2.2 : 0));
          (world.ceilingStrips || []).forEach((s) => (s.material.emissiveIntensity = lit ? 2 : 0));
          if (lit) { paintCode(signA, "รหัสล็อก A", state.level.codeA); paintCode(signB, "รหัสล็อก B", state.level.codeB); }
        }
        door.setOpen(["lights", "comms", "lockA", "lockB"].every(solved));
      },
      isLit: () => lit,
    };
  },

  // ข้อความจาก MAYA เมื่อระบบแต่ละอย่างกลับมาทำงาน
  onSolved: {
    lights: "MAYA: ไฟกลับมาแล้ว! ตอนนี้มองเห็นรหัสบนผนังซ้ายและขวาแล้ว",
    comms: "MAYA: สัญญาณ MAYDAY ส่งออกไปแล้ว ฐานจะรู้ว่าเรายังมีชีวิตอยู่",
    lockA: "MAYA: ล็อก A ปลดแล้ว",
    lockB: "MAYA: ล็อก B ปลดแล้ว",
  },
  allSolved: "MAYA: ทุกระบบพร้อม ประตูเปิดแล้ว! เดินออกไปที่ทางเดินได้เลย",
  outro: "ลูกเรือออกจากห้องจำศีลได้แล้ว ทางเดินข้างหน้าพาไปยังคลังเสบียง ซึ่งระบบบัญชีถูกล้างไปตอนยานชน",
};
