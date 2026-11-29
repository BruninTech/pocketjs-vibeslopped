# PocketTV

A phone remote and a TV launcher in one bundle, for the Nokia N8/E7 with an
HDMI cable. The Symbian host runs the bundle once per screen: the phone shows
the remote and the TV-out screen shows the launcher. The phone owns the state
and sends a snapshot to the TV through `__pocketSend` on every press and once
per second (see `docs/SYMBIAN_E7.md`, "HDMI / TV-out").

- `Phone.tsx` is the remote (360x640): a d-pad, OK, Back, Home and Play/Pause.
- `Tv.tsx` is the launcher (640x360): five app tiles plus Settings and Power.
  The highlighted item gets a blue frame and a 1.08x pop; OK dips the item and
  springs it back. The weather pill is a static picture.
- `model.ts` holds the navigation rules and the snapshot format.
- `link.ts` wraps the host globals. Hosts without them show the phone remote.
- `gen-art.py` rebuilds `art/` and `art-layout.ts` from the Figma exports. The
  pak takes power-of-two textures up to 512 on a side, so each picture sits on a
  padded canvas and `art-layout.ts` records its offset.

## Build

```sh
bun tools/pocket.ts compile --config apps/pockettv/pocket.host.config.ts \
  --project-root . --target symbian-e7-dev --output dist/symbian/pockettv.pkb
bun tools/symbian.ts build app --bundle dist/symbian/pockettv.pkb -- \
  --sis-version 1.0.0 --orientation portrait
```

`--orientation portrait` holds the phone upright. A bundle compiled elsewhere
carries no viewport range, and without the flag the app would rotate. The TV
screen is not affected, because the host gives it its own viewport: 1280x720, which this app's `max: [1280, 720]` admits, with a 640x360 fallback. `Tv.tsx` lays out in 640x360 units and multiplies by `__pocketTvScale`.
The package id derives from the app id, so PocketTV installs next to Hero.
