// หน้าต่างเขียนโค้ดที่เด้งขึ้นมาเมื่อใช้เทอร์มินัล + การตรวจคำตอบ
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// คำอธิบายภาษาไทยของ error ที่มือใหม่เจอบ่อย
const ERROR_HELP = {
  CS1002: "ขาดเครื่องหมาย ; ท้ายคำสั่ง",
  CS0103: "ไม่รู้จักชื่อนี้ ตรวจตัวสะกดและตัวพิมพ์เล็ก/ใหญ่ (เช่น Console ไม่ใช่ console)",
  CS0117: "คลาสนี้ไม่มีเมธอด/สมาชิกชื่อนี้ ตรวจตัวสะกดและตัวพิมพ์เล็ก/ใหญ่ (เช่น WriteLine)",
  CS1010: "ข้อความยังไม่ได้ปิดด้วย \" ก่อนจบบรรทัด",
  CS1009: "escape sequence ไม่ถูกต้อง ถ้าต้องการ \\ หนึ่งตัวให้เขียน \\\\",
  CS1056: "มีตัวอักษรแปลกปลอม (มักเป็น “ ” จากการก๊อปปี้) ให้พิมพ์ \" ใหม่เอง",
  CS1026: "ขาดวงเล็บปิด )",
  CS1513: "ขาดวงเล็บปีกกาปิด }",
  CS1525: "เจอสัญลักษณ์ที่ไม่ควรอยู่ตรงนี้ ดูบรรทัดนี้กับบรรทัดก่อนหน้า",
  CS1003: "ไวยากรณ์ผิด คาดว่าจะเจอสัญลักษณ์อื่นตรงนี้",
  CS1039: "ข้อความแบบ @\"...\" ยังไม่ได้ปิด",
  CS0029: "ชนิดข้อมูลไม่ตรงกัน แปลงค่าไม่ได้",
  CS0165: "ใช้ตัวแปรที่ยังไม่ได้กำหนดค่า",
};

const visible = (s) => s.replace(/\t/g, "⇥").replace(/ +$/g, (m) => "·".repeat(m.length));
const normalize = (s) => s.replace(/\r\n/g, "\n").replace(/\n+$/, "");

/** ตรวจผลการรันเทียบกับคำตอบของเทอร์มินัล */
export function judge(def, levelState, code, result) {
  const v = { pass: false, compileOk: result.ok, runtimeError: result.runtimeError, lines: [], requireMsg: null };
  if (!result.ok || result.runtimeError) return v;
  const expected = normalize(def.expected(levelState));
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
      expectedHtml = `<p class="label">ผลลัพธ์ที่ต้องการ</p><pre class="expected">${esc(def.expected(info.levelState))}</pre>`;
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
      html += `<p class="label">หน้าจอของโปรแกรม (output)</p><pre class="output">${esc(visible(result.output || "")) || '<span class="muted">(ไม่มีอะไรแสดงออกมา)</span>'}</pre>`;
      if (result.runtimeError) {
        html += `<p class="bad">✘ โปรแกรมพังระหว่างรัน (runtime error)</p><pre class="output bad">${esc(result.runtimeError)}</pre>`;
      } else if (verdict) {
        if (verdict.pass) {
          html += `<p class="good">✔ ถูกต้อง! ${esc(this.def.title)} กลับมาทำงานแล้ว</p>`;
        } else {
          html += `<p class="label">ตรวจทีละบรรทัด</p><ol class="check">`;
          verdict.lines.forEach((l, i) => {
            if (l.ok) html += `<li class="ok">✔ บรรทัด ${i + 1} ตรง</li>`;
            else if (l.actual === undefined) html += `<li class="no">✘ บรรทัด ${i + 1}: ยังขาดบรรทัดนี้</li>`;
            else if (l.expected === undefined) html += `<li class="no">✘ บรรทัด ${i + 1}: มีบรรทัดเกินมา <code>${esc(visible(l.actual))}</code></li>`;
            else {
              const showExp = !this.def.hideExpected;
              html += `<li class="no">✘ บรรทัด ${i + 1} ไม่ตรง: ได้ <code>${esc(visible(l.actual))}</code>` +
                (showExp ? ` แต่ต้องเป็น <code>${esc(visible(l.expected))}</code>` : "") + `</li>`;
            }
          });
          html += "</ol>";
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
