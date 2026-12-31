"""Generate a crisp anti-aliased multi-size Windows .ico icon for RingTorrent."""
from pathlib import Path
from PIL import Image, ImageDraw


def _lerp_color(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
        255,
    )


def draw_icon(final_size: int = 512) -> Image.Image:
    # 4x supersampling for silky anti-aliasing
    s = final_size * 2
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Rounded dark obsidian tile with subtle inner glow border
    pad = int(s * 0.05)
    radius = int(s * 0.24)
    d.rounded_rectangle([pad, pad, s - pad, s - pad], radius=radius, fill=(13, 17, 25, 255))
    border_layer = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    bd = ImageDraw.Draw(border_layer)
    bd.rounded_rectangle(
        [pad, pad, s - pad, s - pad],
        radius=radius,
        outline=(46, 230, 182, 95),
        width=int(s * 0.014),
    )
    img = Image.alpha_composite(img, border_layer)

    # Build smooth gradient layer (emerald -> cyan -> sky blue)
    grad = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grad)
    c_start = (46, 230, 182)
    c_end = (34, 166, 242)
    for y in range(s):
        col = _lerp_color(c_start, c_end, (y / s - 0.18) / 0.64)
        gd.line([(0, y), (s, y)], fill=col)

    # Alpha mask for crisp open ring + downward arrow
    mask = Image.new("L", (s, s), 0)
    md = ImageDraw.Draw(mask)

    cx, cy = s / 2, s / 2
    r_mid = s * 0.295
    stroke = s * 0.068
    half_st = stroke / 2

    # Smooth thick open ring drawn with overlapping anti-aliased circles along arc
    import math
    start_deg = -35.0
    end_deg = 245.0
    steps = 360
    for i in range(steps + 1):
        ang = math.radians(start_deg + (end_deg - start_deg) * (i / steps))
        px = cx + math.cos(ang) * r_mid
        py = cy + math.sin(ang) * r_mid
        md.ellipse([px - half_st, py - half_st, px + half_st, py + half_st], fill=255)

    # Crisp arrow shaft + wings with round caps
    def thick_seg(x1: float, y1: float, x2: float, y2: float, w: float) -> None:
        hw = w / 2
        length = math.hypot(x2 - x1, y2 - y1)
        n = max(1, int(length / 2))
        for i in range(n + 1):
            t = i / n
            px = x1 + (x2 - x1) * t
            py = y1 + (y2 - y1) * t
            md.ellipse([px - hw, py - hw, px + hw, py + hw], fill=255)

    top_y = s * 0.31
    tip_y = s * 0.635
    wing_dx = s * 0.145
    wing_dy = s * 0.135
    thick_seg(cx, top_y, cx, tip_y, stroke)
    thick_seg(cx - wing_dx, tip_y - wing_dy, cx, tip_y, stroke)
    thick_seg(cx + wing_dx, tip_y - wing_dy, cx, tip_y, stroke)

    # Composite gradient through mask onto tile
    img.paste(grad, (0, 0), mask)
    return img.resize((final_size, final_size), Image.Resampling.LANCZOS)


def main() -> None:
    out_dir = Path(__file__).resolve().parent / "assets"
    out_dir.mkdir(parents=True, exist_ok=True)
    img = draw_icon(512)
    img.save(out_dir / "ringtorrent.png")
    img.save(
        out_dir / "ringtorrent.ico",
        format="ICO",
        sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)],
    )
    print("Generated:", out_dir / "ringtorrent.ico")


if __name__ == "__main__":
    main()
