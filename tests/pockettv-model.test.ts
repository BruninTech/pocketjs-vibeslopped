import { expect, test } from "bun:test";
import {
  back, decode, encode, home, move, nowPlaying, ok, playPause, POWER, SETTINGS, START, TILES,
  type Remote,
} from "../apps/pockettv/model.ts";

// The PocketTV remote's state machine: the phone runs it and the TV draws the
// snapshot it receives, so navigation and the wire format must stay exact.

const at = (sel: number, tile = Math.min(sel, TILES - 1)): Remote => ({ ...START, sel, tile });

test("left and right walk the tiles and stop at both ends", () => {
  expect(move(at(0), "left").sel).toBe(0);
  expect(move(at(0), "right").sel).toBe(1);
  expect(move(at(3), "right").sel).toBe(4);
  expect(move(at(4), "right").sel).toBe(4);
});

test("up reaches Settings, Right reaches Power, and Down returns to the tile it left", () => {
  const up = move(at(3), "up");
  expect(up.sel).toBe(SETTINGS);
  expect(move(up, "right").sel).toBe(POWER);
  expect(move(move(up, "right"), "left").sel).toBe(SETTINGS);
  expect(move(move(up, "right"), "down").sel).toBe(3);
});

test("moves with no target leave the state untouched", () => {
  const settings = at(SETTINGS, 2);
  expect(move(settings, "up")).toBe(settings);
  expect(move(settings, "left")).toBe(settings);
  expect(move(at(1), "down")).toEqual(at(1));
});

test("OK opens the highlighted item and counts a pulse", () => {
  const opened = ok(at(2));
  expect(opened).toMatchObject({ open: 2, pulse: 1, paused: false });
  expect(nowPlaying(opened)).toBe("Videos");
  expect(ok(opened).pulse).toBe(2);
});

test("Back closes, Home resets, Play/Pause toggles only while something is open", () => {
  expect(playPause(at(1))).toEqual(at(1));
  const paused = playPause(ok(at(1)));
  expect(paused.paused).toBe(true);
  expect(nowPlaying(paused)).toBe("App Store (paused)");
  expect(back(paused)).toMatchObject({ open: -1, paused: false });
  expect(nowPlaying(START)).toBe("Nothing Playing...");
  expect(home({ ...paused, sel: 4, tile: 4 })).toMatchObject({ sel: 0, tile: 0, open: -1, paused: false });
});

test("snapshots round-trip and malformed ones are refused", () => {
  const state: Remote = { sel: 6, tile: 3, open: 2, paused: true, pulse: 41 };
  expect(decode(encode(state))).toEqual(state);
  for (const bad of ["", "1,2,3", "9,0,-1,0,0", "0,7,-1,0,0", "0,0,9,0,0", "a,0,-1,0,0", "0,0,-1,0,0,0", "0.5,0,-1,0,0"]) {
    expect(decode(bad)).toBeUndefined();
  }
});
