"""
Studio-grade Asset Processing Pipeline for Kính Lúp Thám Hiểm (Peekaboo Explorer):
- Backgrounds & World Maps: smart 16:9 cover crop -> 1600x900 WebP (quality 85, < 320 KB)
- Animal Sprites: 4-way edge-seeded BFS Flood-Fill background removal (protects interior white fur/eyes!),
  1-pass soft edge feather & white-fringe defringe, tight alpha trim + 8px padding, max 512px WebP!

Usage:
  python scripts/process_assets.py <artifact_dir> <manifest_json_path>
"""
from __future__ import annotations

import collections
import json
import os
import sys
from PIL import Image

OUT_ASSETS = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "public", "assets"))


def process_background(src_path: str, out_rel: str, target_w: int = 1600, target_h: int = 900) -> None:
    out_path = os.path.join(OUT_ASSETS, out_rel)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    img = Image.open(src_path).convert("RGB")
    sw, sh = img.size
    target_ratio = target_w / target_h
    src_ratio = sw / sh

    if src_ratio > target_ratio:
        new_w = int(sh * target_ratio)
        left = (sw - new_w) // 2
        img = img.crop((left, 0, left + new_w, sh))
    elif src_ratio < target_ratio:
        new_h = int(sw / target_ratio)
        top = (sh - new_h) // 2
        img = img.crop((0, top, sw, top + new_h))

    img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
    img.save(out_path, "WEBP", quality=85, method=6)
    kb = os.path.getsize(out_path) / 1024
    print(f"BG  OK {out_rel} ({target_w}x{target_h}, {kb:.1f} KB)")


def process_animal_sprite(src_path: str, out_rel: str, max_side: int = 512) -> None:
    out_path = os.path.join(OUT_ASSETS, out_rel)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)

    img = Image.open(src_path).convert("RGBA")
    # Downscale oversized raw generations first for crisp fast BFS
    if max(img.size) > 1024:
        img.thumbnail((1024, 1024), Image.Resampling.LANCZOS)

    w, h = img.size
    px = img.load()
    assert px is not None

    # Sample background color from 4 corners (normally near #FFFFFF)
    corners = [px[2, 2], px[w - 3, 2], px[2, h - 3], px[w - 3, h - 3]]
    bg_r = sum(c[0] for c in corners) / 4.0
    bg_g = sum(c[1] for c in corners) / 4.0
    bg_b = sum(c[2] for c in corners) / 4.0

    def is_bg_candidate(r: int, g: int, b: int) -> bool:
        dist = abs(r - bg_r) + abs(g - bg_g) + abs(b - bg_b)
        max_c = max(r, g, b)
        min_c = min(r, g, b)
        sat = max_c - min_c
        # Generous near-white / pale studio backdrop detector without touching saturated fur/eyes
        return (dist < 78 and sat < 34) or (min_c >= 232 and sat < 26)

    visited = bytearray(w * h)
    is_bg = bytearray(w * h)
    q: collections.deque[tuple[int, int]] = collections.deque()

    # Seed BFS from all 4 outer borders
    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx]:
                visited[idx] = 1
                r, g, b, _ = px[x, y]
                if is_bg_candidate(r, g, b):
                    is_bg[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx]:
                visited[idx] = 1
                r, g, b, _ = px[x, y]
                if is_bg_candidate(r, g, b):
                    is_bg[idx] = 1
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    visited[nidx] = 1
                    r, g, b, _ = px[nx, ny]
                    if is_bg_candidate(r, g, b):
                        is_bg[nidx] = 1
                        q.append((nx, ny))

    # Pass 1: clear flooded background pixels
    for y in range(h):
        row = y * w
        for x in range(w):
            if is_bg[row + x]:
                px[x, y] = (0, 0, 0, 0)

    # Pass 2: soft anti-aliased edge feather & white-fringe removal on 1px boundary
    border_updates: list[tuple[int, int, tuple[int, int, int, int]]] = []
    for y in range(1, h - 1):
        row = y * w
        for x in range(1, w - 1):
            if is_bg[row + x]:
                continue
            bg_neighbors = (
                is_bg[row + x - 1]
                + is_bg[row + x + 1]
                + is_bg[row - w + x]
                + is_bg[row + w + x]
            )
            if bg_neighbors > 0:
                r, g, b, a = px[x, y]
                lum = (r + g + b) / 3.0
                sat = max(r, g, b) - min(r, g, b)
                if lum > 218 and sat < 34:
                    # Semi-transparent white fringe -> softly fade out
                    new_a = int(max(0, min(255, (248 - lum) * 7.5)))
                    # Darken slightly to remove bright halo bleed
                    nr = max(0, int(r * 0.85))
                    ng = max(0, int(g * 0.85))
                    nb = max(0, int(b * 0.85))
                    border_updates.append((x, y, (nr, ng, nb, new_a)))
                elif bg_neighbors >= 3:
                    border_updates.append((x, y, (r, g, b, int(a * 0.65))))

    for x, y, rgba in border_updates:
        px[x, y] = rgba

    # Tight crop around opaque content + clean padding
    bbox = img.getbbox()
    if bbox:
        pad = 8
        x0 = max(0, bbox[0] - pad)
        y0 = max(0, bbox[1] - pad)
        x1 = min(w, bbox[2] + pad)
        y1 = min(h, bbox[3] + pad)
        img = img.crop((x0, y0, x1, y1))

    if max(img.size) > max_side:
        img.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)

    img.save(out_path, "WEBP", quality=88, method=6)
    kb = os.path.getsize(out_path) / 1024
    print(f"SPR OK {out_rel} ({img.size[0]}x{img.size[1]}, {kb:.1f} KB)")


def find_latest_artifact(artifact_dir: str, prefix: str) -> str:
    matches = [
        f
        for f in os.listdir(artifact_dir)
        if f.startswith(prefix) and f.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))
    ]
    if not matches:
        raise FileNotFoundError(f"No artifact starting with '{prefix}' in {artifact_dir}")
    matches.sort(key=lambda fn: os.path.getmtime(os.path.join(artifact_dir, fn)), reverse=True)
    return os.path.join(artifact_dir, matches[0])


def main() -> None:
    if len(sys.argv) < 3:
        print("Usage: python scripts/process_assets.py <artifact_dir> <manifest.json>")
        sys.exit(1)
    artifact_dir = sys.argv[1]
    with open(sys.argv[2], "r", encoding="utf-8") as fh:
        manifest = json.load(fh)

    for entry in manifest.get("backgrounds", []):
        src = find_latest_artifact(artifact_dir, entry["prefix"])
        process_background(src, entry["out"])

    for entry in manifest.get("animals", []):
        src = find_latest_artifact(artifact_dir, entry["prefix"])
        process_animal_sprite(src, entry["out"])


if __name__ == "__main__":
    main()
