import { useCallback, useEffect, useRef, useState } from "react";
import Peer, { type DataConnection, type PeerOptions } from "peerjs";
import { defaultBoardId, getBoard } from "@/data/boards";
import {
  clampSpeed,
  createCombatState,
  createEnemyCombatant,
  createPlayerCombatant,
  setCombatantBuff,
  simulateOneStep,
  type CombatState,
} from "@/multiplayer/combat";

export interface Player {
  id: string;
  name: string;
  color: string;
  position: number;
  connected: boolean;
  blacklist?: number[];
  speed: number;
}

export interface RollEntry {
  id: string;
  playerId: string;
  playerName: string;
  color: string;
  sides: number;
  value: number;
  values?: number[];
  isMove: boolean;
  from?: number;
  to?: number;
  reachedEnd?: boolean;
  at: number;
}

export interface RoomState {
  code: string;
  hostId: string;
  boardId: string;
  order: string[];
  players: Record<string, Player>;
  currentPlayerId: string | null;
  /** true quand le joueur courant a déjà lancé son dé de déplacement ce tour-ci. */
  turnRolled: boolean;
  rolling: { playerId: string; sides: number; count: number } | null;
  lastRoll: RollEntry | null;
  log: RollEntry[];
  combat: CombatState | null;
  version: number;
}

type ClientMsg =
  | { type: "join"; playerId: string; name: string }
  | { type: "roll"; sides: number; count?: number; move?: boolean }
  | { type: "endTurn" }
  | { type: "setBlacklist"; faces: number[] }
  | { type: "setSpeed"; speed: number }
  | { type: "setBuff"; buff: number };

type HostMsg =
  | { type: "state"; state: RoomState }
  | { type: "error"; message: string };

export type RoomStatus = "connecting" | "connected" | "reconnecting";

export const PLAYER_COLORS = [
  "#F97316", "#3B82F6", "#22C55E", "#EAB308",
  "#EC4899", "#A855F7", "#14B8A6", "#EF4444",
  "#84CC16", "#06B6D4",
];

const ROLL_DURATION_MS = 700;
const LOG_SIZE = 30;
const MAX_SIDES = 100000;
const MAX_DICE = 100;
export const MOVE_DIE_SIDES = 6;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// ---------------------------------------------------------------------------
// Utilitaires
// ---------------------------------------------------------------------------

export function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < 5; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return code;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

function peerIdFor(code: string) {
  return `naruto-dice-room-${code}`;
}

function randomId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function getMyPlayerId(): string {
  let id = sessionStorage.getItem("nd-player-id");
  if (!id) {
    id = randomId();
    sessionStorage.setItem("nd-player-id", id);
  }
  return id;
}

const hostKey = (code: string) => `nd-host-${code}`;

export function isHostOf(code: string): boolean {
  return sessionStorage.getItem(hostKey(code)) !== null;
}

function saveHostState(state: RoomState) {
  try {
    sessionStorage.setItem(hostKey(state.code), JSON.stringify(state));
  } catch {
  }
}

function loadHostState(code: string): RoomState | null {
  try {
    const raw = sessionStorage.getItem(hostKey(code));
    if (!raw || raw === "new") return null;
    return JSON.parse(raw) as RoomState;
  } catch {
    return null;
  }
}

export function markAsHost(code: string) {
  sessionStorage.setItem(hostKey(code), "new");
}

function peerOptions(): PeerOptions {
  const env = import.meta.env;
  const opts: PeerOptions = {
    debug: 0,
    config: {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun.cloudflare.com:3478" },
      ],
    },
  };
  if (env.VITE_PEER_HOST) {
    opts.host = env.VITE_PEER_HOST;
    opts.port = Number(env.VITE_PEER_PORT || 443);
    opts.path = env.VITE_PEER_PATH || "/";
    opts.secure = env.VITE_PEER_SECURE !== "false";
  }
  return opts;
}

