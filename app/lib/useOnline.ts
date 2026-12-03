"use client";

import { useCallback, useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { applyMove, cleanName, evaluate, initialSession, newGame, resetScores, type Session } from "./game";
import { createRoom, joinRoom, makeCode, type Link, type Msg } from "./net";

export type OnlineStatus = "idle" | "starting" | "waiting" | "connecting" | "connected" | "closed" | "error";
export type Role = "host" | "guest";

function explain(type: string) {
  if (type === "peer-unavailable") return "Room not found. Check the code, and ask your friend to keep their game page open.";
  if (type === "unavailable-id") return "Could not create the room. Please try again.";
  return "Connection problem. Check your internet and try again.";
}

export function useOnline(session: Session, setSession: Dispatch<SetStateAction<Session>>) {
  const [status, setStatus] = useState<OnlineStatus>("idle");
  const [role, setRole] = useState<Role | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const link = useRef<Link | null>(null);

  const leave = useCallback(() => {
    link.current?.close();
    link.current = null;
    setStatus("idle");
    setRole(null);
    setCode("");
    setError("");
  }, []);

  useEffect(() => {
    const ref = link;
    const bye = () => ref.current?.close();
    window.addEventListener("pagehide", bye);
    return () => {
      window.removeEventListener("pagehide", bye);
      bye();
    };
  }, []);

  useEffect(() => {
    if (role === "host" && status === "connected") link.current?.send({ t: "state", s: session });
  }, [session, role, status]);

  const fail = useCallback((type: string) => {
    setError(explain(type));
    setStatus("error");
  }, []);

  const host = useCallback(
    async (rawName: string) => {
      leave();
      const room = makeCode();
      setRole("host");
      setCode(room);
      setStatus("starting");
      setSession({ ...initialSession(), names: { X: cleanName(rawName, "Player 1"), O: "Player 2" } });
      try {
        link.current = await createRoom(room, {
          onReady: () => setStatus("waiting"),
          onMessage: (m) => {
            if (m.t === "join") {
              setSession((s) => ({ ...s, moves: [], names: { ...s.names, O: m.name } }));
              setStatus("connected");
            } else if (m.t === "move") {
              setSession((s) => (evaluate(s.moves).turn === "O" ? (applyMove(s, m.cell) ?? s) : s));
            } else if (m.t === "new") {
              setSession(newGame);
            } else if (m.t === "reset") {
              setSession(resetScores);
            }
          },
          onClose: () => setStatus("closed"),
          onError: fail,
        });
      } catch {
        fail("network");
      }
    },
    [leave, setSession, fail],
  );

  const join = useCallback(
    async (room: string, rawName: string) => {
      leave();
      setRole("guest");
      setCode(room);
      setStatus("connecting");
      const name = cleanName(rawName, "Player 2");
      try {
        link.current = await joinRoom(room, {
          onOpen: () => link.current?.send({ t: "join", name }),
          onMessage: (m) => {
            if (m.t === "state") {
              setSession(m.s);
              setStatus("connected");
            }
          },
          onClose: () => setStatus("closed"),
          onError: fail,
        });
      } catch {
        fail("network");
      }
    },
    [leave, setSession, fail],
  );

  const send = useCallback((m: Msg) => link.current?.send(m), []);

  return { status, role, code, error, host, join, leave, send };
}
