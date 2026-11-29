// apps/pockettv/model.ts — the remote's state and its navigation rules.
//
// The phone owns this state. It sends an encoded snapshot to the TV on every
// change and once per second, and the TV only draws what it receives.

export interface Item {
  label: string;
}

/** Items 0-4 are the launcher tiles, 5 is Settings, 6 is Power. */
export const ITEMS: readonly Item[] = [
  { label: "PocketJS" },
  { label: "App Store" },
  { label: "Videos" },
  { label: "Screen mirroring" },
  { label: "AI Assistant" },
  { label: "Settings" },
  { label: "Power" },
];
export const TILES = 5;
export const SETTINGS = 5;
export const POWER = 6;

export type Dir = "up" | "down" | "left" | "right";

export interface Remote {
  /** Highlighted item. */
  sel: number;
  /** Last highlighted tile, where Down returns from the header buttons. */
  tile: number;
  /** Item opened with OK, or -1. */
  open: number;
  paused: boolean;
  /** Counts OK presses, so the TV can pulse the item on each one. */
  pulse: number;
}

export const START: Remote = { sel: 0, tile: 0, open: -1, paused: false, pulse: 0 };

export function move(r: Remote, dir: Dir): Remote {
  const { sel } = r;
  if (dir === "left") {
    if (sel > 0 && sel < TILES) return { ...r, sel: sel - 1, tile: sel - 1 };
    if (sel === POWER) return { ...r, sel: SETTINGS };
  } else if (dir === "right") {
    if (sel < TILES - 1) return { ...r, sel: sel + 1, tile: sel + 1 };
    if (sel === SETTINGS) return { ...r, sel: POWER };
  } else if (dir === "up") {
    if (sel < TILES) return { ...r, sel: SETTINGS, tile: sel };
  } else if (sel >= SETTINGS) {
    return { ...r, sel: r.tile };
  }
  return r;
}

export function ok(r: Remote): Remote {
  return { ...r, open: r.sel, paused: false, pulse: r.pulse + 1 };
}

export function back(r: Remote): Remote {
  return r.open < 0 ? r : { ...r, open: -1, paused: false };
}

export function home(r: Remote): Remote {
  return { ...r, sel: 0, tile: 0, open: -1, paused: false };
}

export function playPause(r: Remote): Remote {
  return r.open < 0 ? r : { ...r, paused: !r.paused };
}

/** The line in the phone's "now playing" box. */
export function nowPlaying(r: Remote): string {
  if (r.open < 0) return "Nothing Playing...";
  return r.paused ? `${ITEMS[r.open].label} (paused)` : ITEMS[r.open].label;
}

export function encode(r: Remote): string {
  return `${r.sel},${r.tile},${r.open},${r.paused ? 1 : 0},${r.pulse}`;
}

export function decode(text: string): Remote | undefined {
  const f = text.split(",");
  if (f.length !== 5) return undefined;
  const n = f.map(Number);
  if (n.some((v) => !Number.isInteger(v))) return undefined;
  if (n[0] < 0 || n[0] >= ITEMS.length || n[1] < 0 || n[1] >= TILES || n[2] >= ITEMS.length) return undefined;
  return { sel: n[0], tile: n[1], open: n[2], paused: n[3] === 1, pulse: n[4] };
}
