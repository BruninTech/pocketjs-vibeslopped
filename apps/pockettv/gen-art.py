#!/usr/bin/env python3
"""Rebuilds apps/pockettv/art/*.png and art-layout.ts from the Figma exports.

usage: python3 gen-art.py <tv-export-dir> <phone-export-dir>

The Figma frames are 1920x1080 (TV) and 1080x1920 (phone); the app lays out in
logical pixels at one third of that (640x360 and 360x640). Each picture is
resampled to TWICE its logical size: the TV surface is 1280x720, so a 2x
texture maps one texel to one pixel there, and the phone samples it down
linearly (images.json sets linear: true).

The pak format takes only power-of-two textures up to 512, so each picture
sits on a transparent power-of-two canvas. art-layout.ts records the canvas
size and the picture's offset inside it, in logical pixels, so the app can
place the picture's own top-left corner.

The Figma exports are the source of record and stay outside Git.
"""
import sys
from pathlib import Path

from PIL import Image

ART = Path(__file__).resolve().parent / "art"
LAYOUT = Path(__file__).resolve().parent / "art-layout.ts"

# key -> (export, file, crop, logical w, logical h, canvas texels w, h, anchor)
#   crop: "alpha" trims to the visible pixels, a 4-tuple is a pixel box, None keeps the file.
#   anchor: where the picture sits on the canvas: tl, tr or c.
PICTURES = {
    # TV
    "tvUser": ("tv", "User.png", None, 199, 33, 512, 128, "tl"),
    "tvWeather": ("tv", "Weather, Date, Time.png", None, 149, 23, 512, 64, "tr"),
    "tvSettings": ("tv", "Settings.png", None, 28, 28, 64, 64, "c"),
    "tvPower": ("tv", "Power.png", None, 28, 28, 64, 64, "c"),
    # App tiles (the phone export holds the versions without a label)
    "tilePocketjs": ("phone", "PocketJS.png", None, 110, 58, 256, 128, "tl"),
    "tileAppstore": ("phone", "AppStore.png", None, 110, 58, 256, 128, "tl"),
    "tileVideo": ("phone", "Video.png", None, 110, 58, 256, 128, "tl"),
    "tileMirror": ("phone", "Screen Mirror.png", None, 110, 58, 256, 128, "tl"),
    "tileAi": ("phone", "AI Assistant.png", None, 110, 58, 256, 128, "tl"),
    # Phone. The header's logo is cut from Top.png (the bar and title are drawn).
    "phLogo": ("phone", "Top.png", (31, 28, 132, 129), 32, 32, 64, 64, "tl"),
    "phDpad": ("phone", "D-Pad.png", "alpha", 215, 215, 512, 512, "c"),
    "phBack": ("phone", "Back.png", None, 50, 50, 128, 128, "c"),
    "phHome": ("phone", "Home.png", None, 97, 97, 256, 256, "c"),
    "phPlay": ("phone", "Play Pause.png", None, 50, 50, 128, 128, "c"),
}


def kebab(key: str) -> str:
    return "".join("-" + c.lower() if c.isupper() else c for c in key)


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    roots = {"tv": Path(sys.argv[1]), "phone": Path(sys.argv[2])}
    ART.mkdir(exist_ok=True)
    for old in ART.glob("*.png"):
        old.unlink()
    lines = [
        "// apps/pockettv/art-layout.ts — written by gen-art.py; do not edit.",
        "//",
        "// Each picture sits on a power-of-two canvas. `w`/`h` are the canvas size in",
        "// logical pixels, `dx`/`dy` the picture's own top-left inside it.",
        "",
        "export interface Art { src: string; w: number; h: number; dx: number; dy: number }",
        "",
        "export const ART = {",
    ]
    for key, (root, file, crop, lw, lh, cw, ch, anchor) in PICTURES.items():
        image = Image.open(roots[root] / file).convert("RGBA")
        if crop == "alpha":
            image = image.crop(image.getchannel("A").getbbox())
        elif crop is not None:
            image = image.crop(crop)
        image = image.resize((lw * 2, lh * 2), Image.LANCZOS)
        ox = {"tl": 0, "tr": cw - image.width, "c": (cw - image.width) // 2}[anchor]
        oy = {"tl": 0, "tr": 0, "c": (ch - image.height) // 2}[anchor]
        ox -= ox % 2  # keep the offset a whole logical pixel
        oy -= oy % 2
        canvas = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
        canvas.alpha_composite(image, (ox, oy))
        name = f"art/{kebab(key)}.png"
        canvas.save(ART / f"{kebab(key)}.png", optimize=True)
        lines.append(f'  {key}: {{ src: "{name}", w: {cw // 2}, h: {ch // 2}, dx: {ox // 2}, dy: {oy // 2} }},')
        print(f"{name} {cw}x{ch} (picture {image.width}x{image.height} at {ox},{oy})")
    lines += ["} as const satisfies Record<string, Art>;", ""]
    LAYOUT.write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    main()
