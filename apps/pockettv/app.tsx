// apps/pockettv/app.tsx — one bundle, two screens. The Symbian host runs this
// bundle once for the phone and once for the TV-out screen; `isTv` picks the
// view. Hosts without a TV-out screen show the phone remote.

import { isTv } from "./link.ts";
import { Phone } from "./Phone.tsx";
import { Tv } from "./Tv.tsx";

export default function PocketTv() {
  return isTv ? <Tv /> : <Phone />;
}
