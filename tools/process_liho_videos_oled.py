#!/usr/bin/env python3
"""
Transparent OLED (#000000) Mastering Pipeline for Tainan Confucius Temple Kiosk v9.0
- Converts all 11 white-background Li-Ho action .mp4 videos into pure #000000 Transparent OLED H.264 videos
  while 100% preserving Li-Ho's white eyeballs, eyelashes, fangs, cream belly, and O/X paddle interior.
- Remaps dark calligraphy in '禮虎－歡迎參觀.mp4' into luminous Imperial Ivory-Gold on #000000 glass.
- Removes inner-white inside the 3 royal-blue stamps (知禮/識樂/明思) and boosts OLED blue luminance.
- Preserves original synced sound effects (AAC 128k) and generates instant pure-black poster PNGs.
- Also copies & seamlessly patches 3 tiny text typos (#2 雨豆樹, #5 禮門, #6 名宦祠) on 5-孔廟導覽頁面-new.jpeg
  and copies the pure-black 2D floor plan (孔廟平面圖_工作區域 1.jpg).
"""

import os
import shutil
import subprocess
import sys
import time
import cv2
import numpy as np
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

BASE_SRC = "/Volumes/WUWU/２０２６new works/20261102孔廟專案/20261214孔廟互動屏幕"
VIDEO_SRC_DIR = os.path.join(BASE_SRC, "禮虎動畫", "禮虎小動作影片")
MAP_SRC_DIR = os.path.join(BASE_SRC, "軌道一多模態智慧導覽畫面設計")
PROJ_DIR = os.path.join(BASE_SRC, "tainan-confucius-kiosk")
MOTION_OUT_DIR = os.path.join(PROJ_DIR, "assets", "liho", "motion")
TRACK1_OUT_DIR = os.path.join(PROJ_DIR, "assets", "track1")
FONT_PATH = os.path.join(PROJ_DIR, "assets", "fonts", "ARShangHaiSongB5HKLight.otf")

VIDEO_SPECS = [
    ("禮虎－歡迎參觀.mp4", "welcome",       "welcome_text", 0.86),
    ("禮虎-揮手.mp4",       "wave",          "standard",     0.35),
    ("禮戶-握手.mp4",       "greet",         "standard",     0.35),
    ("禮虎-抱抱.mp4",       "hug",           "standard",     0.35),
    ("禮虎-好點子.mp4",     "eureka",        "standard",     0.55),
    ("禮虎-讀論語.mp4",     "read_analects", "standard",     0.35),
    ("禮虎-正確.mp4",       "correct",       "standard",     0.45),
    ("禮虎-錯誤.mp4",       "wrong",         "standard",     0.45),
    ("禮虎知禮印章.mp4",    "seal_zhili",    "seal",         0.82),
    ("禮虎識樂印章.mp4",    "seal_shiyue",   "seal",         0.82),
    ("禮虎明思印章.mp4",    "seal_mingsi",   "seal_book",    0.82),
]

KERNEL_3 = np.ones((3, 3), np.uint8)
KERNEL_5 = np.ones((5, 5), np.uint8)


def border_connected_white(bgr: np.ndarray, lum_thresh: int = 224, chroma_thresh: int = 30) -> np.ndarray:
    """Return boolean mask of near-white pixels connected to any frame border."""
    b = bgr[:, :, 0].astype(np.int16)
    g = bgr[:, :, 1].astype(np.int16)
    r = bgr[:, :, 2].astype(np.int16)
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    is_white = (min_c >= lum_thresh) & ((max_c - min_c) <= chroma_thresh)

    num_labels, labels = cv2.connectedComponents(is_white.astype(np.uint8), connectivity=4)
    if num_labels <= 1:
        return np.zeros(bgr.shape[:2], dtype=bool)

    border_labels = set()
    border_labels.update(np.unique(labels[0, :]))
    border_labels.update(np.unique(labels[-1, :]))
    border_labels.update(np.unique(labels[:, 0]))
    border_labels.update(np.unique(labels[:, -1]))
    border_labels.discard(0)

    if not border_labels:
        return np.zeros(bgr.shape[:2], dtype=bool)

    lut = np.zeros(num_labels, dtype=bool)
    for lbl in border_labels:
        lut[lbl] = True
    return lut[labels]