function nextPlayerId(state: RoomState, fromId: string | null): string | null {
  const { order, players } = state;
  if (order.length === 0) return null;
  const start = fromId ? order.indexOf(fromId) : -1;
  const anyoneOnline = order.some((id) => players[id]?.connected);
  for (let step = 1; step <= order.length; step++) {
    const id = order[(start + step + order.length) % order.length];
    if (!anyoneOnline || players[id]?.connected) return id;
  }
  return order[0];
}

/** Donne la main à un joueur précis et remet le tour à zéro. */
function setCurrentPlayer(state: RoomState, pid: string | null) {
  state.currentPlayerId = pid;
  state.turnRolled = false;
}

/** Passe au joueur suivant dans l'ordre et remet le tour à zéro. */
function goToNextPlayer(state: RoomState, fromId: string | null) {
  setCurrentPlayer(state, nextPlayerId(state, fromId));
}

export function availableFaces(cellCount: number, blacklist: number[] = []): number[] {
  return Array.from({ length: cellCount }, (_, i) => i + 1).filter((n) => !blacklist.includes(n));
}

export function destinationCell(position: number, steps: number, cellCount: number, blacklist: number[] = []): number {
  if (availableFaces(cellCount, blacklist).length === 0) return position;
  let cell = position;
  let remaining = steps;
  while (remaining > 0) {
    cell = (cell % cellCount) + 1;
    if (!blacklist.includes(cell)) remaining--;
  }
  return cell;
}

