"""Build clean SqftGo app icons from the full SFG logo (no corner swooshes)."""

from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
ORIG = ROOT / "assets" / "images" / "appicon.original.png"
SRC_FALLBACK = ROOT / "assets" / "images" / "appicon.png"
OUT_DIR = ROOT / "assets" / "images"
SIZE = 1024
WHITE = (255, 255, 255, 255)


def is_near_white(r: int, g: int, b: int, thr: int = 246) -> bool:
    return r >= thr and g >= thr and b >= thr


def is_gold(r: int, g: int, b: int) -> bool:
    """Metallic gold lettering / accents."""
    if r < 90 or b > 95:
        return False
    if g < r * 0.36:
        return False
    if r - g > 145:
        return False
    return g >= b and r > g


def is_swoosh_pixel(r: int, g: int, b: int) -> bool:
    """Blue / orange decorative waves (never gold)."""
    if is_gold(r, g, b) or is_near_white(r, g, b):
        return False

    # Light cool tint
    if b >= g and g >= r and (b - r) >= 5 and r >= 180:
        return True
    # Blue family (deep → mid → sky)
    if b >= 55 and b > r + 8 and b >= g - 8 and r < 180:
        return True
    if b > g > r and b >= 50 and r < 90:
        return True

    # Orange / rust family (G/R lower than gold)
    if r >= 110 and r > b + 25 and g <= r * 0.48 and b < 110 and not is_gold(r, g, b):
        return True
    if r >= 140 and g < 110 and b < 80 and r > g + 35:
        return True
    # Peach / salmon corner tints (high R/G, elevated B — not gold)
    if (
        r >= 190
        and g >= 140
        and b >= 100
        and r >= g
        and r > b
        and (r - b) >= 8
        and b > 90
        and not is_gold(r, g, b)
    ):
        return True

    return False


