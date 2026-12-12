// หน้าต่างเขียนโค้ดที่เด้งขึ้นมาเมื่อใช้เทอร์มินัล + การตรวจคำตอบ
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// คำอธิบายภาษาไทยของ error ที่มือใหม่เจอบ่อย
const ERROR_HELP = {
  CS1002: "ขาดเครื่องหมาย ; ท้ายคำสั่ง",
  CS0103: "ไม่รู้จักชื่อนี้ ตรวจตัวสะกดและตัวพิมพ์เล็ก/ใหญ่ (เช่น Console ไม่ใช่ console) หรือตัวแปรอาจประกาศไว้ใน { } อื่น จึงใช้ตรงนี้ไม่ได้ ถ้าเป็นเมธอด ต้องประกาศเมธอดชื่อนี้ก่อน",
  CS0117: "คลาสนี้ไม่มีเมธอด/สมาชิกชื่อนี้ ตรวจตัวสะกดและตัวพิมพ์เล็ก/ใหญ่ (เช่น WriteLine)",
  CS1010: "ข้อความยังไม่ได้ปิดด้วย \" ก่อนจบบรรทัด",
  CS1009: "escape sequence ไม่ถูกต้อง ถ้าต้องการ \\ หนึ่งตัวให้เขียน \\\\",
  CS1056: "มีตัวอักษรแปลกปลอม (มักเป็น “ ” จากการก๊อปปี้) ให้พิมพ์ \" ใหม่เอง",
  CS1026: "ขาดวงเล็บปิด )",
  CS1513: "ขาดวงเล็บปีกกาปิด }",
  CS1525: "เจอสัญลักษณ์ที่ไม่ควรอยู่ตรงนี้ ดูบรรทัดนี้กับบรรทัดก่อนหน้า",
  CS1003: "ไวยากรณ์ผิด คาดว่าจะเจอสัญลักษณ์อื่นตรงนี้",
  CS1039: "ข้อความแบบ @\"...\" ยังไม่ได้ปิด",
  CS0029: "ชนิดข้อมูลไม่ตรงกัน เช่น นำข้อความ (string) ไปใส่ตัวแปร int ตรง ๆ ไม่ได้ ต้องแปลงด้วย int.Parse ก่อน",
  CS0165: "ใช้ตัวแปรที่ยังไม่ได้กำหนดค่า ต้องกำหนดค่าให้ก่อนนำไปใช้",
  CS0136: "ชื่อตัวแปรนี้ถูกใช้อยู่แล้วในขอบเขตที่ครอบอยู่ ลูปซ้อนกันต้องใช้ชื่อตัวนับต่างกัน เช่น i กับ j",
  CS0163: "แต่ละ case ต้องจบด้วย break; ก่อนขึ้น case ถัดไป",
  CS8070: "case สุดท้าย (หรือ default) ก็ต้องจบด้วย break; เช่นกัน",
  CS0266: "แปลงชนิดนี้อัตโนมัติไม่ได้เพราะข้อมูลอาจหาย (เช่น double เป็น int) ต้อง cast เอง เช่น (int)ค่า",
  CS0131: "ด้านซ้ายของ = ต้องเป็นตัวแปร ค่าคงที่ (const) แก้ค่าไม่ได้",
  CS0128: "ประกาศตัวแปรชื่อนี้ซ้ำ ใช้ชื่ออื่น หรือกำหนดค่าใหม่โดยไม่ต้องเขียนชนิดซ้ำ",
  CS0019: "ใช้ตัวดำเนินการนี้กับข้อมูลสองชนิดนี้ไม่ได้ ตรวจชนิดของค่าทั้งสองข้าง",
  CS0023: "ใช้ตัวดำเนินการนี้กับข้อมูลชนิดนี้ไม่ได้ (เช่น ! ใช้ได้กับ bool เท่านั้น)",
  CS1501: "เมธอดนี้ไม่รับอาร์กิวเมนต์จำนวนเท่านี้ (เช่น Math.Max รับได้ครั้งละ 2 ค่า)",
  CS1503: "ชนิดของค่าที่ส่งให้เมธอดไม่ตรงกับที่เมธอดต้องการ",
  CS0161: "เมธอดนี้มีบางเส้นทางที่ไม่มี return ต้องส่งค่ากลับให้ครบทุกกรณี",
  CS0177: "พารามิเตอร์ out ต้องถูกกำหนดค่าก่อนจบเมธอดทุกเส้นทาง",
  CS0127: "เมธอดแบบ void ส่งค่ากลับไม่ได้ ถ้าต้องการส่งค่า ให้เปลี่ยน void เป็นชนิดของค่านั้น",
  CS0126: "เมธอดนี้ต้องส่งค่ากลับ เขียนค่าไว้หลัง return ด้วย",
  CS7036: "ส่งอาร์กิวเมนต์ไม่ครบ ดูว่าเมธอดต้องการพารามิเตอร์อะไรบ้าง",
  CS1739: "เมธอดนี้ไม่มีพารามิเตอร์ชื่อที่ระบุ ตรวจชื่อพารามิเตอร์",
  CS8803: "คำสั่งทั่วไปต้องอยู่ก่อน class ให้ย้าย class ไปไว้ล่างสุดของไฟล์",
  CS1620: "อาร์กิวเมนต์นี้ต้องเขียน out นำหน้า เช่น int.TryParse(text, out int value)",
};

