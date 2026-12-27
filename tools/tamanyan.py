"""Sculpts the monument to Alexander Tamanyan at the foot of the Cascade.

The figure, its stone table and the two blocks under it are described below as
smooth solid shapes (signed distances), turned into a surface, thinned out and
packed as public/models/tamanyan.glb. Everything is original geometry. The
proportions were read by eye off openly licensed photographs, see CREDITS.md.

One unit is half the length of the table. y = 0 is the top of the platform,
z = 0 the front of the table, +x is the right hand side for somebody in front.

  uv run --with numpy --with scipy --with scikit-image python tools/tamanyan.py
  add --draft <folder> for a quick, coarse version for looking at
"""
import argparse
import json
import shutil
import subprocess
import tempfile
from pathlib import Path

import numpy as np
from scipy.interpolate import PchipInterpolator
from skimage.measure import marching_cubes

ROOT = Path(__file__).resolve().parent.parent
METRE = 2.25  # metres in one unit
PLATFORM = 0.486  # height of the platform in metres
FRONT = 1.05  # the table's front, metres before the middle of the monument
TABLE = (0.547, 0.99, 0.31)  # underside, top and depth of the table


# ---- shapes: negative inside, positive outside -----------------------------
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def cut(a, b, k):
    return smax(a, -b, k)