def flood_clean(img: Image.Image) -> Image.Image:
    """Remove swoosh regions by flooding from image edges (keeps disconnected logo)."""
    img = img.convert("RGBA")
    w, h = img.size
    px = img.load()
    out = img.copy()
    opx = out.load()
    seen = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def idx(x: int, y: int) -> int:
        return y * w + x

    def seed(x: int, y: int) -> None:
        r, g, b, _a = px[x, y]
        if is_swoosh_pixel(r, g, b):
            i = idx(x, y)
            if seen[i]:
                return
            seen[i] = 1
            q.append((x, y))

    for x in range(w):
        seed(x, 0)
        seed(x, h - 1)
    for y in range(h):
        seed(0, y)
        seed(w - 1, y)

    # Also seed corner interiors in case thin white gaps block edge connectivity
    for y in range(0, 180):
        for x in range(0, 180):
            seed(x, y)
            seed(w - 1 - x, h - 1 - y)
    for y in range(h // 2, h):
        for x in range(w - 80, w):
            seed(x, y)
    for y in range(0, 80):
        for x in range(w // 2, w):
            seed(x, y)

    while q:
        x, y = q.popleft()
        opx[x, y] = WHITE
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if nx < 0 or ny < 0 or nx >= w or ny >= h:
                continue
            i = idx(nx, ny)
            if seen[i]:
                continue
            r, g, b, _a = px[nx, ny]
            if is_swoosh_pixel(r, g, b):
                seen[i] = 1
                q.append((nx, ny))

    return out


def content_bbox(img: Image.Image) -> tuple[int, int, int, int]:
    px = img.load()
    w, h = img.size
    min_x, min_y = w, h
    max_x, max_y = -1, -1
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 10 or is_near_white(r, g, b, 250):
                continue
            if r + g + b > 740:
                continue
            # Skip residual faint tint (almost gray-white)
            if max(r, g, b) - min(r, g, b) < 12 and min(r, g, b) > 220:
                continue
            min_x = min(min_x, x)
            min_y = min(min_y, y)
            max_x = max(max_x, x)
            max_y = max(max_y, y)
    if max_x < 0:
        raise RuntimeError("No logo content found")
    return min_x, min_y, max_x + 1, max_y + 1


def place_centered(
    mark: Image.Image,
    canvas_size: int,
    fill_ratio: float,
    background: tuple[int, int, int, int],
) -> Image.Image:
    canvas = Image.new("RGBA", (canvas_size, canvas_size), background)
    mw, mh = mark.size
    target = int(canvas_size * fill_ratio)
    scale = target / max(mw, mh)
    nw, nh = max(1, int(mw * scale)), max(1, int(mh * scale))
    resized = mark.resize((nw, nh), Image.Resampling.LANCZOS)
    x = (canvas_size - nw) // 2
    y = (canvas_size - nh) // 2
    canvas.alpha_composite(resized, (x, y))
    return canvas


def to_transparent_mark(img: Image.Image) -> Image.Image:
    img = img.convert("RGBA")
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if is_near_white(r, g, b, 248) or r + g + b > 735:
                px[x, y] = (255, 255, 255, 0)
            else:
                px[x, y] = (r, g, b, 255)
    return img


def monochrome_silhouette(img: Image.Image) -> Image.Image:
    img = img.convert("RGBA")
    w, h = img.size
    out = Image.new("RGBA", (w, h), (0, 0, 0, 255))
    ipx = img.load()
    opx = out.load()
    gray = 180
    for y in range(h):
        for x in range(w):
            r, g, b, a = ipx[x, y]
            if a < 20 or is_near_white(r, g, b, 248):
                continue
            opx[x, y] = (gray, gray, gray, 255)
    return out.filter(ImageFilter.MinFilter(3))


def main() -> None:
    src_path = ORIG if ORIG.exists() else SRC_FALLBACK
    print(f"Source: {src_path}")
    cleaned = flood_clean(Image.open(src_path))
    preview_path = OUT_DIR / "_icon_clean_preview.png"
    cleaned.save(preview_path)
    print(f"Wrote {preview_path}")

    box = content_bbox(cleaned)
    print(f"Content bbox: {box} size={box[2] - box[0]}x{box[3] - box[1]}")
    pad = 16
    x0 = max(0, box[0] - pad)
    y0 = max(0, box[1] - pad)
    x1 = min(cleaned.width, box[2] + pad)
    y1 = min(cleaned.height, box[3] + pad)
    mark = cleaned.crop((x0, y0, x1, y1))

    app_icon = place_centered(mark, SIZE, fill_ratio=0.74, background=WHITE)
    app_icon_path = OUT_DIR / "appicon.png"
    if not ORIG.exists():
        Image.open(SRC_FALLBACK).save(ORIG)
        print(f"Backed up original -> {ORIG}")
    app_icon.convert("RGB").save(app_icon_path, format="PNG")
    print(f"Wrote {app_icon_path}")

    transparent = to_transparent_mark(mark)
    fg = place_centered(transparent, SIZE, fill_ratio=0.56, background=(0, 0, 0, 0))
    fg_path = OUT_DIR / "android-icon-foreground.png"
    fg.save(fg_path)
    print(f"Wrote {fg_path}")

    bg_path = OUT_DIR / "android-icon-background.png"
    Image.new("RGB", (SIZE, SIZE), (255, 255, 255)).save(bg_path)
    print(f"Wrote {bg_path}")

    mono = place_centered(
        monochrome_silhouette(transparent),
        SIZE,
        fill_ratio=0.56,
        background=(0, 0, 0, 255),
    )
    mono_path = OUT_DIR / "android-icon-monochrome.png"
    mono.save(mono_path)
    print(f"Wrote {mono_path}")

    fav_path = OUT_DIR / "favicon.png"
    app_icon.resize((48, 48), Image.Resampling.LANCZOS).convert("RGBA").save(fav_path)
    print(f"Wrote {fav_path}")

    splash = place_centered(mark, 512, fill_ratio=0.80, background=WHITE)
    splash_path = OUT_DIR / "splash-icon.png"
    splash.convert("RGB").save(splash_path)
    print(f"Wrote {splash_path}")

    print("Done.")


if __name__ == "__main__":
    main()
