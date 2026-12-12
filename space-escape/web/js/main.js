// ตัวควบคุมหลักของเกม: ล็อบบี้ → โหลดด่าน → เดิน/เขียนโค้ด/ซิงก์กับเพื่อน
import { World } from "./world.js";
import { Compiler } from "./compiler.js";
import { Net, randomRoomCode } from "./net.js";
import { Editor, testsFor, prepareCode, judgeOutput, withCall, afterCall } from "./editor.js";
import { Voice } from "./voice.js";
import { LEVELS } from "./levels/index.js";

const $ = (s) => document.querySelector(s);
const COLORS = [0x4fc3b8, 0xffb547];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("ns7:" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("ns7:" + k, JSON.stringify(v)); } catch {} },
};

// ---------------- สถานะเกมที่ใช้ร่วมกันสองเครื่อง ----------------
let game = null;     // { def, built, state }
let me = { name: store.get("name", ""), slot: 0 };
let partner = null;  // { name, slot, focus }
let compilerStatus = "loading";

const net = new Net();
const world = new World($("#scene"));
let editor = null;
const compiler = new Compiler((s) => {
  compilerStatus = s;
  $("#compiler-status").textContent = s === "ready" ? "คอมไพเลอร์ C# พร้อม" : s === "error" ? "คอมไพเลอร์โหลดไม่สำเร็จ" : "กำลังโหลดคอมไพเลอร์ C#…";
  $("#compiler-status").dataset.state = s;
  editor?.setCompilerStatus(s);
});

editor = new Editor($("#editor"), {
  onRun: runCode,
  onCodeChange: (id, code) => {
    game.state.terminals[id].code = code;
    queueCodeSync(id, code);
  },
  onClose: closeEditor,
});

// ---------------- คุยเสียง ----------------
const voice = new Voice(net, {
  onError: (msg) => toast(msg),
  onChange: (v) => {
    document.querySelectorAll(".mic-btn").forEach((b) => {
      b.hidden = !v.available;
      b.disabled = v.busy;
      b.textContent = v.busy ? "รออนุญาตไมค์…" : v.on ? "🎙 ไมค์เปิดอยู่" : "🔇 เปิดไมค์";
      b.setAttribute("aria-pressed", v.on);
      b.classList.toggle("talking", v.talking);
    });
    document.querySelectorAll(".mic-partner").forEach((el) => {
      el.hidden = !v.partnerOn;
      el.textContent = `🔊 ${partner ? partner.name : "เพื่อน"}`;
      el.classList.toggle("talking", v.partnerTalking);
    });
  },
});
document.querySelectorAll(".mic-btn").forEach((b) => b.addEventListener("click", () => { b.blur(); voice.toggle(); }));
addEventListener("keydown", (e) => {
  // ใช้ได้เฉพาะตอนเดิน ไม่อย่างนั้นพิมพ์ตัว v ในโค้ดแล้วไมค์จะเปิดเอง
  if (e.code === "KeyV" && !e.repeat && !e.ctrlKey && !e.metaKey && world.controlsEnabled && voice.state.available) voice.toggle();
});

