// apps/pockettv/Phone.tsx — the remote shown on the phone (360x640 logical).
//
// Every press updates the remote state and sends the new snapshot to the TV;
// a once-per-second repeat brings a TV that was plugged in later up to date.

import { Image, Text, View } from "@pocketjs/framework/components";
import { onFrame } from "@pocketjs/framework/lifecycle";
import { createSignal } from "solid-js";
import { ART } from "./art-layout.ts";
import { send } from "./link.ts";
import { back, encode, home, move, nowPlaying, ok, playPause, START, type Dir, type Remote } from "./model.ts";
import { box, placed } from "./view.ts";

const HEARTBEAT_FRAMES = 30;

function Hit(props: { x: number; y: number; w: number; h: number; onPress: () => void }) {
  return (
    <View
      focusable
      onPress={props.onPress}
      class="rounded-lg active:bg-[#3b82f655]"
      style={box(props.x, props.y, props.w, props.h)}
    />
  );
}

export function Phone() {
  const [remote, setRemote] = createSignal(START);
  let frames = 0;

  const apply = (next: Remote) => {
    if (next === remote()) return;
    setRemote(next);
    send(encode(next));
  };
  const go = (dir: Dir) => () => apply(move(remote(), dir));

  onFrame(() => {
    if (++frames % HEARTBEAT_FRAMES === 0) send(encode(remote()));
  });

  return (
    <View class="bg-[#121317]" style={box(0, 0, 360, 640)}>
      <View class="bg-[#282a30]" style={box(0, 0, 360, 52)}>
        <Image src={ART.phLogo.src} style={placed(ART.phLogo, 10, 10)} />
        <Text class="text-xl font-bold text-white" style={box(50, 15, 200, 24)}>PocketTV</Text>
      </View>

      <View class="rounded-xl bg-black items-center justify-center" style={box(14, 71, 331, 67)}>
        <Text class="text-xl font-bold text-white">{nowPlaying(remote())}</Text>
      </View>

      <Image src={ART.phDpad.src} style={placed(ART.phDpad, 73, 190)} />
      <Hit x={121} y={190} w={120} h={53} onPress={go("up")} />
      <Hit x={121} y={352} w={120} h={53} onPress={go("down")} />
      <Hit x={73} y={238} w={53} h={120} onPress={go("left")} />
      <Hit x={235} y={238} w={53} h={120} onPress={go("right")} />
      <View
        focusable
        onPress={() => apply(ok(remote()))}
        class="w-[102] h-[102] rounded-full active:bg-[#3b82f655]"
        style={box(130, 246, 102, 102)}
      />

      <View focusable onPress={() => apply(back(remote()))} class="w-[50] h-[50] rounded-full active:opacity-70" style={box(44, 504, 50, 50)}>
        <Image src={ART.phBack.src} style={placed(ART.phBack, 0, 0)} />
      </View>
      <View focusable onPress={() => apply(home(remote()))} class="w-[97] h-[97] rounded-full active:opacity-70" style={box(132, 481, 97, 97)}>
        <Image src={ART.phHome.src} style={placed(ART.phHome, 0, 0)} />
      </View>
      <View focusable onPress={() => apply(playPause(remote()))} class="w-[50] h-[50] rounded-full active:opacity-70" style={box(266, 504, 50, 50)}>
        <Image src={ART.phPlay.src} style={placed(ART.phPlay, 0, 0)} />
      </View>
    </View>
  );
}
