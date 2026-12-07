import type { Stage } from '../data/types';

/** Size of the generated placeholder sprite, by stage. */
const SIZE: Record<Stage, number> = { 'Baby I': 8, 'Baby II': 10, Child: 12, Adult: 14, Perfect: 16, Ultimate: 16 };

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Procedural, symmetric "dot" placeholder sprite.
 * Official sprites are © Bandai — they are not shipped in this repo (see ADR 0002).
 */
export function pixels(name: string, stage: Stage): boolean[][] {
  const n = SIZE[stage];
  let seed = hash(name);
  const rnd = () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) >>> 0) % 1000) / 1000;
  const half = Math.ceil(n / 2);
  const grid: boolean[][] = [];
  for (let y = 0; y < n; y++) {
    const row: boolean[] = [];
    for (let x = 0; x < half; x++) {
      // denser in the middle, gives a "body" silhouette
      const dist = Math.abs(x - half) / half + Math.abs(y - n / 2) / n;
      row.push(rnd() > dist * 0.9);
    }
    grid.push([...row, ...row.slice(0, n - half).reverse()]);
  }
  // eyes
  const ey = Math.floor(n / 3);
  const ex = Math.max(1, Math.floor(n / 4));
  if (grid[ey]) {
    grid[ey][ex] = false;
    grid[ey][n - 1 - ex] = false;
  }
  return grid;
}

interface Props {
  name: string;
  stage: Stage;
  scale?: number;
  colour?: string;
  className?: string;
}

export function Sprite({ name, stage, scale = 4, colour = '#0f380f', className }: Props) {
  const grid = pixels(name, stage);
  const n = 16; // fixed canvas, sprite centred & bottom-aligned like on the LCD
  const off = n - grid.length;
  return (
    <svg
      className={className}
      width={n * scale}
      height={n * scale}
      viewBox={`0 0 ${n} ${n}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={name}
    >
      {grid.flatMap((row, y) =>
        row.map((on, x) => (on ? <rect key={`${x}-${y}`} x={x + off / 2} y={y + off} width={1} height={1} fill={colour} /> : null)),
      )}
    </svg>
  );
}