// ---------------- lobby ----------------
$("#name").value = me.name;
$("#lobby-form").addEventListener("submit", (e) => e.preventDefault());
$("#btn-solo").addEventListener("click", () => startGame("solo"));
$("#btn-host").addEventListener("click", () => startGame("host"));
$("#btn-join").addEventListener("click", () => startGame("join"));
$("#join-code").addEventListener("input", (e) => (e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")));

function lobbyError(msg) { $("#lobby-error").textContent = msg || ""; }

async function startGame(mode) {
  me.name = ($("#name").value.trim() || "นักบินอวกาศ").slice(0, 16);
  store.set("name", me.name);
  lobbyError("");
  const levelId = $("#level").value;
  const buttons = document.querySelectorAll("#lobby button");
  buttons.forEach((b) => (b.disabled = true));
  try {
    await document.fonts.ready;   // ฟอนต์ไทยต้องโหลดเสร็จก่อนวาดป้ายในฉาก
    if (mode === "host") {
      const code = randomRoomCode();
      $("#lobby-status").textContent = "กำลังสร้างห้อง…";
      await net.host(code);
      me.slot = 0;
      setRoomBadge(`ห้อง ${code} · รอเพื่อน…`);
      loadLevel(levelId, null);
    } else if (mode === "join") {
      const code = $("#join-code").value.trim();
      if (code.length < 5) throw new Error("กรอกรหัสห้อง 5 ตัวให้ครบ");
      $("#lobby-status").textContent = "กำลังเข้าห้อง…";
      await net.join(code);
      me.slot = 1;
      setRoomBadge(`ห้อง ${code}`);
      $("#lobby-status").textContent = "เชื่อมต่อแล้ว กำลังรับข้อมูลห้อง…";
      net.send("hello", { name: me.name });
      return;  // รอโฮสต์ส่ง "sync" มาแล้วค่อยโหลดด่าน
    } else {
      me.slot = 0;
      setRoomBadge("เล่นคนเดียว");
      loadLevel(levelId, null);
    }
  } catch (err) {
    lobbyError(err.message);
    $("#lobby-status").textContent = "";
    buttons.forEach((b) => (b.disabled = false));
  }
}

function setRoomBadge(text) { $("#room").textContent = text; $("#room").hidden = false; }

// ---------------- level ----------------
function freshState(def) {
  const terminals = {};
  for (const t of def.terminals) terminals[t.id] = { code: t.starter, solved: false, last: null };
  return { levelId: def.id, level: def.makeState(), terminals, complete: false };
}

let started = false;
function loadLevel(levelId, incomingState) {
  const def = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
  const state = incomingState || freshState(def);
  if (game) {
    // เปลี่ยนด่านกลางทาง: ล้างฉากเดิมแล้วสร้างด่านใหม่ (การเชื่อมต่อกับเพื่อนและไมค์ยังอยู่)
    if (editor.isOpen) closeEditor();
    $("#complete").hidden = true;
    $("#ending").hidden = true;
    sayQueue = [];
    clearTimeout(sayTimer);
    saying = false;
    world.clearLevel();
  }
  const built = def.build(world, { onLevelComplete, toast });
  game = { def, built, state };
  if (partner) partner.focus = null;

  const sp = def.spawn[me.slot] || def.spawn[0];
  world.player.pos.set(sp.x, 0, sp.z);
  world.player.yaw = sp.yaw;
  world.onFocusChange = (it) => {
    $("#prompt").hidden = !it;
    if (it) $("#prompt").innerHTML = `กด <kbd>E</kbd> ใช้ <b>${it.label}</b>`;
  };
  world.onInteract = (it) => openEditor(it.id);

  applyState(null);
  renderObjectives();
  $("#lobby").hidden = true;
  $("#hud").hidden = false;
  $("#level-title").textContent = def.title;
  world.setControls(true);
  world.resize();
  say(def.intro);
  if (!started) {
    started = true;
    world.start();
    setInterval(sendPose, 80);
  }
}

/** ไปด่านถัดไป: โฮสต์ (หรือคนเล่นคนเดียว) เป็นคนสร้างสถานะใหม่แล้วส่งให้เพื่อน ส่วนเพื่อนขอให้โฮสต์ย้ายด่าน */
function nextLevelDef() {
  const i = LEVELS.indexOf(game.def);
  return i >= 0 && i + 1 < LEVELS.length ? LEVELS[i + 1] : null;
}
function advanceLevel() {
  const next = nextLevelDef();
  if (!next) return;
  if (net.connected && !net.isHost) {
    net.send("advance", { from: game.def.id });
    $("#complete-next").disabled = true;
    $("#complete-next").textContent = "กำลังรอโฮสต์…";
    return;
  }
  loadLevel(next.id, null);
  if (net.connected) net.send("sync", { state: game.state, host: { name: me.name } });
}

function applyState(prev) {
  const { def, built, state } = game;
  for (const t of def.terminals) {
    const ts = state.terminals[t.id];
    const last = ts.last;
    let lines = [];
    let error = false;
    if (last) {
      const r = last.result;
      if (!r.ok) { error = true; lines = ["✘ compile error", ...r.diagnostics.filter((d) => d.severity === "error").slice(0, 4).map((d) => `${d.line}:${d.col} ${d.id}`)]; }
      else if (r.runtimeError) { error = true; lines = ["✘ runtime error", r.runtimeError.slice(0, 38)]; }
      else lines = (r.output || "").replace(/\n$/, "").split("\n");
    }
    const user = partner && partner.focus === t.id ? partner.name : null;
    built.terminals[t.id].set({ solved: ts.solved, lines, error, user });
  }
  built.apply(state, prev);
  renderObjectives();
}

function renderObjectives() {
  const { def, state } = game;
  $("#objectives").innerHTML = `<p class="obj-title">ระบบที่ต้องกู้</p><ul>` +
    def.terminals.map((t) => `<li class="${state.terminals[t.id].solved ? "done" : ""}">${state.terminals[t.id].solved ? "✔" : "○"} ${t.title}</li>`).join("") +
    `</ul>`;
}

// ---------------- editor ----------------
function openEditor(id) {
  const def = game.def.terminals.find((t) => t.id === id);
  world.setControls(false);
  $("#prompt").hidden = true;
  editor.open(def, game.state.terminals[id], {
    levelState: game.state.level,
    lit: game.built.isLit ? game.built.isLit() : true,
    lessonLink: game.def.lessonLink,
    partnerHere: partner && partner.focus === id ? partner.name : null,
    compilerStatus,
  });
  net.send("focus", { id });
}

function closeEditor() {
  editor.close();
  world.setControls(true);
  net.send("focus", { id: null });
  world.focused = null;
  world.updateFocus();
}

async function runCode(id, code) {
  const def = game.def.terminals.find((t) => t.id === id);
  const levelState = game.state.level;
  const tests = testsFor(def, levelState);
  const outputOnly = { ...def, require: null };   // ตรวจผลลัพธ์ทีละชุด แล้วค่อยตรวจข้อบังคับ (require) ครั้งเดียวตอนท้าย
  const requireMsg = def.require ? def.require(code) : null;
  const runs = [];
  let result = null, verdict = null, missing = null, callError = null;
  for (const t of tests) {
    const prep = prepareCode(code, t.vars);
    if (prep.missing) { missing = prep.missing; break; }
    const r = t.call
      ? afterCall(await compiler.compile(withCall(prep.code, t.call), t.stdin || ""))
      : await compiler.compile(prep.code, t.stdin || "");
    if (t.call && !r.ok) {
      // โปรแกรมของผู้เล่นคอมไพล์ผ่านแล้ว (ชุดแรก) แปลว่าเกมเรียกเมธอดตามรูปแบบที่กำหนดไม่ได้
      const d = r.diagnostics.find((x) => x.severity === "error");
      callError = `${t.label} ไม่ได้${d ? ` (${d.id}: ${d.message})` : ""} ตรวจชื่อเมธอด ชนิดและลำดับของพารามิเตอร์ และชนิดของค่าที่ส่งกลับ`;
      runs.push({ r, v: { pass: false } });
      break;
    }
    const v = judgeOutput(outputOnly, t.expected, code, r);
    runs.push({ r, v });
    if (!r.ok || r.timeout) break;   // คอมไพล์ไม่ผ่าน/ลูปไม่จบ: ชุดอื่นก็จะเป็นแบบเดียวกัน ไม่ต้องรันต่อ
  }
  if (missing && !runs.length) {
    // ผู้เล่นลบบรรทัดค่าเซนเซอร์ทิ้ง: รันโค้ดตามที่เขียนให้ดู แล้วบอกว่าผิดตรงไหน
    result = await compiler.compile(code, tests[0].stdin || "");
    verdict = judgeOutput(def, tests[0].expected, code, result);
    verdict.pass = false;
    verdict.requireMsg = `ห้ามลบหรือเปลี่ยนชื่อบรรทัดที่ประกาศตัวแปร ${missing} (ค่าเซนเซอร์) เกมต้องใช้บรรทัดนั้นใส่ค่าทดสอบ`;
  } else {
    const failIdx = runs.findIndex((x) => !x.v.pass);
    const shown = failIdx >= 0 && runs[failIdx].r.ok ? failIdx : 0;
    result = runs[shown].r;
    verdict = { ...runs[shown].v, shown, requireMsg: callError || requireMsg };
    verdict.pass = failIdx < 0 && runs.length === tests.length && !requireMsg;
    if (tests.length > 1) {
      if (runs[0].r.ok) verdict.firstOutput = (runs[0].r.output || "").slice(0, 4000);   // ให้ฉากนำผลของชุดที่ 1 ไปแสดงได้ (ด่าน 6)
      if (def.probe && runs[0].r.ok && !callError && !runs.some((x) => x.r.timeout)) {
        // ถามค่าจากเมธอดของผู้เล่นหลายค่า ให้ฉากนำไปใช้ต่อ (ด่าน 7)
        const p = afterCall(await compiler.compile(withCall(code, def.probe)));
        if (p.ok && !p.runtimeError) verdict.probe = p.output.slice(0, 8000);
      }
      verdict.tests = tests.map((t, i) => ({
        label: t.label || "", stdin: t.stdin || "", ran: i < runs.length, pass: i < runs.length && runs[i].v.pass,
      }));
    }
  }
  recordRun(id, code, result, verdict, me.name);
  net.send("run", { id, code, result, verdict, by: me.name });
}

function recordRun(id, code, result, verdict, by) {
  const ts = game.state.terminals[id];
  const wasSolved = ts.solved;
  ts.code = code;
  ts.last = { result, verdict, by };
  if (verdict.pass) ts.solved = true;
  if (editor.termId === id) {
    editor.showResult(result, verdict, by);
    editor.setSolved(ts.solved);
  }
  applyState();
  if (!wasSolved && ts.solved) onTerminalSolved(id);
}

function onTerminalSolved(id) {
  const msg = game.def.onSolved?.[id];
  const all = game.def.terminals.every((t) => game.state.terminals[t.id].solved);
  const extra = game.def.afterSolved?.(game.state, id);
  say(all ? [msg, game.def.allSolved].filter(Boolean) : [msg, extra].filter(Boolean));
  flash();
}

let syncTimers = {};
function queueCodeSync(id, code) {
  clearTimeout(syncTimers[id]);
  syncTimers[id] = setTimeout(() => net.send("code", { id, code }), 250);
}

// ---------------- networking ----------------
net.on("peer-open", () => {
  if (net.isHost) toast("เพื่อนเชื่อมต่อแล้ว");
});
net.on("hello", ({ name }) => {
  // โฮสต์: เพื่อนเข้ามา ส่งสถานะห้องทั้งหมดให้
  voice.reset();
  voice.setAvailable(true);
  partner = { name, slot: 1, focus: null };
  world.ensureRemote(name, COLORS[1]);
  if (game) {
    net.send("sync", { state: game.state, host: { name: me.name } });
    setRoomBadge($("#room").textContent.replace(" · รอเพื่อน…", "") + ` · กับ ${name}`);
    toast(`${name} เข้ามาในยานแล้ว`);
    applyState();
  }
});
net.on("sync", ({ state, host }) => {
  // เพื่อน: ได้สถานะห้องจากโฮสต์ (ตอนเข้าห้อง หรือเมื่อโฮสต์ย้ายไปด่านถัดไป)
  voice.setAvailable(true);
  if (!partner) {
    partner = { name: host.name, slot: 0, focus: null };
    world.ensureRemote(host.name, COLORS[0]);
    if (!$("#room").textContent.includes(" · กับ ")) setRoomBadge($("#room").textContent + ` · กับ ${host.name}`);
  }
  if (!game) loadLevel(state.levelId, state);
  else if (game.state.levelId !== state.levelId) {
    loadLevel(state.levelId, state);
    toast(`ย้ายไป${game.def.title} พร้อมกับ ${host.name}`);
  } else { game.state = state; applyState(); }
});
net.on("advance", ({ from }) => {
  // โฮสต์: เพื่อนกดไปด่านถัดไป ย้ายทั้งคู่พร้อมกัน (ถ้ายังอยู่ด่านเดียวกัน)
  if (!net.isHost || !game || game.def.id !== from) return;
  const next = nextLevelDef();
  if (!next) return;
  toast(`${partner ? partner.name : "เพื่อน"} พาไปด่านถัดไป`);
  advanceLevel();
});
net.on("pose", (p) => world.remote && world.remote.setState(p));
net.on("focus", ({ id }) => {
  if (!partner || !game) return;
  partner.focus = id;
  applyState();
  if (editor.termId) editor.setPartner(partner.focus === editor.termId ? partner.name : null);
});
net.on("code", ({ id, code }) => {
  if (!game) return;
  game.state.terminals[id].code = code;
  if (editor.termId === id) editor.setRemoteCode(code);
});
net.on("run", ({ id, code, result, verdict, by }) => {
  if (!game) return;
  if (editor.termId === id) editor.setRemoteCode(code);
  recordRun(id, code, result, verdict, by);
});
net.on("peer-close", () => {
  voice.reset();
  voice.setAvailable(false);
  if (partner) toast(`${partner.name} หลุดการเชื่อมต่อ` + (net.isHost ? " (รอให้เข้ามาใหม่ด้วยรหัสเดิมได้)" : ""));
  partner = null;
  world.removeRemote();
  if (game) applyState();
});

function sendPose() {
  if (!net.connected) return;
  const p = world.player;
  net.send("pose", { x: +p.pos.x.toFixed(3), z: +p.pos.z.toFixed(3), yaw: +p.yaw.toFixed(3) });
}

// ---------------- HUD ----------------
let sayQueue = [], saying = false, sayTimer = 0;
function say(lines) {
  sayQueue.push(...lines);
  if (!saying) nextLine();
}
function nextLine() {
  const el = $("#subtitle");
  if (!sayQueue.length) { saying = false; el.hidden = true; return; }
  saying = true;
  const line = sayQueue.shift();
  el.hidden = false;
  el.textContent = line;
  sayTimer = setTimeout(nextLine, Math.max(3500, line.length * 70));
}
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), 4500);
}
function flash() {
  const f = $("#flash");
  f.classList.remove("on"); void f.offsetWidth; f.classList.add("on");
}

