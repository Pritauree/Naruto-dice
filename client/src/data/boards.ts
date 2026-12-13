import { bleachTiers } from "@/data/bleachTiers";

export interface BoardDef {
  id: string;
  label: string;
  sides: number;
  events: Record<number, string>;
  theme?: string;
}

const narutoEvents: Record<number, string> = {
  1: "Combat",
  2: "Histoire",
  3: "Combat dangereux",
  4: "Shop",
  5: "Amélioration",
  6: "Rencontre",
  7: "Quête secondaire",
  8: "Combat unique",
  9: "Combat flashback",
};

const rangSEvents: Record<number, string> = {
  ...narutoEvents,
  10: "What if ?",
  11: "Boss monde",
};

export const boards: BoardDef[] = [
  { id: "naruto", label: "Ninja Training", sides: 9, events: narutoEvents },
  { id: "rang-s", label: "Rang S", sides: 11, events: rangSEvents },
  ...bleachTiers.map((t) => ({
    id: `bleach-${t.id}`,
    label: `Bleach — ${t.label}`,
    sides: t.diceSides,
    events: t.events,
    theme: "theme-bleach",
  })),
];

export const defaultBoardId = boards[0].id;

export function getBoard(id: string): BoardDef {
  return boards.find((b) => b.id === id) ?? boards[0];
}
