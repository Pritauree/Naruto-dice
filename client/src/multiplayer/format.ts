import type { RollEntry, RoomState } from "@/multiplayer/useRoom";

export function diceNotation(sides: number, count = 1): string {
  return count > 1 ? `${count}d${sides}` : `d${sides}`;
}

export function describeRoll(roll: RollEntry): string {
  if (roll.isMove) return `fait ${roll.value} et avance case ${roll.to ?? roll.value}`;
  if (roll.values) return `a lancé ${diceNotation(roll.sides, roll.values.length)} : total ${roll.value}`;
  return `a fait ${roll.value} (d${roll.sides})`;
}

export function describeRolling(rolling: NonNullable<RoomState["rolling"]>): string {
  return rolling.count > 1 ? `lance ${diceNotation(rolling.sides, rolling.count)}…` : `lance un d${rolling.sides}…`;
}
