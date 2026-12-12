// ตัวกลางระหว่างเกมกับ compiler-worker.js
// - compile(code, stdin) คืน Promise ของผลลัพธ์
// - ถ้ารันนานเกิน TIME_LIMIT_MS (เช่นลูปไม่รู้จบ) จะปิด worker ทิ้งแล้วเปิดใหม่

const TIME_LIMIT_MS = 6000;

export class Compiler {
  constructor(onStatus) {
    this.onStatus = onStatus || (() => {});
    this.nextId = 1;
    this.pending = new Map();
    this.start();
  }

  start() {
    this.ready = false;
    this.onStatus("loading");
    this.readyPromise = new Promise((resolve, reject) => { this.resolveReady = resolve; this.rejectReady = reject; });
    this.worker = new Worker(new URL("./compiler-worker.js", import.meta.url), { type: "module" });
    this.worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === "ready") { this.ready = true; this.onStatus("ready"); this.resolveReady(); }
      else if (m.type === "boot-error") { this.onStatus("error", m.message); this.rejectReady(new Error(m.message)); }
      else if (m.type === "result") {
        const p = this.pending.get(m.id);
        if (p) { clearTimeout(p.timer); this.pending.delete(m.id); p.resolve(m.result); }
      }
    };
    this.worker.onerror = (e) => this.onStatus("error", e.message);
  }

  async compile(code, stdin = "") {
    await this.readyPromise;
    const id = this.nextId++;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        // โค้ดรันนานเกินไป: น่าจะเป็นลูปไม่รู้จบ
        this.pending.delete(id);
        this.worker.terminate();
        for (const p of this.pending.values()) { clearTimeout(p.timer); p.resolve(timeoutResult()); }
        this.pending.clear();
        this.start();
        resolve(timeoutResult());
      }, TIME_LIMIT_MS);
      this.pending.set(id, { resolve, timer });
      this.worker.postMessage({ id, code, stdin });
    });
  }
}

function timeoutResult() {
  return {
    ok: true, diagnostics: [], output: "",
    runtimeError: `โปรแกรมรันนานเกิน ${TIME_LIMIT_MS / 1000} วินาที จึงถูกหยุด (มีลูปที่ไม่มีวันจบ หรือเมธอดที่เรียกตัวเองไม่หยุดหรือเปล่า?)`,
    timeout: true,
  };
}
