export function parsePositiveInt(raw: string): number | null {
  const n = parseInt(raw);
  return Number.isNaN(n) || n < 1 ? null : n;
}

export function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

export function range(count: number): number[] {
  return Array.from({ length: count }, (_, i) => i + 1);
}
