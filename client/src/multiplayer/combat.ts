// Système de combat façon "jauge de vitesse" (ATB) : chaque combattant remplit
// une jauge proportionnellement à sa vitesse ; le premier à la remplir joue puis
// repart de zéro. Un combattant deux fois plus rapide joue deux fois plus souvent.
//
// Buffs : un buff saisi reste "en attente" et ne s'applique qu'au début du prochain
// tour du combattant (sa jauge repart alors de zéro à la nouvelle vitesse).

export const COMBAT_GAUGE_THRESHOLD = 100;
const TIE_EPSILON = 1e-9;

export type CombatantKind = "player" | "enemy";

export interface Combatant {
  id: string;
  name: string;
  kind: CombatantKind;
  playerId?: string;
  color?: string;
  /** Vitesse de base. */
  speed: number;
  /** Buff actif (peut être négatif). */
  buff: number;
  /** Buff qui remplacera `buff` au début du prochain tour du combattant. */
  pendingBuff: number | null;
  gauge: number;
}

export interface CombatHistoryEntry {
  combatantId: string;
  name: string;
  turn: number;
}

export interface CombatState {
  active: boolean;
  combatants: Combatant[];
  turnCount: number;
  currentId: string | null;
  history: CombatHistoryEntry[];
}

export function clampSpeed(raw: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, n);
}

export function cleanBuff(raw: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n : 0;
}

export function effectiveSpeed(c: Pick<Combatant, "speed" | "buff">): number {
  return Math.max(0, c.speed + c.buff);
}

function combatRandomId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

export function createPlayerCombatant(p: { id: string; name: string; color: string; speed?: number }): Combatant {
  return {
    id: p.id,
    name: p.name,
    kind: "player",
    playerId: p.id,
    color: p.color,
    speed: clampSpeed(p.speed ?? 0),
    buff: 0,
    pendingBuff: null,
    gauge: 0,
  };
}

export function createCombatState(
  players: { id: string; name: string; color: string; speed?: number }[],
): CombatState {
  return {
    active: true,
    turnCount: 0,
    currentId: null,
    history: [],
    combatants: players.map(createPlayerCombatant),
  };
}

export function createEnemyCombatant(name: string, speed: number): Combatant {
  const cleanName = (name || "Ennemi").trim().slice(0, 30) || "Ennemi";
  return {
    id: combatRandomId(),
    name: cleanName,
    kind: "enemy",
    speed: clampSpeed(speed),
    buff: 0,
    pendingBuff: null,
    gauge: 0,
  };
}

/** Enregistre un buff : immédiat si c'est le tour du combattant (sa jauge vient de repartir), sinon en attente. */
export function setCombatantBuff(combat: CombatState, id: string, raw: number) {
  const c = combat.combatants.find((x) => x.id === id);
  if (!c) return;
  const buff = cleanBuff(raw);
  if (combat.currentId === id) {
    c.buff = buff;
    c.pendingBuff = null;
  } else {
    c.pendingBuff = buff === c.buff ? null : buff;
  }
}

/**
 * Avance le temps (en continu) jusqu'à ce que le premier combattant remplisse sa
 * jauge, fait progresser toutes les autres d'autant, remet la sienne à zéro et lui
 * applique son buff en attente. Égalité : vitesse la plus haute, puis ordre d'ajout.
 * Mute `combatants` et renvoie l'id du combattant dont c'est le tour, ou null si
 * personne n'a de vitesse > 0.
 */
export function simulateOneStep(combatants: Combatant[]): string | null {
  const active = combatants.filter((c) => effectiveSpeed(c) > 0);
  if (active.length === 0) return null;

  let winner: Combatant | null = null;
  let winnerTime = Infinity;
  let winnerSpeed = 0;
  for (const c of active) {
    const speed = effectiveSpeed(c);
    const time = Math.max(0, (COMBAT_GAUGE_THRESHOLD - c.gauge) / speed);
    const earlier = time < winnerTime * (1 - TIE_EPSILON) - TIE_EPSILON;
    const tied = !earlier && time <= winnerTime * (1 + TIE_EPSILON) + TIE_EPSILON;
    if (!winner || earlier || (tied && speed > winnerSpeed)) {
      winner = c;
      winnerTime = time;
      winnerSpeed = speed;
    }
  }
  if (!winner) return null;

  for (const c of active) {
    c.gauge = Math.min(c.gauge + winnerTime * effectiveSpeed(c), COMBAT_GAUGE_THRESHOLD);
  }
  winner.gauge = 0;
  if (winner.pendingBuff !== null) {
    winner.buff = winner.pendingBuff;
    winner.pendingBuff = null;
  }
  return winner.id;
}

/** Prévisualise les `steps` prochains tours sans modifier l'état réel. */
export function previewTurnOrder(combatants: Combatant[], steps: number): string[] {
  const copy = combatants.map((c) => ({ ...c }));
  const order: string[] = [];
  for (let i = 0; i < steps; i++) {
    const winnerId = simulateOneStep(copy);
    if (!winnerId) break;
    order.push(winnerId);
  }
  return order;
}