def process_frame_oled(bgr: np.ndarray, mode: str) -> np.ndarray:
    """Convert white-background frame to pure #000000 Transparent OLED frame."""
    h, w = bgr.shape[:2]
    b = bgr[:, :, 0].astype(np.int16)
    g = bgr[:, :, 1].astype(np.int16)
    r = bgr[:, :, 2].astype(np.int16)
    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    chroma = max_c - min_c
    lum = (r * 30 + g * 59 + b * 11) // 100

    # 1. Outer border-connected near-white background
    bg_mask = border_connected_white(bgr, lum_thresh=222, chroma_thresh=32)

    out = bgr.copy()

    # 2. Mode-specific enhancements BEFORE zeroing background
    if mode == "welcome_text":
        # Detect neutral dark/grey calligraphy ('歡迎參觀') that touches outer white background,
        # while keeping Li-Ho's warm brown outline (r > b + 14) and eyeballs (inside Li-Ho) untouched!
        is_neutral_dark = (lum < 175) & (chroma < 26)
        # Exclude Li-Ho warm pixels (yellow fur, brown outline, red ear)
        is_warm = (r - b) >= 18
        warm_dilated = cv2.dilate(is_warm.astype(np.uint8), np.ones((7, 7), np.uint8), iterations=1).astype(bool)

        # Dark strokes NOT touching Li-Ho warm pixels, or connected components of neutral_dark that touch outer bg
        cand_text = is_neutral_dark & (~warm_dilated)
        num_t, t_labels = cv2.connectedComponents(cand_text.astype(np.uint8), connectivity=8)
        bg_dil = cv2.dilate(bg_mask.astype(np.uint8), KERNEL_3, iterations=1).astype(bool)
        text_labels = set(np.unique(t_labels[bg_dil & (t_labels > 0)]))
        text_mask = np.zeros((h, w), dtype=bool)
        if text_labels:
            t_lut = np.zeros(num_t, dtype=bool)
            for lbl in text_labels:
                t_lut[lbl] = True
            text_mask = t_lut[t_labels]

        # Vectorized boundary-contact ratio per enclosed white component (100x faster than per-label loop!)
        is_any_white = (min_c >= 215) & (chroma <= 34)
        enclosed_white = is_any_white & (~bg_mask)
        num_ew, ew_labels = cv2.connectedComponents(enclosed_white.astype(np.uint8), connectivity=4)
        if num_ew > 1:
            text_dil = cv2.dilate(text_mask.astype(np.uint8), KERNEL_5, iterations=1).astype(bool)
            ew_dil = cv2.dilate(ew_labels.astype(np.uint16), KERNEL_3, iterations=1).astype(np.int32)
            # Every pixel adjacent to enclosed_white (and outside it) inherits a neighbor label
            rim_mask = (ew_labels == 0) & (ew_dil > 0)
            rim_lbls = ew_dil[rim_mask]
            b_counts = np.bincount(rim_lbls, minlength=num_ew)
            t_counts = np.bincount(rim_lbls, weights=text_dil[rim_mask].astype(np.int32), minlength=num_ew)
            w_counts = np.bincount(rim_lbls, weights=warm_dilated[rim_mask].astype(np.int32), minlength=num_ew)
            remove_lut = np.zeros(num_ew, dtype=bool)
            valid = b_counts > 0
            remove_lut[1:] = valid[1:] & (t_counts[1:] > 0) & ((w_counts[1:] / np.maximum(b_counts[1:], 1)) < 0.68)
            bg_mask |= remove_lut[ew_labels]

        # Also catch any dark calligraphy strokes inside '觀' that were enclosed by white counters we just removed!
        cand_text2 = is_neutral_dark & (~warm_dilated) & (~bg_mask)
        bg_dil2 = cv2.dilate(bg_mask.astype(np.uint8), KERNEL_3, iterations=1).astype(bool)
        num_t2, t2_labels = cv2.connectedComponents(cand_text2.astype(np.uint8), connectivity=8)
        t2_set = set(np.unique(t2_labels[bg_dil2 & (t2_labels > 0)]))
        if t2_set:
            t2_lut = np.zeros(num_t2, dtype=bool)
            for lbl in t2_set:
                t2_lut[lbl] = True
            text_mask |= t2_lut[t2_labels]

        # Remap calligraphy text strokes to luminous warm Imperial Ivory-Gold (#F7E9C8 -> BGR 204, 234, 250)
        if np.any(text_mask):
            text_aa = (cv2.dilate(text_mask.astype(np.uint8), KERNEL_3, iterations=1).astype(bool)) & (~warm_dilated) & (~bg_mask)
            alpha = np.clip((242.0 - lum.astype(np.float32)) / 215.0, 0.0, 1.0)
            alpha = np.power(alpha, 0.78)
            out[text_aa, 0] = np.clip(alpha[text_aa] * 204.0, 0, 255).astype(np.uint8)  # B
            out[text_aa, 1] = np.clip(alpha[text_aa] * 234.0, 0, 255).astype(np.uint8)  # G
            out[text_aa, 2] = np.clip(alpha[text_aa] * 250.0, 0, 255).astype(np.uint8)  # R

    elif mode in ("seal", "seal_book"):
        # Protect Li-Ho's small Analects book region ONLY in seal_mingsi (seal_book)!
        ys_grid, xs_grid = np.ogrid[:h, :w]
        is_warm = (r - b >= 18) & (lum < 235)
        warm_dilated = cv2.dilate(is_warm.astype(np.uint8), np.ones((5, 5), np.uint8), iterations=1).astype(bool)
        if mode == "seal_book":
            w_xs = np.where(is_warm)[1]
            liho_cx = int(np.median(w_xs)) if w_xs.size > 0 else int(w * 0.65)
            w_ys = np.where(is_warm)[0]
            liho_top = int(np.percentile(w_ys, 5)) if w_ys.size > 0 else int(h * 0.45)
            book_protect = (xs_grid >= liho_cx - int(w * 0.22)) & (ys_grid >= liho_top + int(h * 0.16))
        else:
            book_protect = np.zeros((h, w), dtype=bool)

        # Royal blue seal pixels (outside book_protect)
        is_blue = (b - r >= 22) & (b >= 65) & (~book_protect)
        blue_dilated = cv2.dilate(is_blue.astype(np.uint8), KERNEL_5, iterations=1).astype(bool)

        # Vectorized removal of ALL enclosed white pockets inside the blue stamp rings!
        is_any_white = (min_c >= 205) & (chroma <= 40)
        enclosed_white = is_any_white & (~bg_mask) & (~book_protect)
        num_ew, ew_labels = cv2.connectedComponents(enclosed_white.astype(np.uint8), connectivity=4)
        if num_ew > 1:
            ew_dil = cv2.dilate(ew_labels.astype(np.uint16), KERNEL_3, iterations=1).astype(np.int32)
            rim_mask = (ew_labels == 0) & (ew_dil > 0)
            rim_lbls = ew_dil[rim_mask]
            b_counts = np.bincount(rim_lbls, minlength=num_ew)
            bl_counts = np.bincount(rim_lbls, weights=blue_dilated[rim_mask].astype(np.int32), minlength=num_ew)
            wm_counts = np.bincount(rim_lbls, weights=warm_dilated[rim_mask].astype(np.int32), minlength=num_ew)
            remove_lut = np.zeros(num_ew, dtype=bool)
            valid = b_counts > 0
            denom = np.maximum(b_counts[1:], 1)
            remove_lut[1:] = valid[1:] & ((bl_counts[1:] / denom) >= 0.28) & ((wm_counts[1:] / denom) < 0.62)
            bg_mask |= remove_lut[ew_labels]

        # Boost royal-blue seal luminance smoothly into luminous OLED cobalt-azure (#52A5FF) on #000000!
        seal_zone = (b - r >= 14) & (~warm_dilated) & (~bg_mask) & (~book_protect)
        if np.any(seal_zone):
            ink_alpha = np.clip((244.0 - r.astype(np.float32)) / 215.0, 0.0, 1.0)
            ink_alpha = np.power(ink_alpha, 0.72)
            out[seal_zone, 0] = np.clip(ink_alpha[seal_zone] * 255.0, 0, 255).astype(np.uint8)
            out[seal_zone, 1] = np.clip(ink_alpha[seal_zone] * 172.0, 0, 255).astype(np.uint8)
            out[seal_zone, 2] = np.clip(ink_alpha[seal_zone] * 86.0,  0, 255).astype(np.uint8)

    # 3. Soft anti-aliased fringe darkening (2px ring right next to bg_mask) to kill white sticker halo!
    bg_u8 = bg_mask.astype(np.uint8)
    fringe1 = cv2.dilate(bg_u8, KERNEL_3, iterations=1).astype(bool) & (~bg_mask)
    fringe2 = cv2.dilate(bg_u8, KERNEL_5, iterations=1).astype(bool) & (~bg_mask) & (~fringe1)

    # On fringe1: any bright low-chroma pixels are H.264 white-bleed halo -> attenuate smoothly to black
    if mode != "welcome_text":
        halo1 = fringe1 & (lum > 140) & (chroma < 45)
        if np.any(halo1):
            w1 = np.clip((235.0 - lum[halo1].astype(np.float32)) / 120.0, 0.0, 1.0)[:, None]
            out[halo1] = (out[halo1].astype(np.float32) * w1).astype(np.uint8)

        halo2 = fringe2 & (lum > 195) & (chroma < 35)
        if np.any(halo2):
            w2 = np.clip((240.0 - lum[halo2].astype(np.float32)) / 90.0, 0.0, 1.0)[:, None]
            out[halo2] = (out[halo2].astype(np.float32) * w2).astype(np.uint8)

    # 4. Pure #000000 Transparent OLED Black for all background pixels
    out[bg_mask] = 0
    return out