function newRoomState(code: string, hostId: string, hostName: string): RoomState {
  return {
    code,
    hostId,
    boardId: defaultBoardId,
    order: [hostId],
    players: {
      [hostId]: { id: hostId, name: hostName, color: PLAYER_COLORS[0], position: 1, connected: true, speed: 0 },
    },
    currentPlayerId: hostId,
    turnRolled: false,
    rolling: null,
    lastRoll: null,
    log: [],
    combat: null,
    version: 1,
  };
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useRoom(code: string, playerId: string, playerName: string) {
  const isHost = isHostOf(code);
  const [state, setState] = useState<RoomState | null>(null);
  const [status, setStatus] = useState<RoomStatus>("connecting");
  const [error, setError] = useState<string | null>(null);

  const stateRef = useRef<RoomState | null>(null);
  const peerRef = useRef<Peer | null>(null);
  const connsRef = useRef<Map<DataConnection, string | null>>(new Map());
  const hostConnRef = useRef<DataConnection | null>(null);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const aliveRef = useRef(true);

  const later = useCallback((fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timersRef.current.delete(t);
      if (aliveRef.current) fn();
    }, ms);
    timersRef.current.add(t);
  }, []);

  const commit = useCallback((mutate: (s: RoomState) => void) => {
    const current = stateRef.current;
    if (!current) return;
    const next: RoomState = structuredClone(current);
    mutate(next);
    next.version = current.version + 1;
    stateRef.current = next;
    setState(next);
    saveHostState(next);
    const msg: HostMsg = { type: "state", state: next };
    connsRef.current.forEach((pid, conn) => {
      if (pid && conn.open) conn.send(msg);
    });
  }, []);

  const hostRoll = useCallback(
    (pid: string, sidesRaw: number, countRaw = 1, move = false): string | null => {
      const s = stateRef.current;
      if (!s) return "Salon pas prêt";
      const player = s.players[pid];
      if (!player) return "Joueur inconnu";
      const sides = move ? MOVE_DIE_SIDES : Math.floor(sidesRaw);
      if (!Number.isFinite(sides) || sides < 1 || sides > MAX_SIDES) return "Dé invalide";
      const count = move ? 1 : Math.floor(countRaw);
      if (!Number.isFinite(count) || count < 1 || count > MAX_DICE) return `Entre 1 et ${MAX_DICE} dés`;
      if (s.rolling) return "Un lancer est déjà en cours";
      const board = getBoard(s.boardId);
      const isMove = move;
      if (isMove && s.currentPlayerId !== pid) return "Ce n'est pas ton tour";
      if (isMove && s.turnRolled) return "Tu as déjà avancé : termine ton tour";
      if (isMove && availableFaces(board.sides, player.blacklist).length === 0) {
        return "Toutes les cases sont dans ta liste noire";
      }

      commit((d) => {
        d.rolling = { playerId: pid, sides, count };
      });
      later(() => {
        const values = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
        const value = values.reduce((a, b) => a + b, 0);
        commit((d) => {
          const p = d.players[pid];
          const entry: RollEntry = {
            id: randomId(),
            playerId: pid,
            playerName: p?.name ?? "?",
            color: p?.color ?? "#999",
            sides,
            value,
            ...(count > 1 ? { values } : {}),
            isMove,
            at: Date.now(),
          };
          d.rolling = null;
          d.lastRoll = entry;
          if (isMove && p) {
            const to = destinationCell(p.position, value, board.sides, p.blacklist);
            entry.from = p.position;
            entry.to = to;
            entry.reachedEnd = to === board.sides;
            p.position = to;
            // Le tour ne s'arrête pas tout seul : le joueur clique sur « Fin de tour ».
            d.turnRolled = true;
          }
          d.log = [entry, ...d.log].slice(0, LOG_SIZE);
        });
      }, ROLL_DURATION_MS);
      return null;
    },
    [commit, later],
  );

  const hostEndTurn = useCallback(
    (pid: string): string | null => {
      const s = stateRef.current;
      if (!s) return "Salon pas prêt";
      if (s.currentPlayerId !== pid) return "Ce n'est pas ton tour";
      if (s.rolling) return "Un lancer est déjà en cours";
      commit((d) => goToNextPlayer(d, pid));
      return null;
    },
    [commit],
  );

  const hostSetBlacklist = useCallback(
    (pid: string, faces: unknown) => {
      if (!Array.isArray(faces)) return;
      commit((d) => {
        const p = d.players[pid];
        if (!p) return;
        const sides = getBoard(d.boardId).sides;
        const clean = faces.map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= sides);
        p.blacklist = Array.from(new Set(clean)).sort((a, b) => a - b);
      });
    },
    [commit],
  );

  const hostSetSpeed = useCallback(
    (pid: string, speedRaw: number) => {
      commit((d) => {
        const p = d.players[pid];
        if (!p) return;
        const speed = clampSpeed(speedRaw);
        p.speed = speed;
        const combatant = d.combat?.combatants.find((c) => c.id === pid);
        if (combatant) combatant.speed = speed;
      });
    },
    [commit],
  );

  const hostSetBuff = useCallback(
    (combatantId: string, buffRaw: number) => {
      commit((d) => {
        if (d.combat) setCombatantBuff(d.combat, combatantId, buffRaw);
      });
    },
    [commit],
  );

  const hostJoin = useCallback(
    (conn: DataConnection, pid: string, name: string) => {
      connsRef.current.forEach((other, c) => {
        if (other === pid && c !== conn) {
          connsRef.current.delete(c);
          c.close();
        }
      });
      connsRef.current.set(conn, pid);
      const cleanName = (name || "Joueur").trim().slice(0, 24) || "Joueur";
      commit((d) => {
        const existing = d.players[pid];
        if (existing) {
          existing.connected = true;
          existing.name = cleanName;
        } else {
          const used = new Set(Object.values(d.players).map((p) => p.color));
          const color =
            PLAYER_COLORS.find((c) => !used.has(c)) ??
            PLAYER_COLORS[Object.keys(d.players).length % PLAYER_COLORS.length];
          d.players[pid] = { id: pid, name: cleanName, color, position: 1, connected: true, speed: 0 };
          d.order.push(pid);
        }
        if (!d.currentPlayerId || !d.players[d.currentPlayerId]) setCurrentPlayer(d, d.order[0] ?? null);
      });
    },
    [commit],
  );

  const hostDisconnect = useCallback(
    (conn: DataConnection) => {
      const pid = connsRef.current.get(conn);
      connsRef.current.delete(conn);
      if (!pid) return;
      const stillThere = Array.from(connsRef.current.values()).includes(pid);
      if (stillThere) return;
      commit((d) => {
        if (d.players[pid]) d.players[pid].connected = false;
        if (d.currentPlayerId === pid && !d.rolling) goToNextPlayer(d, pid);
      });
    },
    [commit],
  );

  // ----- Connexion ---------------------------------------------------------
  useEffect(() => {
    aliveRef.current = true;
    let peer: Peer | null = null;

    if (isHost) {
      const saved = loadHostState(code);
      const initial = saved ?? newRoomState(code, playerId, playerName);
      Object.values(initial.players).forEach((p) => {
        p.connected = p.id === playerId;
        if (typeof p.speed !== "number" || !Number.isFinite(p.speed)) p.speed = 0;
      });
      initial.rolling = null;
      initial.turnRolled = initial.turnRolled === true;
      if (!initial.combat) initial.combat = null;
      initial.combat?.combatants.forEach((c) => {
        if (typeof c.buff !== "number") c.buff = 0;
        if (c.pendingBuff === undefined) c.pendingBuff = null;
      });
      if (initial.players[playerId]) initial.players[playerId].name = playerName;
      stateRef.current = initial;
      setState(initial);
      saveHostState(initial);

      const startHost = () => {
        if (!aliveRef.current) return;
        peer = new Peer(peerIdFor(code), peerOptions());
        peerRef.current = peer;
        peer.on("open", () => {
          setStatus("connected");
          setError(null);
        });
        peer.on("connection", (conn) => {
          connsRef.current.set(conn, null);
          conn.on("data", (raw) => {
            const msg = raw as ClientMsg;
            if (!msg || typeof msg !== "object") return;
            if (msg.type === "join" && typeof msg.playerId === "string") {
              hostJoin(conn, msg.playerId.slice(0, 40), String(msg.name ?? ""));
            } else if (msg.type === "roll") {
              const pid = connsRef.current.get(conn);
              if (!pid) return;
              const err = hostRoll(pid, Number(msg.sides), msg.count === undefined ? 1 : Number(msg.count), msg.move === true);
              if (err) conn.send({ type: "error", message: err } satisfies HostMsg);
            } else if (msg.type === "endTurn") {
              const pid = connsRef.current.get(conn);
              if (!pid) return;
              const err = hostEndTurn(pid);
              if (err) conn.send({ type: "error", message: err } satisfies HostMsg);
            } else if (msg.type === "setBlacklist") {
              const pid = connsRef.current.get(conn);
              if (pid) hostSetBlacklist(pid, msg.faces);
            } else if (msg.type === "setSpeed") {
              const pid = connsRef.current.get(conn);
              if (pid) hostSetSpeed(pid, Number(msg.speed));
            } else if (msg.type === "setBuff") {
              const pid = connsRef.current.get(conn);
              if (pid) hostSetBuff(pid, Number(msg.buff));
            }
          });
          conn.on("close", () => hostDisconnect(conn));
          conn.on("error", () => hostDisconnect(conn));
        });
        peer.on("disconnected", () => {
          if (peer && !peer.destroyed) peer.reconnect();
        });
        peer.on("error", (err) => {
          const type = (err as { type?: string }).type;
          if (type === "unavailable-id") {
            setStatus("reconnecting");
            setError("Récupération du salon…");
            peer?.destroy();
            later(startHost, 2500);
          } else if (type === "network" || type === "server-error" || type === "socket-error" || type === "socket-closed") {
            setStatus("reconnecting");
            setError("Connexion au serveur perdue, nouvelle tentative…");
            peer?.destroy();
            later(startHost, 3000);
          }
        });
      };
      startHost();
    } else {
      let retryScheduled = false;
      const scheduleRetry = (ms: number) => {
        if (retryScheduled) return;
        retryScheduled = true;
        later(() => {
          retryScheduled = false;
          connectToHost();
        }, ms);
      };

      const connectToHost = () => {
        if (!peer || peer.destroyed || !aliveRef.current) return;
        if (peer.disconnected) {
          peer.reconnect();
          return;
        }
        hostConnRef.current?.close();
        const conn = peer.connect(peerIdFor(code), { reliable: true });
        hostConnRef.current = conn;
        conn.on("open", () => {
          conn.send({ type: "join", playerId, name: playerName } satisfies ClientMsg);
          setStatus("connected");
          setError(null);
        });
        conn.on("data", (raw) => {
          const msg = raw as HostMsg;
          if (msg?.type === "state") {
            setState((prev) => (prev && prev.version > msg.state.version && prev.code === msg.state.code ? prev : msg.state));
          } else if (msg?.type === "error") {
            setError(msg.message);
            later(() => setError(null), 2500);
          }
        });
        conn.on("close", () => {
          if (hostConnRef.current !== conn) return;
          setStatus("reconnecting");
          scheduleRetry(2000);
        });
      };

      const startGuest = () => {
        peer = new Peer(peerOptions());
        peerRef.current = peer;
        peer.on("open", () => connectToHost());
        peer.on("disconnected", () => {
          if (peer && !peer.destroyed) later(() => peer && !peer.destroyed && peer.reconnect(), 1500);
        });
        peer.on("error", (err) => {
          const type = (err as { type?: string }).type;
          setStatus("reconnecting");
          if (type === "peer-unavailable") {
            setError("Salon introuvable : l'hôte n'est pas (ou plus) connecté. Nouvelle tentative…");
            scheduleRetry(3000);
          } else if (type === "network" || type === "server-error" || type === "socket-error" || type === "socket-closed") {
            setError("Connexion au serveur perdue, nouvelle tentative…");
            peer?.destroy();
            later(startGuest, 3000);
          } else {
            scheduleRetry(3000);
          }
        });
      };
      startGuest();
    }

    return () => {
      aliveRef.current = false;
      timersRef.current.forEach(clearTimeout);
      timersRef.current.clear();
      connsRef.current.forEach((_, c) => c.close());
      connsRef.current.clear();
      hostConnRef.current = null;
      peerRef.current?.destroy();
      peerRef.current = null;
    };
  }, [code, isHost, playerId]);

  // ----- Actions -----------------------------------------------------------
  const roll = useCallback(
    (sides: number, count = 1, move = false) => {
      if (isHost) {
        const err = hostRoll(playerId, sides, count, move);
        if (err) {
          setError(err);
          later(() => setError(null), 2500);
        }
      } else {
        const conn = hostConnRef.current;
        if (conn?.open) conn.send({ type: "roll", sides, count, move } satisfies ClientMsg);
      }
    },
    [isHost, hostRoll, playerId, later],
  );

  const rollMove = useCallback(() => roll(MOVE_DIE_SIDES, 1, true), [roll]);

  const endTurn = useCallback(() => {
    if (isHost) {
      const err = hostEndTurn(playerId);
      if (err) {
        setError(err);
        later(() => setError(null), 2500);
      }
    } else {
      const conn = hostConnRef.current;
      if (conn?.open) conn.send({ type: "endTurn" } satisfies ClientMsg);
    }
  }, [isHost, hostEndTurn, playerId, later]);

  const setMyBlacklist = useCallback(
    (faces: number[]) => {
      if (isHost) {
        hostSetBlacklist(playerId, faces);
      } else {
        const conn = hostConnRef.current;
        if (conn?.open) conn.send({ type: "setBlacklist", faces } satisfies ClientMsg);
      }
    },
    [isHost, hostSetBlacklist, playerId],
  );

  const setMySpeed = useCallback(
    (speed: number) => {
      if (isHost) {
        hostSetSpeed(playerId, speed);
      } else {
        const conn = hostConnRef.current;
        if (conn?.open) conn.send({ type: "setSpeed", speed } satisfies ClientMsg);
      }
    },
    [isHost, hostSetSpeed, playerId],
  );

  const setMyBuff = useCallback(
    (buff: number) => {
      if (isHost) {
        hostSetBuff(playerId, buff);
      } else {
        const conn = hostConnRef.current;
        if (conn?.open) conn.send({ type: "setBuff", buff } satisfies ClientMsg);
      }
    },
    [isHost, hostSetBuff, playerId],
  );

  const hostActions = {
    move(pid: string, dir: -1 | 1) {
      commit((d) => {
        const i = d.order.indexOf(pid);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= d.order.length) return;
        [d.order[i], d.order[j]] = [d.order[j], d.order[i]];
      });
    },
    shuffle() {
      commit((d) => {
        for (let i = d.order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [d.order[i], d.order[j]] = [d.order[j], d.order[i]];
        }
        setCurrentPlayer(d, d.order[0] ?? null);
      });
    },
    setCurrent(pid: string) {
      commit((d) => {
        if (d.players[pid] && !d.rolling) setCurrentPlayer(d, pid);
      });
    },
    skip() {
      commit((d) => {
        if (!d.rolling) goToNextPlayer(d, d.currentPlayerId);
      });
    },
    remove(pid: string) {
      if (pid === playerId) return;
      connsRef.current.forEach((other, c) => {
        if (other === pid) {
          connsRef.current.delete(c);
          c.close();
        }
      });
      commit((d) => {
        delete d.players[pid];
        const wasCurrent = d.currentPlayerId === pid;
        const idx = d.order.indexOf(pid);
        d.order = d.order.filter((id) => id !== pid);
        if (wasCurrent) setCurrentPlayer(d, d.order.length ? d.order[idx % d.order.length] : null);
        if (d.combat) d.combat.combatants = d.combat.combatants.filter((c) => c.id !== pid);
      });
    },
    setBoard(boardId: string) {
      commit((d) => {
        if (d.rolling) return;
        d.boardId = getBoard(boardId).id;
        Object.values(d.players).forEach((p) => {
          p.position = 1;
          p.blacklist = [];
        });
        d.lastRoll = null;
        setCurrentPlayer(d, d.order[0] ?? null);
      });
    },
    reset() {
      commit((d) => {
        if (d.rolling) return;
        Object.values(d.players).forEach((p) => (p.position = 1));
        d.lastRoll = null;
        d.log = [];
        setCurrentPlayer(d, d.order[0] ?? null);
      });
    },
    startCombat() {
      commit((d) => {
        d.combat = createCombatState(Object.values(d.players));
      });
    },
    endCombat() {
      commit((d) => {
        d.combat = null;
      });
    },
    addEnemy(name: string, speed: number) {
      commit((d) => {
        if (!d.combat) return;
        d.combat.combatants.push(createEnemyCombatant(name, speed));
      });
    },
    addPlayerToCombat(pid: string) {
      commit((d) => {
        if (!d.combat) return;
        const p = d.players[pid];
        if (!p || d.combat.combatants.some((c) => c.id === pid)) return;
        d.combat.combatants.push(createPlayerCombatant(p));
      });
    },
    removeCombatant(id: string) {
      commit((d) => {
        if (!d.combat) return;
        d.combat.combatants = d.combat.combatants.filter((c) => c.id !== id);
      });
    },
    setCombatantSpeed(id: string, speed: number) {
      commit((d) => {
        const c = d.combat?.combatants.find((x) => x.id === id);
        if (c) c.speed = clampSpeed(speed);
        const p = d.players[id];
        if (p && c?.kind === "player") p.speed = c.speed;
      });
    },
    setCombatantBuff(id: string, buff: number) {
      hostSetBuff(id, buff);
    },
    nextCombatTurn() {
      commit((d) => {
        if (!d.combat || !d.combat.active) return;
        const winnerId = simulateOneStep(d.combat.combatants);
        if (!winnerId) return;
        const winner = d.combat.combatants.find((c) => c.id === winnerId);
        d.combat.turnCount += 1;
        d.combat.currentId = winnerId;
        d.combat.history = [
          { combatantId: winnerId, name: winner?.name ?? "?", turn: d.combat.turnCount },
          ...d.combat.history,
        ].slice(0, 20);
      });
    },
  };

  return { state, status, error, isHost, roll, rollMove, endTurn, setMyBlacklist, setMySpeed, setMyBuff, hostActions };
}

export type HostActions = ReturnType<typeof useRoom>["hostActions"];
