// เชื่อมต่อผู้เล่น 2 คนแบบ peer-to-peer (WebRTC) ผ่าน PeerJS
// เซิร์ฟเวอร์ของ PeerJS ช่วยแค่ "แนะนำตัว" ให้สองเครื่องเจอกัน หลังจากนั้นข้อมูลวิ่งตรงถึงกัน
/* global Peer */

const PREFIX = "ns7-escape-v1-";
const ROOM_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function randomRoomCode() {
  return Array.from({ length: 5 }, () => ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)]).join("");
}

export class Net {
  constructor() {
    this.peer = null;
    this.conn = null;
    this.isHost = false;
    this.handlers = {};
  }

  on(type, fn) { (this.handlers[type] ||= []).push(fn); }
  emit(type, data) { (this.handlers[type] || []).forEach((fn) => fn(data)); }
  get connected() { return !!(this.conn && this.conn.open); }

  send(type, data) {
    if (this.connected) this.conn.send({ type, data });
  }

  attach(conn) {
    if (this.conn && this.conn !== conn) this.conn.close();
    this.conn = conn;
    conn.on("open", () => this.emit("peer-open"));
    conn.on("data", (m) => m && m.type && this.emit(m.type, m.data));
    conn.on("close", () => { if (this.conn === conn) { this.conn = null; this.emit("peer-close"); } });
    conn.on("error", () => {});
    if (conn.open) this.emit("peer-open");
  }

  /** สร้างห้อง: เครื่องนี้เป็นโฮสต์ รอเพื่อนกรอกรหัสเข้ามา */
  host(code) {
    this.isHost = true;
    return new Promise((resolve, reject) => {
      if (typeof Peer === "undefined") { reject(new Error("โหลดระบบออนไลน์ไม่สำเร็จ (ตรวจอินเทอร์เน็ต)")); return; }
      this.peer = new Peer(PREFIX + code);
      this.peer.on("call", (call) => this.emit("call", call));
      this.peer.on("open", () => resolve(code));
      this.peer.on("connection", (conn) => this.attach(conn));
      this.peer.on("error", (e) => {
        if (e.type === "unavailable-id") reject(new Error("รหัสห้องนี้ถูกใช้อยู่ ลองสร้างใหม่"));
        else if (!this.connected) reject(new Error("เชื่อมต่อไม่สำเร็จ: " + e.type));
      });
      this.peer.on("disconnected", () => { try { this.peer.reconnect(); } catch {} });
    });
  }

  /** เข้าห้องของเพื่อนด้วยรหัส */
  join(code) {
    this.isHost = false;
    return new Promise((resolve, reject) => {
      if (typeof Peer === "undefined") { reject(new Error("โหลดระบบออนไลน์ไม่สำเร็จ (ตรวจอินเทอร์เน็ต)")); return; }
      this.peer = new Peer();
      this.peer.on("call", (call) => this.emit("call", call));
      const timer = setTimeout(() => reject(new Error("หาห้องไม่เจอ ตรวจรหัสอีกครั้ง หรือให้เพื่อนสร้างห้องใหม่")), 15000);
      this.peer.on("open", () => {
        const conn = this.peer.connect(PREFIX + code.toUpperCase(), { reliable: true });
        this.attach(conn);
        conn.on("open", () => { clearTimeout(timer); resolve(); });
      });
      this.peer.on("error", (e) => {
        clearTimeout(timer);
        reject(new Error(e.type === "peer-unavailable" ? "ไม่มีห้องรหัสนี้ ตรวจรหัสอีกครั้ง" : "เชื่อมต่อไม่สำเร็จ: " + e.type));
      });
    });
  }
}
