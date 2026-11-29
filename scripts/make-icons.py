#!/usr/bin/env python3
"""Draw the Gloss mark: a paper square with a margin rule and two lines of type."""

import os
import struct
import zlib

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def inside(nx: float, ny: float, radius: float = 0.18) -> bool:
    if radius <= nx <= 1 - radius and 0 <= ny <= 1:
        return True
    if 0 <= nx <= 1 and radius <= ny <= 1 - radius:
        return True
    for cx, cy in ((radius, radius), (1 - radius, radius), (radius, 1 - radius), (1 - radius, 1 - radius)):
        if (nx - cx) ** 2 + (ny - cy) ** 2 <= radius * radius:
            return True
    return False


def pixel(x: int, y: int, w: int, h: int) -> bytes:
    nx = x / max(1, w - 1)
    ny = y / max(1, h - 1)
    if not inside(nx, ny):
        return b"\x00\x00\x00\x00"
    paper = (251, 247, 240, 255)
    if 0.16 <= nx <= 0.25 and 0.18 <= ny <= 0.82:
        return bytes((154, 52, 18, 255))
    if 0.36 <= nx <= 0.78 and 0.34 <= ny <= 0.42:
        return bytes((36, 28, 22, 255))
    if 0.36 <= nx <= 0.66 and 0.52 <= ny <= 0.60:
        return bytes((111, 95, 82, 255))
    return bytes(paper)


def write_png(path: str, size: int) -> None:
    raw = bytearray()
    for y in range(size):
        raw.append(0)
        for x in range(size):
            raw.extend(pixel(x, y, size, size))
    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as handle:
        handle.write(png)


def pack() -> None:
    import zipfile

    dist = os.path.join(ROOT, "extension", "dist")
    target = os.path.join(ROOT, "public", "gloss.zip")
    os.makedirs(os.path.dirname(target), exist_ok=True)
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as archive:
        for dirpath, _, files in os.walk(dist):
            for name in files:
                full = os.path.join(dirpath, name)
                arc = os.path.join("gloss", os.path.relpath(full, dist))
                archive.write(full, arc.replace("\\", "/"))


if __name__ == "__main__":
    dist = os.path.join(ROOT, "extension", "dist")
    for size, name in ((16, "icon16.png"), (48, "icon48.png"), (128, "icon128.png")):
        write_png(os.path.join(dist, name), size)
    write_png(os.path.join(ROOT, "src", "app", "icon.png"), 32)
    if os.environ.get("GLOSS_PACK") == "1":
        pack()
