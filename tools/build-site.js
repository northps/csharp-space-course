// สร้างไฟล์ course.html (เว็บไซต์คอร์สไฟล์เดียว) จากไฟล์ .md และ Program.cs ของแต่ละบท
// วิธีใช้:  node tools/build-site.js
// เพิ่มบทใหม่: เพิ่มรายการใน LESSONS ข้างล่าง แล้วรันสคริปต์ใหม่

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "course.html");

// บทที่สร้างแล้ว (บทที่ยังไม่สร้างจะแสดงเป็น "ยังไม่เปิด" จากตารางใน README.md)
const LESSONS = [
  { id: "lesson01", num: 1, folder: "lesson01-hello-world", title: "โปรแกรมคืออะไร และ Hello World" },
];

// รายชื่อบททั้งหมดตามหลักสูตร (ใช้ทำเมนู)
const SYLLABUS = [
  "โปรแกรมคืออะไร และ Hello World", "ตัวแปรและชนิดข้อมูล", "ตัวดำเนินการ", "รับและแสดงผล",
  "เงื่อนไข", "การวนซ้ำ", "เมธอด", "อาร์เรย์และลิสต์", "สตริง", "คลาสและออบเจกต์",
  "การห่อหุ้ม", "การสืบทอดและพหุสัณฐาน", "อินเทอร์เฟซ", "ข้อยกเว้น", "Collections และ LINQ",
  "ไฟล์", "พื้นฐาน async", "โปรเจกต์สุดท้าย",
];

const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8").replace(/^﻿/, "");

// เปลี่ยนลิงก์ไปไฟล์ .md / .cs ให้เป็นหน้าในเว็บ (#route)
function rewriteLinks(md, lesson) {
  return md.replace(/\]\(([^)\s]+)\)/g, (m, href) => {
    if (/^https?:/.test(href)) return m;
    const h = href.replace(/^\.\.\//, "").replace(/^\.\//, "");
    if (h === "SETUP.md") return "](#setup)";
    if (h === "README.md") return lesson ? `](#${lesson.id})` : "](#home)";
    const lm = h.match(/^lesson(\d+)[^/]*\/README\.md$/);
    if (lm) return `](#lesson${lm[1]})`;
    if (lesson && h === "SOLUTIONS.md") return `](#${lesson.id}-solutions)`;
    if (lesson && h === "Program.cs") return `](#${lesson.id}-code)`;
    return m;
  });
}

function runLesson(folder) {
  try {
    return execSync("dotnet run", {
      cwd: path.join(ROOT, folder),
      encoding: "utf8",
      env: { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: "1", DOTNET_NOLOGO: "1" },
      timeout: 180000,
    });
  } catch (e) {
    console.warn(`รัน ${folder} ไม่สำเร็จ: ${e.message}`);
    return null;
  }
}

const data = {
  syllabus: SYLLABUS,
  home: rewriteLinks(read("README.md")),
  setup: rewriteLinks(read("SETUP.md")),
  lessons: LESSONS.map((l) => ({
    ...l,
    readme: rewriteLinks(read(`${l.folder}/README.md`), l),
    solutions: rewriteLinks(read(`${l.folder}/SOLUTIONS.md`), l),
    code: read(`${l.folder}/Program.cs`),
    output: runLesson(l.folder),
  })),
};

const json = JSON.stringify(data).replace(/</g, "\\u003c");
const template = fs.readFileSync(path.join(__dirname, "site-template.html"), "utf8");
fs.writeFileSync(OUT, template.replace("/*__COURSE_DATA__*/null", () => json), "utf8");
console.log(`เขียน ${OUT} แล้ว (${LESSONS.length} บท)`);
