// apps/pockettv/art-layout.ts — written by gen-art.py; do not edit.
//
// Each picture sits on a power-of-two canvas. `w`/`h` are the canvas size in
// logical pixels, `dx`/`dy` the picture's own top-left inside it.

export interface Art { src: string; w: number; h: number; dx: number; dy: number }

export const ART = {
  tvUser: { src: "art/tv-user.png", w: 256, h: 64, dx: 0, dy: 0 },
  tvWeather: { src: "art/tv-weather.png", w: 256, h: 32, dx: 107, dy: 0 },
  tvSettings: { src: "art/tv-settings.png", w: 32, h: 32, dx: 2, dy: 2 },
  tvPower: { src: "art/tv-power.png", w: 32, h: 32, dx: 2, dy: 2 },
  tilePocketjs: { src: "art/tile-pocketjs.png", w: 128, h: 64, dx: 0, dy: 0 },
  tileAppstore: { src: "art/tile-appstore.png", w: 128, h: 64, dx: 0, dy: 0 },
  tileVideo: { src: "art/tile-video.png", w: 128, h: 64, dx: 0, dy: 0 },
  tileMirror: { src: "art/tile-mirror.png", w: 128, h: 64, dx: 0, dy: 0 },
  tileAi: { src: "art/tile-ai.png", w: 128, h: 64, dx: 0, dy: 0 },
  phLogo: { src: "art/ph-logo.png", w: 32, h: 32, dx: 0, dy: 0 },
  phDpad: { src: "art/ph-dpad.png", w: 256, h: 256, dx: 20, dy: 20 },
  phBack: { src: "art/ph-back.png", w: 64, h: 64, dx: 7, dy: 7 },
  phHome: { src: "art/ph-home.png", w: 128, h: 128, dx: 15, dy: 15 },
  phPlay: { src: "art/ph-play.png", w: 64, h: 64, dx: 7, dy: 7 },
} as const satisfies Record<string, Art>;