const visible = (s) => s.replace(/\t/g, "⇥").replace(/ +$/g, (m) => "·".repeat(m.length));
const normalize = (s) => s.replace(/\r\n/g, "\n").replace(/\n+$/, "");

/**
 * ชุดทดสอบของเทอร์มินัล [{ label, stdin, vars, expected }]
 * - ไม่มี tests: ตรวจชุดเดียวกับ expected (แบบด่าน 1)
 * - vars: เกมจะแก้ค่าในบรรทัดประกาศตัวแปรชื่อนั้น (ค่าเซนเซอร์) ก่อนรัน เพื่อดูว่าโปรแกรมคำนวณจริง ไม่ได้พิมพ์คำตอบตายตัว
 * - call: โค้ดที่เกมต่อท้ายโปรแกรมเพื่อเรียกเมธอดของผู้เล่น แล้วตรวจเฉพาะสิ่งที่แสดงหลังจากนั้น (ชุดแรกต้องไม่ใช่ call)
 * - stdin: ข้อความที่ป้อนให้ Console.ReadLine ทีละบรรทัด
 */
export function testsFor(def, levelState) {
  if (def.tests) return def.tests(levelState);
  return [{ label: "", stdin: "", expected: def.expected(levelState) }];
}

const literal = (v) => (typeof v === "string" ? JSON.stringify(v) : String(v));

/** ใส่ค่าเซนเซอร์ลงในโค้ด คืน { code, missing } (missing = ชื่อตัวแปรที่หาบรรทัดประกาศไม่เจอ) */
export function prepareCode(code, vars) {
  let out = code;
  for (const [name, value] of Object.entries(vars || {})) {
    const re = new RegExp(`(\\b(?:int|long|double|decimal|bool|string|var)\\s+${name}\\s*=\\s*)[^;\\n]*;`);
    if (!re.test(out)) return { code, missing: name };
    out = out.replace(re, (_, head) => `${head}${literal(value)};`);
  }
  return { code: out, missing: null };
}

const CALL_MARK = "@@NS7-CALL@@";
/** ต่อโค้ดเรียกเมธอดไว้ท้ายโปรแกรมของผู้เล่น */
export const withCall = (code, call) => `${code}\n;Console.WriteLine("\\n${CALL_MARK}");\n${call}\n`;
/** เก็บเฉพาะข้อความที่แสดงหลังจากเกมเรียกเมธอด */
export function afterCall(result) {
  const i = (result.output || "").lastIndexOf(CALL_MARK);
  if (i < 0) return result;
  return { ...result, output: result.output.slice(i + CALL_MARK.length).replace(/^\r?\n/, "") };
}

/** ตรวจผลการรันเทียบกับคำตอบของเทอร์มินัล (ชุดเดียว) */
export function judge(def, levelState, code, result) {
  return judgeOutput(def, def.expected(levelState), code, result);
}

