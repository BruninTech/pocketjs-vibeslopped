import { defineHostConfig } from "@pocketjs/framework/host-config";

// One bundle serves both screens. The viewport range admits the phone's
// 360x640 portrait and the TV's 640x360 landscape; the host holds the phone
// in portrait through `--orientation portrait` (see README.md).
export default defineHostConfig({
  host: "symbian-e7-dev",
  app: {
    id: "dev.pocket-nexus.pockettv",
    title: "PocketTV",
    version: "0.1.0",
    entry: "main.tsx",
    output: "pockettv-main",
    framework: "solid",
    viewport: { dynamic: { default: [360, 640], min: [360, 360], max: [1280, 720] } },
    features: ["text.glyphs.baked", "input.touch", "display.viewport.live"],
  },
});
