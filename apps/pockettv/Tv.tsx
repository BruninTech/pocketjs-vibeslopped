// apps/pockettv/Tv.tsx — the launcher the TV-out screen shows (640x360 logical units; the host may run it at 2x).
//
// The phone remote owns the state. This view polls the channel once per frame
// and draws the highlighted item with a blue frame and a scale pop.

import { Image, Text, View, type NodeMirror } from "@pocketjs/framework/components";
import { animate } from "@pocketjs/framework/animation";
import { after } from "@pocketjs/framework/clock";
import { onFrame } from "@pocketjs/framework/lifecycle";
import { createEffect, createMemo, createSignal, For, on } from "solid-js";
import { ART, type Art } from "./art-layout.ts";
import { receive, tvScale as S } from "./link.ts";
import { decode, ITEMS, POWER, SETTINGS, START, TILES } from "./model.ts";
import { box, placed } from "./view.ts";

const TILE_X = [26, 146, 265, 384, 504];
const TILE_ART = [ART.tilePocketjs, ART.tileAppstore, ART.tileVideo, ART.tileMirror, ART.tileAi];
const TILE_Y = 235;
const TILE_MARGIN = 3;
const ROUND_MARGIN = 2;
const POP = 1.08;
const FRAME_OPACITY = 0.75;

export function Tv() {
  const [remote, setRemote] = createSignal(START);
  const sel = createMemo(() => remote().sel);
  const pulse = createMemo(() => remote().pulse);
  const pop: (NodeMirror | undefined)[] = [];
  const frame: (NodeMirror | undefined)[] = [];

  onFrame(() => {
    const text = receive();
    if (text === undefined) return;
    const next = decode(text);
    if (next) setRemote(next);
  });

  const highlight = (i: number, on: boolean) => {
    const f = frame[i];
    const p = pop[i];
    if (f) animate(f, "opacity", on ? FRAME_OPACITY : 0, { dur: 140, easing: "out" });
    if (p) animate(p, "scale", on ? POP : 1, { dur: 150, easing: "out" });
  };

  createEffect(on(sel, (cur, prev) => {
    if (prev !== undefined && prev !== cur) highlight(prev, false);
    highlight(cur, true);
  }));

  // OK press: dip, then spring back to the highlighted size.
  createEffect(on(pulse, (_cur, prev) => {
    if (prev === undefined) return;
    const p = pop[sel()];
    if (!p) return;
    animate(p, "scale", 0.94, { dur: 70, easing: "out" });
    after(0.1, () => animate(p, "scale", POP, { easing: "spring-bouncy" }));
  }));

  // Every coordinate below is in 640x360 units; S turns it into viewport pixels.
  // Each highlightable item is a container that is MARGIN larger than the
  // picture on every side. The frame fills the container and the picture sits
  // inside it, so the frame is centred on the picture and all insets are >= 0.
  const label = (i: number) =>
    S === 2
      ? sel() === i ? "text-2xl text-center text-white" : "text-2xl text-center text-slate-400"
      : sel() === i ? "text-xs text-center text-white" : "text-xs text-center text-slate-400";

  const round = (i: number, x: number, y: number, art: Art) => (
    <View ref={(el: NodeMirror) => (pop[i] = el)} style={box((x - ROUND_MARGIN) * S, (y - ROUND_MARGIN) * S, 32 * S, 32 * S)}>
      <View
        ref={(el: NodeMirror) => (frame[i] = el)}
        class={S === 2 ? "w-[64] h-[64] rounded-full bg-[#3b82f6]" : "w-[32] h-[32] rounded-full bg-[#3b82f6]"}
        style={box(0, 0, 32 * S, 32 * S, { opacity: 0 })}
      />
      <Image src={art.src} style={placed(art, ROUND_MARGIN, ROUND_MARGIN, S)} />
    </View>
  );

  return (
    <View class="bg-[#121317]" style={box(0, 0, 640 * S, 360 * S)}>
      <Image src={ART.tvUser.src} style={placed(ART.tvUser, 4, 4, S)} />
      <Image src={ART.tvWeather.src} style={placed(ART.tvWeather, 420, 9, S)} />

      {round(SETTINGS, 575, 7, ART.tvSettings)}
      {round(POWER, 606, 7, ART.tvPower)}

      <For each={TILE_X}>
        {(x, i) => (
          <>
            <View
              ref={(el: NodeMirror) => (pop[i()] = el)}
              style={box((x - TILE_MARGIN) * S, (TILE_Y - TILE_MARGIN) * S, (110 + 2 * TILE_MARGIN) * S, (58 + 2 * TILE_MARGIN) * S)}
            >
              <View
                ref={(el: NodeMirror) => (frame[i()] = el)}
                class={S === 2 ? "rounded-3xl bg-[#3b82f6]" : "rounded-xl bg-[#3b82f6]"}
                style={box(0, 0, (110 + 2 * TILE_MARGIN) * S, (58 + 2 * TILE_MARGIN) * S, { opacity: 0 })}
              />
              <Image src={TILE_ART[i()].src} style={placed(TILE_ART[i()], TILE_MARGIN, TILE_MARGIN, S)} />
            </View>
            <Text class={label(i())} style={box((x - 5) * S, 297 * S, 120 * S, 16 * S)}>
              {ITEMS[i()].label}
            </Text>
          </>
        )}
      </For>
    </View>
  );
}

// TILES is the length of TILE_X; keep the two in step.
if (TILE_X.length !== TILES) throw new Error("TILE_X must list one x per tile");