export function judgeOutput(def, expectedText, code, result) {
  const v = { pass: false, compileOk: result.ok, runtimeError: result.runtimeError, lines: [], requireMsg: null };
  if (!result.ok || result.runtimeError) return v;
  const expected = normalize(expectedText);
  const actual = normalize(result.output || "");
  const eL = expected.split("\n"), aL = actual === "" ? [] : actual.split("\n");
  for (let i = 0; i < Math.max(eL.length, aL.length); i++) {
    v.lines.push({ expected: eL[i], actual: aL[i], ok: eL[i] === aL[i] });
  }
  v.requireMsg = def.require ? def.require(code) : null;
  v.pass = expected === actual && !v.requireMsg;
  return v;
}

export class Editor {
  constructor(root, handlers) {
    this.root = root;
    this.h = handlers;
    this.termId = null;
    this.ta = $("#ed-code", root);
    this.gutter = $("#ed-gutter", root);
    this.lastLocalEdit = 0;

    this.ta.addEventListener("input", () => {
      this.lastLocalEdit = Date.now();
      this.renderGutter();
      this.h.onCodeChange(this.termId, this.ta.value);
    });
    this.ta.addEventListener("scroll", () => { this.gutter.scrollTop = this.ta.scrollTop; });
    this.ta.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {           // Tab = เว้น 4 ช่อง (เหมือนใน VS Code)
        e.preventDefault();
        document.execCommand("insertText", false, "    ");
      } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault(); this.run();
      }
    });
    $("#ed-run", root).addEventListener("click", () => this.run());
    $("#ed-reset", root).addEventListener("click", () => {
      if (!this.confirmReset) {
        this.confirmReset = true;
        $("#ed-reset", root).textContent = "กดอีกครั้งเพื่อยืนยัน";
        setTimeout(() => { this.confirmReset = false; $("#ed-reset", root).textContent = "เริ่มโค้ดใหม่"; }, 2500);
        return;
      }
      this.confirmReset = false;
      $("#ed-reset", root).textContent = "เริ่มโค้ดใหม่";
      this.setCode(this.def.starter);
      this.h.onCodeChange(this.termId, this.ta.value);
    });
    $("#ed-close", root).addEventListener("click", () => this.h.onClose());
    $("#ed-hint", root).addEventListener("click", () => this.showHint());
  }

  get isOpen() { return !this.root.hidden; }

  open(def, termState, info) {
    this.def = def;
    this.termId = def.id;
    this.hintCount = 0;
    this.root.hidden = false;
    $("#ed-title", this.root).textContent = def.title;
    const brief = typeof def.brief === "function" ? def.brief(info.levelState, info.lit) : def.brief;
    let expectedHtml = "";
    if (!def.hideExpected) {
      const sample = testsFor(def, info.levelState)[0];
      if (sample.stdin) expectedHtml += `<p class="label">ตัวอย่าง input (ชุดที่ 1)</p><pre class="expected">${esc(sample.stdin.replace(/\n$/, ""))}</pre>`;
      expectedHtml += `<p class="label">ผลลัพธ์ที่ต้องการ${def.tests ? " (ชุดที่ 1)" : ""}</p><pre class="expected">${esc(sample.expected)}</pre>`;
    }
    $("#ed-brief", this.root).innerHTML = brief + expectedHtml;
    $("#ed-lesson", this.root).href = info.lessonLink;
    $("#ed-hints", this.root).innerHTML = "";
    $("#ed-hint", this.root).hidden = !def.hints?.length;
    this.setCode(termState.code ?? def.starter);
    this.setSolved(!!termState.solved);
    if (termState.last) this.showResult(termState.last.result, termState.last.verdict, termState.last.by);
    else $("#ed-out", this.root).innerHTML = `<p class="muted">กด <b>รัน</b> (หรือ Ctrl+Enter) เพื่อคอมไพล์และรันโปรแกรม</p>`;
    this.setPartner(info.partnerHere);
    this.setCompilerStatus(info.compilerStatus);
    setTimeout(() => this.ta.focus(), 30);
  }

  close() { this.root.hidden = true; this.termId = null; }

  setCode(code) {
    const pos = this.ta.selectionStart;
    this.ta.value = code;
    try { this.ta.selectionStart = this.ta.selectionEnd = Math.min(pos, code.length); } catch {}
    this.renderGutter();
  }

  /** โค้ดจากเพื่อนที่กำลังแก้เทอร์มินัลเดียวกัน (ไม่ทับถ้าเรากำลังพิมพ์อยู่) */
  setRemoteCode(code) {
    if (Date.now() - this.lastLocalEdit < 1500) return;
    if (this.ta.value !== code) this.setCode(code);
  }

  renderGutter() {
    const n = this.ta.value.split("\n").length;
    this.gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
    this.gutter.scrollTop = this.ta.scrollTop;
  }

  setSolved(v) {
    const pill = $("#ed-status", this.root);
    pill.textContent = v ? "ผ่านแล้ว ✔" : "ยังไม่ผ่าน";
    pill.className = "pill " + (v ? "ok" : "todo");
  }

  setPartner(name) {
    const el = $("#ed-partner", this.root);
    el.hidden = !name;
    if (name) el.textContent = `${name} อยู่ที่เทอร์มินัลนี้ด้วย พิมพ์แล้วโค้ดจะซิงก์ถึงกัน`;
  }

  setCompilerStatus(status) {
    const btn = $("#ed-run", this.root);
    this.compilerStatus = status;
    btn.disabled = status !== "ready" || this.running;
    btn.textContent = this.running ? "กำลังคอมไพล์…" : status === "ready" ? "▶ รัน" : status === "error" ? "คอมไพเลอร์ขัดข้อง" : "กำลังโหลดคอมไพเลอร์…";
  }

  async run() {
    if (this.running || this.compilerStatus !== "ready" || !this.termId) return;
    this.running = true;
    this.setCompilerStatus(this.compilerStatus);
    try { await this.h.onRun(this.termId, this.ta.value); }
    finally { this.running = false; this.setCompilerStatus(this.compilerStatus); }
  }

  showHint() {
    const hints = this.def.hints || [];
    if (this.hintCount >= hints.length) return;
    const li = document.createElement("li");
    li.textContent = hints[this.hintCount++];
    $("#ed-hints", this.root).appendChild(li);
    if (this.hintCount >= hints.length) $("#ed-hint", this.root).hidden = true;
  }

  jumpTo(line, col) {
    const lines = this.ta.value.split("\n");
    let pos = 0;
    for (let i = 0; i < line - 1 && i < lines.length; i++) pos += lines[i].length + 1;
    pos += Math.max(0, col - 1);
    this.ta.focus();
    this.ta.setSelectionRange(pos, Math.min(pos + 1, this.ta.value.length));
  }

  showResult(result, verdict, by) {
    const out = $("#ed-out", this.root);
    const who = by ? `<p class="muted">รันโดย ${esc(by)}${result.ms != null ? ` · ${result.ms} ms` : ""}</p>` : "";
    let html = who;
    const errs = result.diagnostics.filter((d) => d.severity === "error");
    const warns = result.diagnostics.filter((d) => d.severity === "warning");
    if (!result.ok) {
      html += `<p class="bad">✘ คอมไพล์ไม่ผ่าน: พบ error ${errs.length} ตัว แก้ตัวแรกก่อน</p><ul class="diags">`;
      for (const d of errs) {
        html += `<li><button type="button" data-line="${d.line}" data-col="${d.col}">บรรทัด ${d.line}, คอลัมน์ ${d.col}</button>
          <code>${d.id}</code> ${esc(d.message)}${ERROR_HELP[d.id] ? `<div class="help">${esc(ERROR_HELP[d.id])}</div>` : ""}</li>`;
      }
      html += "</ul>";
    } else {
      if (warns.length) {
        html += `<ul class="diags warn">` + warns.map((d) =>
          `<li><button type="button" data-line="${d.line}" data-col="${d.col}">บรรทัด ${d.line}</button> <code>${d.id}</code> ${esc(d.message)}</li>`).join("") + "</ul>";
      }
      const tests = verdict?.tests?.length > 1 ? verdict.tests : null;
      const shown = tests ? tests[verdict.shown ?? 0] : null;
      if (tests) {
        html += `<p class="label">ตรวจกับข้อมูลทดสอบ ${tests.length} ชุด</p><ul class="tests">` +
          tests.map((t, i) => `<li class="${t.pass ? "ok" : t.ran ? "no" : "skip"}">${t.pass ? "✔" : t.ran ? "✘" : "–"} ชุดที่ ${i + 1}${t.label ? `: ${esc(t.label)}` : ""}</li>`).join("") +
          `</ul>`;
      }
      if (shown?.stdin) html += `<p class="label">input ที่ป้อนให้ (ชุดที่ ${verdict.shown + 1})</p><pre class="output">${esc(shown.stdin.replace(/\n$/, "")) || '<span class="muted">(ว่าง: ReadLine() ได้ null)</span>'}</pre>`;
      html += `<p class="label">หน้าจอของโปรแกรม (output)${tests ? ` ชุดที่ ${verdict.shown + 1}` : ""}</p><pre class="output">${esc(visible(result.output || "")) || '<span class="muted">(ไม่มีอะไรแสดงออกมา)</span>'}</pre>`;
      if (result.runtimeError) {
        html += `<p class="bad">✘ โปรแกรมพังระหว่างรัน (runtime error)</p><pre class="output bad">${esc(result.runtimeError)}</pre>`;
      } else if (verdict) {
        if (verdict.pass) {
          html += `<p class="good">✔ ถูกต้อง! ${esc(this.def.title)} กลับมาทำงานแล้ว</p>`;
        } else {
          html += `<p class="label">ตรวจทีละบรรทัด${tests ? ` (ชุดที่ ${verdict.shown + 1})` : ""}</p><ol class="check">`;
          verdict.lines.forEach((l, i) => {
            if (l.ok) html += `<li class="ok">✔ บรรทัด ${i + 1} ตรง</li>`;
            else if (l.actual === undefined) html += `<li class="no">✘ บรรทัด ${i + 1}: ยังขาดบรรทัดนี้</li>`;
            else if (l.expected === undefined) html += `<li class="no">✘ บรรทัด ${i + 1}: มีบรรทัดเกินมา <code>${esc(visible(l.actual))}</code></li>`;
            else {
              const showExp = !this.def.hideExpected;
              let why = "";
              if (!showExp) {
                // ไม่เฉลยคำตอบ แต่บอกว่าผิดที่ "ส่วนหัว" หรือ "ค่า" เพื่อให้รู้ว่าต้องแก้อะไร
                const head = (x) => (x.match(/^[^:]*:\s*/) || [""])[0];
                const h = head(l.expected);
                why = h && head(l.actual) === h
                  ? `<div class="help">ส่วนหัว <code>${esc(visible(h.trimEnd()))}</code> ถูกแล้ว แต่ค่าหลังเครื่องหมาย : ยังไม่ตรง</div>`
                  : `<div class="help">รูปแบบยังไม่ตรง ตรวจตัวสะกด ตัวพิมพ์เล็ก/ใหญ่ เว้นวรรค และเครื่องหมาย :</div>`;
              }
              html += `<li class="no">✘ บรรทัด ${i + 1} ไม่ตรง: ได้ <code>${esc(visible(l.actual))}</code>` +
                (showExp ? ` แต่ต้องเป็น <code>${esc(visible(l.expected))}</code>` : "") + why + `</li>`;
            }
          });
          html += "</ol>";
          // ผู้เล่นใช้ตัวเลขตัวอย่างจากโจทย์แทนค่าจริงในห้อง
          if (this.def.example && normalize(result.output || "") === normalize(this.def.example)) {
            html += `<p class="bad">✘ ผลลัพธ์นี้ตรงกับ<strong>ตัวอย่างในโจทย์</strong> ซึ่งไม่ใช่ค่าจริง ${esc(this.def.wrongHint || "")}</p>`;
          } else if (this.def.wrongHint && verdict.lines.some((l) => !l.ok)) {
            html += `<p class="muted">💡 ${esc(this.def.wrongHint)}</p>`;
          }
          if (verdict.requireMsg) html += `<p class="bad">✘ ${esc(verdict.requireMsg)}</p>`;
          html += `<p class="muted">⇥ = แท็บ, · = ช่องว่างท้ายบรรทัด</p>`;
        }
      }
    }
    out.innerHTML = html;
    out.querySelectorAll("button[data-line]").forEach((b) =>
      b.addEventListener("click", () => this.jumpTo(+b.dataset.line, +b.dataset.col)));
  }
}
