import type { DataConnection } from "peerjs";
import { cleanName, parseSession, type Session } from "./game";

export type Msg =
  | { t: "join"; name: string }
  | { t: "move"; cell: number }
  | { t: "new" }
  | { t: "reset" }
  | { t: "state"; s: Session };

export type Link = { send: (m: Msg) => void; close: () => void };

export type Events = {
  onReady?: () => void;
  onOpen?: () => void;
  onMessage: (m: Msg) => void;
  onClose: () => void;
  onError: (why: string) => void;
};

const PREFIX = "faceoff-";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function normalizeCode(raw: string) {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
}

export function parseMsg(data: unknown): Msg | null {
  if (!data || typeof data !== "object") return null;
  const m = data as Record<string, unknown>;
  switch (m.t) {
    case "join":
      return { t: "join", name: cleanName(m.name, "Player 2") };
    case "move":
      return typeof m.cell === "number" && Number.isInteger(m.cell) ? { t: "move", cell: m.cell } : null;
    case "new":
      return { t: "new" };
    case "reset":
      return { t: "reset" };
    case "state": {
      const s = parseSession(m.s);
      return s ? { t: "state", s } : null;
    }
    default:
      return null;
  }
}

function wire(conn: DataConnection, ev: Events) {
  conn.on("data", (d) => {
    const m = parseMsg(d);
    if (m) ev.onMessage(m);
  });
}

const TRANSIENT = new Set(["network", "server-error", "socket-error", "socket-closed"]);

export async function createRoom(code: string, ev: Events): Promise<Link> {
  const { Peer } = await import("peerjs");
  const peer = new Peer(PREFIX + code);
  let conn: DataConnection | null = null;
  let live = false;

  const revive = () => {
    if (peer.destroyed || !peer.disconnected) return;
    try {
      peer.reconnect();
    } catch {
      /* retried on the next signal */
    }
  };
  const onVisible = () => {
    if (document.visibilityState === "visible") revive();
  };
  document.addEventListener("visibilitychange", onVisible);
  const timer = setInterval(revive, 4000);

  peer.on("open", () => {
    live = true;
    ev.onReady?.();
  });
  peer.on("disconnected", () => setTimeout(revive, 800));
  peer.on("error", (e) => {
    if (live && TRANSIENT.has(e.type)) setTimeout(revive, 1500);
    else ev.onError(e.type);
  });
  peer.on("connection", (c) => {
    if (conn) {
      c.on("open", () => c.close());
      return;
    }
    conn = c;
    c.on("open", () => ev.onOpen?.());
    c.on("close", () => {
      if (conn === c) {
        conn = null;
        ev.onClose();
      }
    });
    wire(c, ev);
  });

  return {
    send: (m) => {
      if (conn?.open) conn.send(m);
    },
    close: () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      peer.destroy();
    },
  };
}

export async function joinRoom(code: string, ev: Events): Promise<Link> {
  const { Peer } = await import("peerjs");
  const peer = new Peer();
  let conn: DataConnection | null = null;
  let opened = false;
  let tries = 0;

  const connect = () => {
    const c = peer.connect(PREFIX + code, { reliable: true });
    conn = c;
    c.on("open", () => {
      opened = true;
      ev.onOpen?.();
    });
    c.on("close", () => ev.onClose());
    wire(c, ev);
  };

  peer.on("error", (e) => {
    if (e.type === "peer-unavailable" && !opened && tries < 4) {
      tries++;
      setTimeout(() => !peer.destroyed && connect(), 1500);
    } else {
      ev.onError(e.type);
    }
  });
  peer.on("open", connect);

  return {
    send: (m) => {
      if (conn?.open) conn.send(m);
    },
    close: () => peer.destroy(),
  };
}
