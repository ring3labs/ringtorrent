"""Generate crisp anti-aliased Dark & Light Triple Ring icons for RingTorrent."""
from __future__ import annotations

import math
from pathlib import Path
from PIL import Image, ImageDraw


def _lerp_rgb(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
        255,
    )


def _diagonal_gradient(size: int, c1: tuple[int, int, int], c2: tuple[int, int, int]) -> Image.Image:
    grad = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    px = grad.load()
    denom = float(max(1, 2 * (size - 1)))
    # Build smoothly with a 1D LUT then fill rows
    # Fast enough at 512px/1024px via resized 128x128 gradient
    small = 128
    g_small = Image.new("RGBA", (small, small))
    spx = g_small.load()
    sd = float(2 * (small - 1))
    for y in range(small):
        for x in range(small):
            spx[x, y] = _lerp_rgb(c1, c2, (x + y) / sd)
    return g_small.resize((size, size), Image.Resampling.BILINEAR)


def _draw_thick_arc(
    mask_draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    radius: float,
    stroke: float,
    start_deg: float,
    end_deg: float,
    steps: int = 360,
) -> None:
    half = stroke / 2.0
    for i in range(steps + 1):
        ang = math.radians(start_deg + (end_deg - start_deg) * (i / steps))
        px = cx + math.cos(ang) * radius
        py = cy + math.sin(ang) * radius
        mask_draw.ellipse([px - half, py - half, px + half, py + half], fill=255)


def render_triple_ring(final_size: int = 512, light: bool = False) -> Image.Image:
    # 2x supersampling for silky anti-aliased curves
    s = final_size * 2
    scale = s / 128.0
    base = Image.new("RGBA", (s, s), (0, 0, 0, 0))

    # Background rounded squircle
    pad = int(4 * scale)
    rad = int(30 * scale)
    bg_mask = Image.new("L", (s, s), 0)
    ImageDraw.Draw(bg_mask).rounded_rectangle([pad, pad, s - pad, s - pad], radius=rad, fill=255)
    bg_grad = _diagonal_gradient(
        s,
        (255, 255, 255) if light else (17, 24, 39),
        (237, 245, 249) if light else (9, 13, 20),
    )
    base.paste(bg_grad, (0, 0), bg_mask)

    # Subtle hairline border composited cleanly
    border = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    border_color = (14, 116, 144, 48) if light else (60, 246, 196, 48)
    ImageDraw.Draw(border).rounded_rectangle(
        [pad, pad, s - pad, s - pad],
        radius=rad,
        outline=border_color,
        width=max(2, int(2 * scale)),
    )
    base = Image.alpha_composite(base, border)

    cx = 64.0 * scale
    cy = 64.0 * scale

    # Outer arc: SVG M64 20 A44 44 0 1 1 26 86 (-90° clockwise to +150° = 240° sweep)
    m_outer = Image.new("L", (s, s), 0)
    _draw_thick_arc(ImageDraw.Draw(m_outer), cx, cy, 44.0 * scale, 9.5 * scale, -90.0, 150.0, 420)
    g_outer = _diagonal_gradient(
        s,
        (5, 150, 105) if light else (60, 246, 196),
        (2, 132, 199) if light else (24, 168, 247),
    )
    base.paste(g_outer, (0, 0), m_outer)

    # Middle arc: SVG M94 64 A30 30 0 1 1 44 41 (0° clockwise to +229° = 229° sweep)
    m_mid = Image.new("L", (s, s), 0)
    _draw_thick_arc(ImageDraw.Draw(m_mid), cx, cy, 30.0 * scale, 8.5 * scale, 0.0, 229.0, 360)
    g_mid = _diagonal_gradient(
        s,
        (8, 145, 178) if light else (34, 211, 238),
        (37, 99, 235) if light else (59, 130, 246),
    )
    base.paste(g_mid, (0, 0), m_mid)

    # Inner arc: SVG M64 47 A17 17 0 0 1 79 73 (-90° clockwise to +32° = 122° sweep)
    m_inner = Image.new("L", (s, s), 0)
    _draw_thick_arc(ImageDraw.Draw(m_inner), cx, cy, 17.0 * scale, 7.5 * scale, -90.0, 32.0, 240)
    inner_col = (16, 185, 129, 255) if light else (126, 252, 216, 255)
    base.paste(Image.new("RGBA", (s, s), inner_col), (0, 0), m_inner)

    # Center core dot
    core_layer = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    cr = 6.5 * scale
    core_col = (15, 23, 42, 255) if light else (234, 255, 249, 255)
    ImageDraw.Draw(core_layer).ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=core_col)
    base = Image.alpha_composite(base, core_layer)

    return base.resize((final_size, final_size), Image.Resampling.LANCZOS)


def _save_pair(img: Image.Image, stem: Path) -> None:
    img.save(stem.with_suffix(".png"))
    img.save(
        stem.with_suffix(".ico"),
        format="ICO",
        sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)],
    )


def main() -> None:
    out_dir = Path(__file__).resolve().parent / "assets"
    out_dir.mkdir(parents=True, exist_ok=True)
    dark_img = render_triple_ring(512, light=False)
    light_img = render_triple_ring(512, light=True)
    _save_pair(dark_img, out_dir / "ringtorrent_dark")
    _save_pair(light_img, out_dir / "ringtorrent_light")
    # Default exe icon uses dark version for crisp contrast on Windows dark/default UI
    _save_pair(dark_img, out_dir / "ringtorrent")
    print("Generated Triple Ring icons in:", out_dir)


if __name__ == "__main__":
    main()