function onLevelComplete() {
  if (game.state.complete) return;
  game.state.complete = true;
  const done = store.get("done", []);
  if (!done.includes(game.def.id)) store.set("done", [...done, game.def.id]);
  if (editor.isOpen) closeEditor();
  world.setControls(false);
  const next = nextLevelDef();
  if (!next) { showEnding(); return; }
  $("#complete-title").textContent = `ผ่าน${game.def.title.replace(/^ด่าน \d+: /, "ด่าน ")} แล้ว!`;
  $("#complete-text").textContent = game.def.outro || "";
  $("#complete-next").disabled = false;
  $("#complete-next").textContent = `ไป${next.title} →`;
  $("#complete-next-note").textContent = `ด่านถัดไปใช้ความรู้จาก${next.lessonTitle}` +
    (net.connected ? (net.isHost ? " เมื่อกดแล้ว เพื่อนจะย้ายไปพร้อมกัน" : " เมื่อกดแล้ว จะย้ายไปพร้อมกับโฮสต์") : "");
  $("#complete").hidden = false;
}
function showEnding() {
  const done = store.get("done", []);
  $("#ending-title").textContent = game.def.ending?.title || "ภารกิจสำเร็จ";
  $("#ending-text").innerHTML = game.def.ending?.html || "";
  $("#ending-levels").innerHTML = LEVELS.map((l) =>
    `<li class="${done.includes(l.id) ? "ok" : ""}">${done.includes(l.id) ? "✔" : "○"} ${l.title.replace(/^ด่าน (\d+): /, "ด่าน $1 · ")}</li>`).join("");
  $("#ending").hidden = false;
}
$("#complete-stay").addEventListener("click", () => { $("#complete").hidden = true; world.setControls(true); });
$("#complete-next").addEventListener("click", () => advanceLevel());
$("#ending-stay").addEventListener("click", () => { $("#ending").hidden = true; world.setControls(true); });

// สำหรับดีบักใน DevTools: __ns7.world, __ns7.game()
window.__ns7 = { world, game: () => game, openEditor, voice, net };

// เมนูเลือกด่าน
$("#level").innerHTML = LEVELS.map((l) => `<option value="${l.id}">${l.title} (${l.lessonTitle})</option>`).join("");

// ปุ่ม Esc ในเกม = ปล่อยเมาส์ / ปิด editor
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && editor.isOpen) closeEditor();
});
