// คุยเสียงระหว่างผู้เล่นสองคน (WebRTC ผ่าน PeerJS เสียงไม่ผ่านเซิร์ฟเวอร์ของเกมและไม่ถูกบันทึก)
// แต่ละคน "โทร" ส่งเสียงของตัวเองไปหาอีกฝ่ายทางเดียว ใครเปิดไมค์ก่อนหลัง หรือเปิดคนเดียวก็ได้
// ปิดไมค์ = หยุดใช้ไมโครโฟนจริง (ไฟไมค์ในเบราว์เซอร์ดับ) ไม่ใช่แค่ลดเสียง

const MIC_ERRORS = {
  NotAllowedError: "เบราว์เซอร์ไม่อนุญาตให้ใช้ไมค์ กดไอคอนหน้าที่อยู่เว็บแล้วอนุญาตไมโครโฟน",
  NotFoundError: "ไม่พบไมโครโฟนในเครื่องนี้",
  NotReadableError: "เปิดไมค์ไม่ได้ อาจมีโปรแกรมอื่นใช้อยู่",
};

export class Voice {
  /** onChange({available, on, busy, partnerOn, talking, partnerTalking}) ถูกเรียกเมื่อสถานะเปลี่ยน */
  constructor(net, { onChange, onError }) {
    this.net = net;
    this.onChange = onChange;
    this.onError = onError;
    this.stream = null;      // เสียงจากไมค์ของเรา
    this.outCall = null;     // สายที่เราส่งเสียงออก
    this.inCall = null;      // สายที่เพื่อนส่งเสียงมา
    this.session = 0;        // เพิ่มทุกครั้งที่ reset เพื่อทิ้งคำขอไมค์ที่ค้างอยู่
    this.state = { available: false, on: false, busy: false, partnerOn: false, talking: false, partnerTalking: false };
    this.audio = new Audio();
    this.audio.autoplay = true;
    this.meters = {};

    net.on("call", (call) => this.receive(call));
    net.on("mic", ({ on }) => { if (!on) this.dropIncoming(); });
    setInterval(() => this.updateMeters(), 120);
  }

  set(patch) {
    if (Object.keys(patch).every((k) => this.state[k] === patch[k])) return;
    Object.assign(this.state, patch);
    this.onChange(this.state);
  }

  setAvailable(v) { this.set({ available: v }); }

  async toggle() {
    if (this.state.busy) return;
    if (this.state.on) { this.stopMic(); return; }
    if (!this.net.connected) { this.onError("ต้องมีเพื่อนอยู่ในห้องก่อนถึงจะเปิดไมค์ได้"); return; }
    if (!navigator.mediaDevices?.getUserMedia) { this.onError("เบราว์เซอร์นี้ใช้ไมค์ไม่ได้ ต้องเปิดเกมผ่าน https"); return; }

    const session = this.session;
    this.set({ busy: true });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      // ระหว่างรอกดอนุญาต เพื่อนอาจหลุดหรือเปลี่ยนคนไปแล้ว: ห้ามส่งเสียงต่อ
      if (session !== this.session || !this.net.connected) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      this.stream = stream;
      stream.getAudioTracks()[0].onended = () => { if (this.stream === stream) this.stopMic(); };  // ถอดไมค์ออก
      this.outCall = this.net.peer.call(this.net.conn.peer, stream);
      this.outCall.on("error", () => {});
      this.meters.talking = this.makeMeter(stream);
      this.set({ on: true });
    } catch (e) {
      this.onError(MIC_ERRORS[e.name] || "เปิดไมค์ไม่สำเร็จ: " + e.message);
    } finally {
      if (session === this.session) this.set({ busy: false });
    }
  }

  stopMic() {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    this.outCall?.close();
    this.outCall = null;
    this.closeMeter("talking");
    this.net.send("mic", { on: false });
    this.set({ on: false, talking: false });
  }

  receive(call) {
    // รับสายเฉพาะจากเพื่อนที่อยู่ในห้องตอนนี้เท่านั้น
    if (!this.net.conn || call.peer !== this.net.conn.peer) { call.close(); return; }
    this.dropIncoming();
    this.inCall = call;
    call.on("stream", (stream) => {
      if (this.inCall !== call || this.audio.srcObject === stream) return;
      this.audio.srcObject = stream;
      this.audio.play().catch(() => this.onError("เบราว์เซอร์บล็อกเสียง คลิกที่หน้าเกมหนึ่งครั้งแล้วให้เพื่อนเปิดไมค์ใหม่"));
      this.meters.partnerTalking = this.makeMeter(stream);
      this.set({ partnerOn: true });
    });
    call.on("close", () => { if (this.inCall === call) this.dropIncoming(); });
    call.on("error", () => {});
    call.answer();   // รับฟังอย่างเดียว ไม่ส่งเสียงเรากลับไปจนกว่าจะเปิดไมค์เอง
  }

  dropIncoming() {
    const call = this.inCall;
    this.inCall = null;
    call?.close();
    this.audio.srcObject = null;
    this.closeMeter("partnerTalking");
    this.set({ partnerOn: false, partnerTalking: false });
  }

  /** เพื่อนหลุดหรือเปลี่ยนคน: ปิดไมค์เสมอ ให้ผู้เล่นเลือกเปิดใหม่เอง */
  reset() {
    this.session++;
    this.stopMic();
    this.dropIncoming();
    this.set({ busy: false });
  }

  // ---------------- ไฟแสดงว่าใครกำลังพูด ----------------
  makeMeter(stream) {
    this.ctx ||= new AudioContext();
    this.ctx.resume().catch(() => {});
    const source = this.ctx.createMediaStreamSource(stream);
    const analyser = this.ctx.createAnalyser();
    analyser.fftSize = 512;
    source.connect(analyser);   // แค่วัดระดับเสียง ไม่ต่อออกลำโพง
    return { source, analyser, data: new Float32Array(analyser.fftSize), until: 0 };
  }

  closeMeter(key) {
    this.meters[key]?.source.disconnect();
    delete this.meters[key];
  }

  updateMeters() {
    for (const [key, m] of Object.entries(this.meters)) {
      m.analyser.getFloatTimeDomainData(m.data);
      const rms = Math.sqrt(m.data.reduce((s, v) => s + v * v, 0) / m.data.length);
      if (rms > 0.015) m.until = Date.now() + 350;
      this.set({ [key]: Date.now() < m.until });
    }
  }
}