def step(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ellipsoid(x, y, z, c, r):
    p, q, s = (x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]
    n = np.sqrt(p * p + q * q + s * s) + 1e-6
    g = np.sqrt((p / r[0]) ** 2 + (q / r[1]) ** 2 + (s / r[2]) ** 2) + 1e-6
    return n * (n - 1) / g


def rod(x, y, z, a, b, ra, rb=None):
    """A stick from a to b whose thickness changes along the way."""
    rb = ra if rb is None else rb
    d = [b[i] - a[i] for i in range(3)]
    t = ((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)
    t = np.clip(t, 0, 1)
    return np.sqrt((x - a[0] - t * d[0]) ** 2 + (y - a[1] - t * d[1]) ** 2 + (z - a[2] - t * d[2]) ** 2) - ra - (rb - ra) * t


def chain(x, y, z, points, radii, k=0.0):
    d = None
    for a, b, ra, rb in zip(points, points[1:], radii, radii[1:]):
        e = rod(x, y, z, a, b, ra, rb)
        d = e if d is None else (smin(d, e, k) if k else np.minimum(d, e))
    return d


def trace(p, q, points, width):
    """1 on a line drawn on the surface, fading to 0 beside it and at its ends."""
    best, along = None, None
    total = len(points) - 1
    for i, (a, b) in enumerate(zip(points, points[1:])):
        dx, dy = b[0] - a[0], b[1] - a[1]
        t = np.clip(((p - a[0]) * dx + (q - a[1]) * dy) / (dx * dx + dy * dy), 0, 1)
        e = (p - a[0] - t * dx) ** 2 + (q - a[1] - t * dy) ** 2
        if best is None:
            best, along = e, t / total
        else:
            along = np.where(e < best, (i + t) / total, along)
            best = np.minimum(best, e)
    return np.exp(-best / width**2), along


def curve(table):
    rows = sorted(table)
    f = PchipInterpolator([r[0] for r in rows], np.array([r[1:] for r in rows], float), axis=0)
    low, high = rows[0][0], rows[-1][0]
    lut = f(np.linspace(low, high, 600)).astype(np.float32)

    def at(v):
        i = np.clip((v - low) / (high - low) * 599, 0, 598.999)
        n = i.astype(np.int32)
        t = (i - n).astype(np.float32)
        return [lut[n, c] * (1 - t) + lut[n + 1, c] * t for c in range(lut.shape[1])]

    return at


def outline(p, q, a, b, n):
    """Distance to a rounded cross-section with half-widths a and b."""
    u, v = np.abs(p) / a, np.abs(q) / b
    r = (u**n + v**n + 1e-9) ** (1 / n)
    g = r ** (1 - n) * np.sqrt((u ** (n - 1) / a) ** 2 + (v ** (n - 1) / b) ** 2) + 1e-6
    return (r - 1) / g


# ---- the head, in centimetres of a living man, between the ears ------------
CM = 0.0135
HEAD = np.array([-0.060, 1.934, -0.322])


def turn(pitch, roll, yaw):
    p, r, w = np.radians([pitch, roll, yaw])
    about_x = np.array([[1, 0, 0], [0, np.cos(p), -np.sin(p)], [0, np.sin(p), np.cos(p)]])
    about_z = np.array([[np.cos(r), -np.sin(r), 0], [np.sin(r), np.cos(r), 0], [0, 0, 1]])
    about_y = np.array([[np.cos(w), 0, np.sin(w)], [0, 1, 0], [-np.sin(w), 0, np.cos(w)]])
    return about_y @ about_z @ about_x


LOOK = turn(40, 10.5, 0.8)

# height: half the width, front, back, squareness
face_rows = curve([
    (4.0, 7.2, 9.7, -2.0, 2.2),
    (2.0, 7.0, 9.95, -1.0, 2.2),
    (0.0, 6.75, 9.95, 0.0, 2.2),
    (-2.0, 6.35, 9.95, 0.4, 2.15),
    (-4.0, 5.8, 10.0, 0.8, 2.1),
    (-6.0, 5.1, 10.0, 1.8, 2.1),
    (-8.0, 4.15, 9.9, 3.2, 2.1),
    (-9.4, 3.2, 9.8, 4.6, 2.1),
    (-10.4, 2.3, 9.4, 5.8, 2.1),
    (-11.0, 1.2, 8.8, 6.8, 2.0),
])
# How low his hair comes: a lock over the right brow, then a sweep up and back.
hairline = curve([(-9, 7.0), (-5.5, 7.2), (-4, 7.6), (-2.7, 8.0), (-1.2, 8.3), (-0.2, 8.9), (0.9, 9.8), (2.2, 10.3), (4, 10.1), (9, 9.0)])

# The rim of an ear, drawn through a few points.
_t = np.linspace(0, 7, 22)
RIM = [tuple(q) for q in np.stack([PchipInterpolator(np.arange(8), v)(_t) for v in (
    (6.9, 7.4, 7.9, 8.2, 8.3, 8.0, 7.3, 6.5), (0.3, 2.0, 2.9, 2.4, 0.7, -1.1, -2.6, -3.5), (3.2, 3.1, 1.9, 0.5, -0.2, 0.0, 0.8, 1.8))], -1)]
RIM_SIZE = list(np.interp(_t, np.arange(8), (0.36, 0.42, 0.42, 0.42, 0.42, 0.42, 0.46, 0.5)))


def head(x, y, z):
    """x to his left, y to the crown, z out of the face."""
    s = np.abs(x)
    skull = ellipsoid(x, y, z, (0.1, 3.75, 1.65), (7.8, 9.2, 8.95))
    half, front, back, n = face_rows(y)
    jaw = outline(x, z - (front + back) / 2, half, (front - back) / 2, n)
    jaw = smax(jaw, -11.0 - y, 0.8)
    jaw = smax(jaw, y - 3.0, 4.0)
    d = smin(skull, jaw, 2.4)
    # Wide arched brows over large lowered lids.
    d = smin(d, chain(s, y, z, [(0.5, 2.5, 9.9), (2.3, 3.2, 9.8), (4.2, 3.3, 8.9), (5.7, 2.5, 7.4), (6.3, 1.1, 6.0)], [0.6, 0.72, 0.68, 0.6, 0.4], 0.3), 1.5)
    d = cut(d, ellipsoid(s, y, z, (3.6, 1.1, 10.9), (2.5, 1.5, 1.8)), 1.3)
    d = cut(d, ellipsoid(s, y, z, (1.9, 0.7, 11.0), (0.9, 1.2, 1.1)), 0.9)
    d = smin(d, ellipsoid(s, y, z, (3.75, 0.7, 7.4), (2.35, 1.5, 1.95)), 0.6)
    # Cheekbones, and cheeks that only just fall in.
    d = smin(d, ellipsoid(s, y, z, (4.8, -1.8, 6.3), (1.7, 1.4, 2.2)), 2.4)
    d = cut(d, ellipsoid(s, y, z, (8.3, -5.0, 6.6), (1.9, 2.0, 2.4)), 2.4)
    # The long, straight nose: a broad wedge from the brow to a drooping tip.
    nose = rod(x, y, z, (0, 2.9, 9.75), (0, -2.6, 11.5), 1.1, 1.35)
    nose = smin(nose, rod(s, y, z, (0.5, 1.6, 9.2), (1.1, -2.8, 10.3), 0.9, 1.25), 0.8)
    nose = smin(nose, ellipsoid(x, y, z, (0, -3.45, 11.5), (1.65, 1.45, 1.45)), 0.8)
    nose = smin(nose, ellipsoid(s, y, z, (1.8, -3.7, 10.2), (1.0, 1.0, 1.3)), 0.6)
    d = smin(d, nose, 0.9)
    # A clipped moustache, flat but for its lower edge, over a long chin.
    d = smin(d, chain(s, y, z, [(0, -5.1, 10.1), (1.7, -5.3, 9.85), (3.1, -5.7, 8.9), (4.1, -6.3, 7.9)], [0.8, 1.0, 0.85, 0.5], 0.4), 0.9)
    d = smin(d, ellipsoid(x, y, z, (0, -7.6, 8.9), (2.4, 0.9, 1.0)), 1.2)
    d = smin(d, ellipsoid(x, y, z, (0.1, -9.7, 8.65), (2.8, 1.75, 2.15)), 1.6)
    # Lines cut with the chisel: the shut lids, the wings of the nose, the fold
    # beside it, the mouth.
    ahead = step(3.0, 6.0, z)
    for points, width, depth in (
        ([(1.7, 0.0), (2.6, -0.4), (3.9, -0.5), (5.2, -0.1), (6.0, 0.5)], 0.24, 0.13),
        ([(2.0, 1.9), (3.4, 2.35), (4.9, 2.1), (6.0, 1.2)], 0.4, 0.16),
        ([(3.0, -3.3), (2.6, -4.2), (1.8, -4.85), (0.4, -5.05)], 0.3, 0.24),
        ([(3.3, -3.5), (4.3, -4.9), (5.0, -6.8)], 0.7, 0.12),
        ([(0, -6.35), (1.7, -6.35), (3.0, -6.45), (4.1, -6.65)], 0.4, 0.24),
        ([(0, -8.35), (1.4, -8.3), (2.6, -7.9)], 0.7, 0.08),
    ):
        line, along = trace(s, y, points, width)
        d = d + depth * line * ahead * (1 - step(0.75, 1.0, along))
    # Hair lies on the skull like a cap. Its lock ends in a ledge over the right
    # brow. From there on it is only a soft roll that sweeps up and back.
    edge = hairline(x)[0]
    soft = step(-2.4, 0.4, x)
    lock = step(-6.8, -4.8, x) * (1 - 0.2 * soft) * (1 - step(3.0, 6.5, x)) * step(1.0, 8.5, z)
    lock = lock * np.exp(-((np.maximum(y - edge - 0.8, 0) / (3.6 - 1.2 * soft)) ** 2))
    d = d + 0.3 * lock * (1 - soft) * np.exp(-(((y - edge + 0.5) / 0.7) ** 2))
    ledge = smax(skull - 0.75 * lock, edge - y, 0.3)
    roll = skull - 0.75 * lock * step(edge - 0.5, edge + 1.1, y)
    d = np.minimum(d, ledge + (roll - ledge) * step(0.0, 0.5, soft))
    # Ears.
    ear = ellipsoid(s, y, z, (7.0, -0.2, 1.4), (1.35, 3.0, 1.75))
    ear = smin(ear, chain(s, y, z, RIM, RIM_SIZE, 0.0), 0.4)
    ear = cut(ear, ellipsoid(s, y, z, (8.5, 0.0, 1.8), (0.75, 1.8, 0.95)), 0.35)
    d = smin(d, ear, 0.4)
    # The neck disappears in the collar.
    return smin(d, rod(x, y, z, (0, -1, 0), (0, -13, -4.5), 5.0, 5.6), 1.0)


def head_at(x, y, z):
    p = np.stack([x - HEAD[0], y - HEAD[1], z - HEAD[2]], -1) @ LOOK.astype(np.float32) / CM
    return head(p[..., 0], p[..., 1], p[..., 2]) * CM


# ---- coat, sleeves, chest and hands ----------------------------------------
# height: middle, half the width, front, widest place, back
bell_rows = curve([
    (-0.1, -0.02, 0.475, -0.465, -0.63, -1.08),
    (0.0, -0.02, 0.465, -0.463, -0.63, -1.075),
    (0.3, -0.005, 0.42, -0.455, -0.62, -1.07),
    (0.55, 0.0, 0.385, -0.44, -0.61, -1.055),
    (0.99, -0.005, 0.355, -0.40, -0.60, -1.02),
    (1.3, -0.015, 0.34, -0.38, -0.58, -0.98),
    (1.5, -0.02, 0.315, -0.38, -0.56, -0.92),
    (1.65, -0.03, 0.285, -0.38, -0.55, -0.85),
    (1.75, -0.04, 0.25, -0.38, -0.54, -0.785),
    (1.82, -0.045, 0.215, -0.38, -0.53, -0.735),
    (1.88, -0.05, 0.165, -0.375, -0.52, -0.685),
    (1.925, -0.055, 0.13, -0.38, -0.50, -0.64),
    (1.955, -0.06, 0.10, -0.40, -0.50, -0.605),
])
# height: inner edge, outer edge, front, back, squareness
sleeve_left = curve([
    (0.42, 0.24, 0.30, -0.49, -0.56, 2.4),
    (0.56, 0.23, 0.335, -0.48, -0.57, 2.4),
    (0.68, 0.22, 0.39, -0.44, -0.565, 2.5),
    (0.80, 0.22, 0.455, -0.38, -0.55, 2.6),
    (0.93, 0.24, 0.535, -0.28, -0.52, 2.6),
    (0.985, 0.25, 0.575, -0.09, -0.50, 2.6),
    (1.065, 0.24, 0.57, -0.105, -0.49, 2.6),
    (1.15, 0.21, 0.55, -0.15, -0.49, 2.6),
    (1.26, 0.17, 0.505, -0.21, -0.50, 2.6),
    (1.43, 0.10, 0.435, -0.265, -0.51, 2.6),
    (1.57, 0.05, 0.365, -0.30, -0.52, 2.5),
    (1.72, 0.0, 0.30, -0.33, -0.54, 2.4),
    (1.81, -0.03, 0.26, -0.35, -0.56, 2.3),
    (1.87, -0.05, 0.19, -0.37, -0.55, 2.2),
    (1.905, -0.05, 0.10, -0.40, -0.52, 2.0),
])
sleeve_right = curve([
    (0.42, -0.31, -0.25, -0.49, -0.56, 2.4),
    (0.56, -0.345, -0.25, -0.48, -0.57, 2.4),
    (0.68, -0.40, -0.24, -0.44, -0.565, 2.5),
    (0.80, -0.465, -0.24, -0.38, -0.55, 2.6),
    (0.93, -0.545, -0.25, -0.28, -0.53, 2.6),
    (0.985, -0.58, -0.25, -0.115, -0.52, 2.6),
    (1.065, -0.57, -0.24, -0.125, -0.51, 2.6),
    (1.15, -0.54, -0.22, -0.165, -0.51, 2.6),
    (1.26, -0.485, -0.18, -0.205, -0.52, 2.6),
    (1.43, -0.418, -0.12, -0.268, -0.53, 2.6),
    (1.57, -0.37, -0.09, -0.32, -0.54, 2.5),
    (1.72, -0.305, -0.06, -0.36, -0.55, 2.4),
    (1.80, -0.262, -0.04, -0.375, -0.56, 2.3),
    (1.86, -0.17, -0.03, -0.37, -0.55, 2.2),
    (1.89, -0.12, -0.04, -0.40, -0.52, 2.0),
])
# The opening of the coat. height: edge at his right (x, z), edge at his left (x, z)
opening = curve([
    (-0.1, -0.25, -0.44, 0.225, -0.43),
    (0.0, -0.248, -0.44, 0.221, -0.43),
    (0.55, -0.20, -0.42, 0.17, -0.42),
    (0.95, -0.30, -0.20, 0.32, -0.15),
    (1.0, -0.321, -0.172, 0.341, -0.127),
    (1.098, -0.293, -0.22, 0.32, -0.16),
    (1.223, -0.235, -0.28, 0.264, -0.22),
    (1.318, -0.206, -0.33, 0.22, -0.25),
    (1.413, -0.182, -0.36, 0.188, -0.27),
    (1.505, -0.164, -0.37, 0.16, -0.285),
    (1.687, -0.133, -0.36, 0.079, -0.33),
    (1.84, -0.121, -0.36, 0.035, -0.36),
])
# The robe inside. height: middle, half the width, front
robe_rows = curve([
    (-0.1, 0.045, 0.14, -0.655),
    (0.5, 0.03, 0.135, -0.665),
    (0.99, 0.0, 0.20, -0.50),
    (1.34, -0.01, 0.185, -0.49),
    (1.55, -0.03, 0.13, -0.47),
    (1.76, -0.052, 0.075, -0.43),
    (1.95, -0.055, 0.06, -0.42),
])


def hand(x, y, z, arm, middle, half, gaps, thumb, thick, hollow):
    """A hand cut from one block: the back of it bends over the knuckles, then
    lines part the fingers. arm runs from wrist to finger tips as x, height, radius."""
    y = y - TABLE[1]
    off = z - middle
    # The middle finger reaches furthest, the little one lies lowest.
    u, v = x + 2.6 * off * off, y + 2.4 * np.minimum(off, 0) ** 2
    d, along = None, None
    for i, (a, b) in enumerate(zip(arm, arm[1:])):
        dx, dy = b[0] - a[0], b[1] - a[1]
        t = np.clip(((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy), 0, 1)
        e = np.sqrt((u - a[0] - t * dx) ** 2 + (v - a[1] - t * dy) ** 2) - a[2] - (b[2] - a[2]) * t
        d = e if d is None else smin(d, e, 0.012)
    d = smax(d, np.abs(off) - half, 0.05)
    # The stone under the palm was left standing.
    d = smin(d, box([np.abs(x - 0.555) - 0.095, np.abs(y - 0.02) - 0.045, np.abs(off) - half + 0.035]) - 0.01, 0.03)
    fingers = step(arm[1][0] - 0.05, arm[1][0] + 0.03, u)
    for gap in gaps:
        d = d + (0.004 + 0.018 * fingers) * np.exp(-(((z - gap) / 0.0095) ** 2)) * step(0.50, 0.60, u)
    # Daylight falls in between the first finger and the thumb.
    d = cut(d, ellipsoid(x, y, z, hollow, (0.052, 0.038, 0.036)), 0.02)
    # The web between them was left standing too.
    root = (arm[1][0] - 0.05, arm[1][1] - 0.035, middle + half - 0.04)
    d = smin(d, rod(x, y, z, thumb[2], root, thick[2] * 0.8, 0.034), 0.02)
    return smin(d, chain(x, y, z, thumb, thick, 0.03), 0.018)


def hand_left(x, y, z):
    """Weight on bent fingers, thumb along the edge of the table."""
    return hand(x, y, z, [(0.48, 0.08, 0.072), (0.63, 0.107, 0.040), (0.722, 0.080, 0.026), (0.668, 0.012, 0.024)],
                -0.178, 0.112, (-0.126, -0.179, -0.232),
                [(0.43, 0.03, -0.10), (0.485, 0.052, -0.068), (0.55, 0.045, -0.05), (0.612, 0.024, -0.042)], [0.044, 0.042, 0.034, 0.025], (0.652, 0.044, -0.062))


def hand_right(x, y, z):
    """Flatter than the other hand: the fingers reach away from him."""
    return hand(-x, y, z, [(0.48, 0.064, 0.058), (0.695, 0.070, 0.034), (0.757, 0.045, 0.027), (0.797, 0.012, 0.018)],
                -0.188, 0.105, (-0.140, -0.190, -0.240),
                [(0.41, 0.02, -0.12), (0.475, 0.036, -0.09), (0.545, 0.034, -0.07), (0.60, 0.02, -0.062)], [0.04, 0.038, 0.03, 0.023], (0.690, 0.020, -0.084))


def coat(x, y, z):
    cx, half, front, wide, back = bell_rows(y)
    u, w = x - cx, z - wide
    # Nearly flat in front, round behind, and quite round at the collar.
    behind = 1.88 - 0.24 * step(0.02, -0.08, u) * step(0.7, 1.2, y)
    behind = behind + (2.15 - behind) * step(1.66, 1.88, y)
    bell = np.where(w > 0, outline(u, w, half, front - wide, 3.0), outline(u, w, half, wide - back, behind))
    # Long, quiet folds run down. The shoulders above them are smooth.
    along = step(1.62, 1.22, y)
    for a, b, width, depth in ((0.0, -0.60, 0.022, 0.016), (0.0, -0.74, 0.03, 0.010), (0.0, -0.90, 0.04, 0.008)):
        side = np.exp(-(((z - b) / width) ** 2)) * step(0.12, 0.25, np.abs(u))
        bell = bell + depth * side * along
    for a in (-0.17, 0.02, 0.2):
        bell = bell + 0.009 * np.exp(-(((u - a) / 0.035) ** 2)) * step(-0.8, -0.95, z) * along
    bell = smax(bell, y - 1.957, 0.05)
    d = bell
    for rows in (sleeve_left, sleeve_right):
        a, b, front, back, n = rows(y)
        sleeve = outline(x - (a + b) / 2, z - (front + back) / 2, (b - a) / 2, (front - back) / 2, n)
        sleeve = smax(smax(sleeve, y - 1.9, 0.02), 0.44 - y, 0.05)
        d = smin(d, sleeve, 0.028)
    return d


def figure(x, y, z):
    d = coat(x, y, z)
    # The open coat: two leaves with sharp edges and a deep shadow between.
    ax, az, bx, bz = opening(y)
    mid, half, front = robe_rows(y)
    deep = front - 0.055 - 0.05 * step(0.95, 0.6, y)
    def wall(px, pz, qx, side):
        nx, nz = (pz - deep), -(px - qx)
        n = np.sqrt(nx * nx + nz * nz) + 1e-6
        return side * ((x - qx) * nx + (z - deep) * nz) / n
    hollow = np.maximum(wall(ax, az, mid - half - 0.012, -1), wall(bx, bz, mid + half + 0.012, 1))
    hollow = np.maximum(hollow, deep - z)
    hollow = np.maximum(hollow, y - 1.9)
    d = cut(d, hollow, 0.008)
    thick = 0.12 - 0.055 * step(1.7, 1.88, y)  # thinner at the neck, or it shows behind the collar
    robe = outline(x - mid, z - (front - thick), half - 0.012, thick, 2.8)
    pleat = 0.006 * np.cos((x - mid) * 46) * step(1.75, 1.3, y)
    robe = smax(robe + pleat, y - 1.95, 0.02)
    # Under the table the robe lies deep in the shade and has no edges.
    d = smin(d, robe, 0.01 + 0.07 * step(0.75, 0.5, y))
    hands = np.minimum(hand_left(x, y, z), hand_right(x, y, z))
    hands = np.maximum(hands, TABLE[1] - 0.004 - y)
    return smin(d, hands, 0.045)


def stone(x, y, z):
    """The table: one beam on two blocks, each with a step on its inner side."""
    low, top, deep = TABLE
    r = 0.007
    def block(x0, x1, y0, y1, z0, z1):
        return box([np.abs(x - (x0 + x1) / 2) - (x1 - x0) / 2 + r, np.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2 + r, np.abs(z - (z0 + z1) / 2) - (z1 - z0) / 2 + r]) - r
    d = block(-1, 1, low, top, -deep, 0)
    # On the inside each block steps back by a hand's breadth.
    for x0, x1, in0, in1 in ((-1.233, -0.856, -1.0, -0.77), (0.853, 1.222, 0.778, 1.0)):
        d = np.minimum(d, block(x0, x1, -0.03, low - 0.002, -0.377, -0.052))
        d = np.minimum(d, block(in0, in1, -0.03, low - 0.002, -0.375, -0.16))
    return d


def body(x, y, z):
    return np.minimum(figure(x, y, z), stone(x, y, z))


def everything(x, y, z):
    """The whole monument and the ground, for the shade in its corners."""
    return np.minimum(np.minimum(body(x, y, z), head_at(x, y, z)), y)


def box(q):
    a, b, c = (np.maximum(v, 0) for v in q)
    return np.sqrt(a * a + b * b + c * c) + np.minimum(np.maximum(np.maximum(q[0], q[1]), q[2]), 0)


# ---- from shapes to a surface ----------------------------------------------
def surface(shape, low, high, h):
    """Marching cubes, worked out only in the blocks that hold some surface."""
    low, high = np.array(low), np.array(high)
    n = np.ceil((high - low) / h).astype(int) + 1
    axes = [(low[i] + h * np.arange(n[i])).astype(np.float32) for i in range(3)]
    field = np.full(n, 1.0, np.float32)
    size = 24
    for i in range(0, n[0], size):
        for j in range(0, n[1], size):
            for k in range(0, n[2], size):
                part = [axes[0][i:i + size + 1], axes[1][j:j + size + 1], axes[2][k:k + size + 1]]
                probe = np.meshgrid(*[p[::8] if len(p) > 8 else p for p in part], indexing='ij')
                d = shape(*probe)
                if np.abs(d).min() > 14 * h:
                    field[i:i + size + 1, j:j + size + 1, k:k + size + 1] = np.sign(d.flat[0])
                    continue
                field[i:i + size + 1, j:j + size + 1, k:k + size + 1] = shape(*np.meshgrid(*part, indexing='ij'))
    points, faces, _, _ = marching_cubes(field, 0.0)
    return (points * h + low).astype(np.float32), faces.astype(np.uint32)


def normals(shape, p, e=0.0015):
    g = np.stack([shape(*(p + e * np.eye(3, dtype=np.float32)[i]).T) - shape(*(p - e * np.eye(3, dtype=np.float32)[i]).T) for i in range(3)], -1)
    return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-9)


def shade(p, n):
    """Red: how much of the sky a spot sees. Green: is it a groove? Blue: an edge?
    Alpha: 1 outside, 0 within the open coat, where the veins of the stone differ."""
    see = np.zeros(len(p), np.float32)
    up = np.where(np.abs(n[:, 1:2]) < 0.9, [[0, 1, 0]], [[1, 0, 0]]).astype(np.float32)
    side = np.cross(up, n)
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    other = np.cross(n, side)
    count = 13
    for k in range(count):
        high = 1 - (k + 0.5) / count * 0.92
        flat, round_ = np.sqrt(1 - high * high), k * 2.39996
        way = n * high + side * flat * np.cos(round_) + other * flat * np.sin(round_)
        free = np.ones(len(p), np.float32)
        for far in (0.03, 0.08, 0.2, 0.42):
            q = p + n * 0.004 + way * far
            free = np.minimum(free, np.clip(everything(*q.T) / (far * 0.42), 0, 1))
        see += free / count
    near = np.zeros(len(p), np.float32)
    for far in (0.005, 0.011, 0.02):
        near += np.clip(1 - everything(*(p + n * far).T) / far, 0, 1) / 3
    # The shapes are not true distances everywhere: compare with how much the
    # surface falls away on the other side.
    edge = np.clip(1 + everything(*(p - n * 0.012).T) / 0.012, 0, 1)
    outside = (coat(*p.T) > -0.012) | (stone(*p.T) < 0.004)
    return np.stack([see, 1 - near, edge, outside], -1)


def piece(shape, inside, low, high, h):
    p, f = surface(shape, low, high, h)
    # What is buried in the other piece is never seen.
    hidden = inside(*p.T) < -0.014
    f = f[~hidden[f].all(1)]
    used = np.unique(f)
    order = np.full(len(p), 0, np.uint32)
    order[used] = np.arange(len(used))
    p, f = p[used], order[f]
    n = normals(shape, p, h * 0.4).astype(np.float32)
    return p, n, shade(p, n).astype(np.float32), f.astype(np.uint32)


# Thins out both pieces, joins them and stores them small.
PACK = r"""
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer'
import { readFileSync, writeFileSync } from 'node:fs'
const [dir, out, plan] = process.argv.slice(1), { near, far, metre, up, front } = JSON.parse(plan)
await S.ready; await E.ready
const load = (n, T) => { const b = readFileSync(dir + '/' + n); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }
const parts = ['head', 'body'].map((n) => ({ n, pos: load(n + '.pos', Float32Array), nor: load(n + '.nor', Float32Array), col: load(n + '.col', Float32Array), idx: load(n + '.idx', Uint32Array) }))
function thin(q, want, soft) {
  const count = q.pos.length / 3, extra = new Float32Array(count * 6)
  for (let i = 0; i < count; i++) for (let k = 0; k < 3; k++) (extra[i * 6 + k] = q.nor[i * 3 + k]), (extra[i * 6 + 3 + k] = q.col[i * 4 + k + (k > 1)])
  const [idx, error] = S.simplifyWithAttributes(q.idx, q.pos, 3, extra, 6, soft, null, want * 3, 1)
  console.log(q.n, q.idx.length / 3, '->', idx.length / 3, 'error', error.toFixed(5))
  return idx
}
const chunks = [], views = [], accessors = [], meshes = []
let at = 0, plain = 0
const NAME = 'EXT_meshopt_compression'
function put(bytes, count, stride, mode, filter, accessor) {
  const packed = E.encodeGltfBuffer(bytes, count, stride, mode), pad = (4 - (packed.length % 4)) % 4
  views.push({ buffer: 1, byteOffset: plain, byteLength: count * stride, ...(mode === 'ATTRIBUTES' ? { byteStride: stride, target: 34962 } : { target: 34963 }),
    extensions: { [NAME]: { buffer: 0, byteOffset: at, byteLength: packed.length, byteStride: stride, count, mode, filter } } })
  chunks.push(Buffer.from(packed), Buffer.alloc(pad)); at += packed.length + pad; plain += Math.ceil((count * stride) / 4) * 4
  accessors.push({ bufferView: views.length - 1, count, ...accessor }); return accessors.length - 1
}
const STEP = 1 / 8192 // of a unit
for (const [name, want, soft] of [['near', near, [0.35, 0.35, 0.35, 0.25, 0.2, 0.05]], ['far', far, [0.12, 0.12, 0.12, 0.1, 0.03, 0.01]]]) {
  const pos = [], nor = [], col = [], idx = []
  parts.forEach((q, i) => {
    const map = new Map()
    for (const v of thin(q, want[i], soft)) {
      if (!map.has(v)) { map.set(v, pos.length / 3); for (let k = 0; k < 3; k++) { pos.push(q.pos[v * 3 + k]); nor.push(q.nor[v * 3 + k]) } for (let k = 0; k < 4; k++) col.push(q.col[v * 4 + k]) }
      idx.push(map.get(v))
    }
  })
  const index = new Uint32Array(idx), [remap, count] = E.reorderMesh(index, true, true)
  const P = new Int16Array(count * 4), N = new Float32Array(count * 4), C = new Uint8Array(count * 4), low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]
  for (let v = 0; v < remap.length; v++) {
    const to = remap[v]; if (to === 0xffffffff) continue
    for (let k = 0; k < 3; k++) {
      const w = Math.round(pos[v * 3 + k] / STEP); P[to * 4 + k] = w; low[k] = Math.min(low[k], w); high[k] = Math.max(high[k], w)
      N[to * 4 + k] = nor[v * 3 + k]
    }
    for (let k = 0; k < 4; k++) C[to * 4 + k] = Math.round(255 * Math.min(1, Math.max(0, col[v * 4 + k])))
  }
  const bytes = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength)
  const small = count < 65536 ? new Uint16Array(index) : index
  const POSITION = put(bytes(P), count, 8, 'ATTRIBUTES', 'NONE', { componentType: 5122, type: 'VEC3', min: low, max: high })
  const NORMAL = put(E.encodeFilterOct(N, count, 8, 11), count, 8, 'ATTRIBUTES', 'OCTAHEDRAL', { componentType: 5122, normalized: true, type: 'VEC3' })
  const COLOR_0 = put(bytes(C), count, 4, 'ATTRIBUTES', 'NONE', { componentType: 5121, normalized: true, type: 'VEC4' })
  const indices = put(bytes(small), small.length, small.BYTES_PER_ELEMENT, 'TRIANGLES', 'NONE', { componentType: small.BYTES_PER_ELEMENT === 2 ? 5123 : 5125, type: 'SCALAR' })
  meshes.push({ name, primitives: [{ attributes: { POSITION, NORMAL, COLOR_0 }, indices }] })
  console.log(name, count, 'points', index.length / 3, 'triangles')
}
const s = STEP * metre
const gltf = { asset: { version: '2.0', generator: 'tools/tamanyan.py' }, extensionsUsed: [NAME, 'KHR_mesh_quantization'], extensionsRequired: [NAME, 'KHR_mesh_quantization'],
  scene: 0, scenes: [{ nodes: [0, 1] }], nodes: meshes.map((m, mesh) => ({ name: m.name, mesh, translation: [0, up, front], scale: [s, s, s] })), meshes, accessors, bufferViews: views,
  buffers: [{ byteLength: at }, { byteLength: plain, extensions: { [NAME]: { fallback: true } } }] }
const text = Buffer.from(JSON.stringify(gltf)), json = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 32)]), bin = Buffer.concat(chunks)
const head = Buffer.alloc(12), h1 = Buffer.alloc(8), h2 = Buffer.alloc(8)
head.write('glTF', 0, 'latin1'); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + bin.length, 8)
h1.writeUInt32LE(json.length, 0); h1.write('JSON', 4, 'latin1'); h2.writeUInt32LE(bin.length, 0); h2.write('BIN\0', 4, 'latin1')
writeFileSync(out, Buffer.concat([head, h1, json, h2, bin]))
console.log(out, 28 + json.length + bin.length, 'bytes')
"""


def main():
    ask = argparse.ArgumentParser()
    ask.add_argument('--draft', help='write the raw surfaces to this folder and stop')
    ask.add_argument('--fine', type=float, default=1, help='bigger is coarser')
    ask.add_argument('--only', default='')
    a = ask.parse_args()
    work = Path(a.draft or tempfile.mkdtemp())
    work.mkdir(parents=True, exist_ok=True)
    pieces = {
        'head': (head_at, figure, (-0.21, 1.66, -0.56), (0.11, 2.12, -0.10), 0.0026 * a.fine),
        'body': (body, head_at, (-1.25, -0.0135, -1.14), (1.24, 1.985, 0.0225), 0.0045 * a.fine),
    }
    for name, what in pieces.items():
        if a.only and a.only != name:
            continue
        p, n, c, f = piece(*what)
        for ending, data in (('pos', p), ('nor', n), ('col', c), ('idx', f)):
            data.tofile(work / f'{name}.{ending}')
        print(name, len(p), 'points', len(f), 'triangles')
    if a.draft:
        return
    plan = json.dumps({'near': [15000, 41000], 'far': [900, 2100], 'metre': METRE, 'up': PLATFORM, 'front': FRONT})
    subprocess.run(['node', '--input-type=module', '-e', PACK, str(work), str(ROOT / 'public/models/tamanyan.glb'), plan], cwd=ROOT, check=True)
    shutil.rmtree(work)


if __name__ == '__main__':
    main()