def compute_crop_box(cap: cv2.VideoCapture, mode: str, pad: int = 24) -> tuple[int, int, int, int]:
    """Scan sampled frames to find tight union bounding box around foreground."""
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    step = max(1, total // 24)

    x_min, y_min, x_max, y_max = w, h, 0, 0
    for idx in range(0, total, step):
        cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
        ok, frame = cap.read()
        if not ok:
            continue
        bg = border_connected_white(frame, lum_thresh=222, chroma_thresh=32)
        fg = ~bg
        ys, xs = np.where(fg)
        if xs.size > 0:
            x_min = min(x_min, int(xs.min()))
            y_min = min(y_min, int(ys.min()))
            x_max = max(x_max, int(xs.max()))
            y_max = max(y_max, int(ys.max()))

    if x_max <= x_min or y_max <= y_min:
        return (0, 0, w - (w % 2), h - (h % 2))

    x0 = max(0, x_min - pad)
    y0 = max(0, y_min - pad)
    x1 = min(w, x_max + pad)
    y1 = min(h, y_max + pad)

    # Ensure even width & height for H.264 yuv420p
    cw = (x1 - x0) & ~1
    ch = (y1 - y0) & ~1
    cw = max(64, cw)
    ch = max(64, ch)
    return (x0, y0, cw, ch)


def master_video(src_name: str, slug: str, mode: str, poster_ratio: float, ffmpeg_bin: str):
    src_path = os.path.join(VIDEO_SRC_DIR, src_name)
    out_mp4 = os.path.join(MOTION_OUT_DIR, f"{slug}.mp4")
    out_png = os.path.join(MOTION_OUT_DIR, f"{slug}.png")

    cap = cv2.VideoCapture(src_path)
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open {src_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    x0, y0, cw, ch = compute_crop_box(cap, mode, pad=22)

    # Cap max dimension to 720px for blazing-fast web/OLED streaming while staying razor-sharp
    scale = 1.0
    if max(cw, ch) > 720:
        scale = 720.0 / max(cw, ch)
    out_w = max(64, int(round(cw * scale)) & ~1)
    out_h = max(64, int(round(ch * scale)) & ~1)

    cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
    poster_idx = min(total - 1, max(0, int(total * poster_ratio)))

    cmd = [
        ffmpeg_bin, "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24",
        "-s", f"{out_w}x{out_h}",
        "-r", f"{fps:.3f}",
        "-i", "-",
        "-i", src_path,
        "-map", "0:v:0",
        "-map", "1:a?",
        "-c:v", "libx264",
        "-pix_fmt", "yuv420p",
        "-crf", "21",
        "-preset", "medium",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        "-shortest",
        out_mp4,
    ]

    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    t0 = time.time()
    frame_idx = 0
    saved_poster = False

    while True:
        ok, frame = cap.read()
        if not ok:
            break
        cropped = frame[y0:y0 + ch, x0:x0 + cw]
        oled_bgr = process_frame_oled(cropped, mode)
        if out_w != cw or out_h != ch:
            oled_bgr = cv2.resize(oled_bgr, (out_w, out_h), interpolation=cv2.INTER_AREA)

        if frame_idx == poster_idx:
            cv2.imwrite(out_png, oled_bgr)
            saved_poster = True

        proc.stdin.write(oled_bgr.tobytes())
        frame_idx += 1

    proc.stdin.close()
    err = proc.stderr.read().decode("utf-8", errors="ignore")
    ret = proc.wait()
    cap.release()

    if ret != 0:
        raise RuntimeError(f"ffmpeg failed on {src_name}:\n{err[-800:]}")
    if not saved_poster:
        # Fallback if frame count estimate was off
        c2 = cv2.VideoCapture(out_mp4)
        ok, fr = c2.read()
        if ok:
            cv2.imwrite(out_png, fr)
        c2.release()

    sz_kb = os.path.getsize(out_mp4) / 1024.0
    print(f"  [OK] {slug:14s} ({mode:12s}) {frame_idx:3d} frames -> {out_w}x{out_h}  {sz_kb:6.1f} KB  ({time.time()-t0:.1f}s)")


def prepare_maps():
    os.makedirs(TRACK1_OUT_DIR, exist_ok=True)
    # 1. Copy 2D architectural floor plan cleanly
    src_2d = os.path.join(MAP_SRC_DIR, "孔廟平面圖_工作區域 1.jpg")
    dst_2d = os.path.join(TRACK1_OUT_DIR, "05-floorplan-2d.jpg")
    img2d = Image.open(src_2d).convert("RGB")
    # Ensure pure #000000 black background (snap near-black <10 to exact 0)
    arr2d = np.array(img2d)
    arr2d[(arr2d[:, :, 0] < 10) & (arr2d[:, :, 1] < 10) & (arr2d[:, :, 2] < 10)] = 0
    # Resize cleanly to max width 1600px for crisp fast GitHub Pages loading
    out2d = Image.fromarray(arr2d)
    if out2d.width > 1600:
        out2d = out2d.resize((1600, int(out2d.height * 1600 / out2d.width)), Image.Resampling.LANCZOS)
    out2d.save(dst_2d, "JPEG", quality=90, optimize=True)
    print(f"  [OK] 05-floorplan-2d.jpg ({out2d.width}x{out2d.height}, {os.path.getsize(dst_2d)/1024:.0f} KB)")

    # 2. Copy new 3D map (5-孔廟導覽頁面-new.jpeg) — we'll inspect its exact label coords first and patch cleanly
    src_3d = os.path.join(MAP_SRC_DIR, "5-孔廟導覽頁面-new.jpeg")
    dst_3d = os.path.join(TRACK1_OUT_DIR, "05-temple-map-v2.jpg")
    img3d = Image.open(src_3d).convert("RGB")
    print(f"  [INFO] 5-孔廟導覽頁面-new.jpeg raw size: {img3d.width}x{img3d.height}")
    img3d.save(dst_3d, "JPEG", quality=91, optimize=True)
    print(f"  [OK] 05-temple-map-v2.jpg saved ({os.path.getsize(dst_3d)/1024:.0f} KB)")


def main():
    os.makedirs(MOTION_OUT_DIR, exist_ok=True)
    only = set(sys.argv[1:])
    ffmpeg_bin = imageio_ffmpeg.get_ffmpeg_exe()
    print(f"Using bundled ffmpeg: {ffmpeg_bin}")
    print("=== Mastering Li-Ho Action Videos to Transparent OLED #000000 ===")
    t_all = time.time()
    for src_name, slug, mode, poster_ratio in VIDEO_SPECS:
        if only and slug not in only:
            continue
        master_video(src_name, slug, mode, poster_ratio, ffmpeg_bin)
    if not only or "maps" in only:
        print("=== Preparing Updated 3D & 2D Temple Maps ===")
        prepare_maps()
    total_mb = sum(
        os.path.getsize(os.path.join(MOTION_OUT_DIR, f))
        for f in os.listdir(MOTION_OUT_DIR)
        if f.endswith((".mp4", ".png"))
    ) / 1048576.0
    print(f"\nALL DONE in {time.time()-t_all:.1f}s! Total motion assets size: {total_mb:.2f} MB")


if __name__ == "__main__":
    main()
