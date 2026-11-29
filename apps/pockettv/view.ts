// apps/pockettv/view.ts — style helpers shared by the TV and phone views.

import type { Art } from "./art-layout.ts";

/** Style object for an absolutely placed box, in logical pixels. */
export function box(x: number, y: number, w: number, h: number, extra: Record<string, number> = {}) {
  return { posType: 1, insetL: x, insetT: y, width: w, height: h, ...extra };
}

/** Places a picture so its own top-left corner lands on (x, y); the transparent
 *  padding that makes the texture a power of two hangs outside that corner. */
export function placed(art: Art, x: number, y: number, s = 1) {
  return box((x - art.dx) * s, (y - art.dy) * s, art.w * s, art.h * s);
}
