// apps/pockettv/Tv.tsx — the launcher the TV-out screen shows (640x360 logical).
//
// The phone remote owns the state. This view polls the channel once per frame
// and draws the highlighted item with a blue frame and a scale pop.

import { Image, Text, View, type NodeMirror } from "@pocketjs/framework/components";
import { animate } from "@pocketjs/framework/animation";
import { after } from "@pocketjs/framework/clock";
import { onFrame } from "@pocketjs/framework/lifecycle";
import { createEffect, createMemo, createSignal, For, on } from "solid-js";
import { ART } from "./art-layout.ts";
import { receive } from "./link.ts";
import { decode, ITEMS, POWER, SETTINGS, START, TILES } from "./model.ts";
import { box, placed } from "./view.ts";

const TILE_X = [26, 146, 265, 384, 504];
const TILE_ART = [ART.tilePocketjs, ART.tileAppstore, ART.tileVideo, ART.tileMirror, ART.tileAi];
const TILE_Y = 235;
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

  return (
    <View class="bg-[#121317]" style={box(0, 0, 640, 360)}>
      <Image src={ART.tvUser.src} style={placed(ART.tvUser, 4, 4)} />
      <Image src={ART.tvWeather.src} style={placed(ART.tvWeather, 420, 9)} />

      <View ref={(el: NodeMirror) => (pop[SETTINGS] = el)} style={box(575, 7, 28, 28)}>
        <View
          ref={(el: NodeMirror) => (frame[SETTINGS] = el)}
          class="w-[32] h-[32] rounded-full bg-[#3b82f6]"
          style={{ posType: 1, insetL: -2, insetT: -2, opacity: 0 }}
        />
        <Image src={ART.tvSettings.src} style={placed(ART.tvSettings, 0, 0)} />
      </View>
      <View ref={(el: NodeMirror) => (pop[POWER] = el)} style={box(606, 7, 28, 28)}>
        <View
          ref={(el: NodeMirror) => (frame[POWER] = el)}
          class="w-[32] h-[32] rounded-full bg-[#3b82f6]"
          style={{ posType: 1, insetL: -2, insetT: -2, opacity: 0 }}
        />
        <Image src={ART.tvPower.src} style={placed(ART.tvPower, 0, 0)} />
      </View>

      <For each={TILE_X}>
        {(x, i) => (
          <>
            <View ref={(el: NodeMirror) => (pop[i()] = el)} style={box(x, TILE_Y, 110, 58)}>
              <View
                ref={(el: NodeMirror) => (frame[i()] = el)}
                class="rounded-xl bg-[#3b82f6]"
                style={box(-4, -4, 118, 64, { opacity: 0 })}
              />
              <Image src={TILE_ART[i()].src} style={placed(TILE_ART[i()], 0, 0)} />
            </View>
            <Text
              class={sel() === i() ? "text-xs text-center text-white" : "text-xs text-center text-slate-400"}
              style={box(x - 5, 297, 120, 16)}
            >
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
