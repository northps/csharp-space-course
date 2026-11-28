// Web Worker ที่โหลด .NET (WebAssembly) + คอมไพเลอร์ Roslyn
// ทำงานแยกจากหน้าเกม: ถ้าโค้ดของผู้เล่นวนลูปไม่รู้จบ เกมจะไม่ค้าง และเราสั่งปิด worker นี้ทิ้งได้
import { dotnet } from "../_framework/dotnet.js";

let runner = null;

async function boot() {
  const { getAssemblyExports, getConfig } = await dotnet.create();
  const exports = await getAssemblyExports(getConfig().mainAssemblyName);
  runner = exports.Runner;
  // อุ่นเครื่อง: คอมไพล์ครั้งแรกช้าเสมอ ทำตอนโหลดเกมเลยจะได้ไม่ช้าตอนผู้เล่นกดรัน
  runner.CompileAndRun('System.Console.WriteLine("warm-up");', "");
  postMessage({ type: "ready" });
}

boot().catch((e) => postMessage({ type: "boot-error", message: String(e && e.message || e) }));

onmessage = (e) => {
  const { id, code, stdin } = e.data;
  if (!runner) { postMessage({ type: "result", id, result: { ok: false, diagnostics: [], output: "", runtimeError: "คอมไพเลอร์ยังโหลดไม่เสร็จ" } }); return; }
  const started = performance.now();
  const result = JSON.parse(runner.CompileAndRun(code, stdin || ""));
  result.ms = Math.round(performance.now() - started);
  postMessage({ type: "result", id, result });
};
