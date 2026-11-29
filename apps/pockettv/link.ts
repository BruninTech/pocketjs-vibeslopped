// apps/pockettv/link.ts — the phone <-> TV channel the Symbian host provides.
//
// programs/nokia-e7/runtime/main.cpp runs one guest per screen and defines
// three globals in each: `__pocketScreen` (0 = phone, 1 = TV-out),
// `__pocketSend(text)`, which replaces the other screen's unread message,
// and `__pocketRecv()`, which returns this screen's unread message once.
// Other hosts define none of them, and the app then shows the phone remote.

interface LinkHost {
  __pocketScreen?: number;
  __pocketSend?: (text: string) => void;
  __pocketRecv?: () => string | undefined;
}

const host = globalThis as unknown as LinkHost;

export const isTv: boolean = host.__pocketScreen === 1;

export function send(text: string): void {
  if (host.__pocketSend) host.__pocketSend(text);
}

export function receive(): string | undefined {
  return host.__pocketRecv ? host.__pocketRecv() : undefined;
}
