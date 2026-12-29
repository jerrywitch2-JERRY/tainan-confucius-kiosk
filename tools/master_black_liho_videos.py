#!/usr/bin/env python3
"""
v9.5 Native Black-Background (1080x1080) Transparent OLED Mastering Pipeline
- Zero white-keying or fringe erosion: preserves 100% of original rendered
  anti-aliased contours, white eyes, luminous white calligraphy, and royal-blue seals.
- Clamps tiny H.264 compression noise (RGB <= 6) to exact #000000 Transparent OLED black.
- Unifies mixed yuvj420p(pc) / yuv420p(tv) inputs into standard web/hardware-safe
  H.264 High yuv420p (bt709, +faststart) at full 1080x1080 HD resolution.
- Applies a subtle +22px horizontal centering offset on 'wave' only so Li-Ho's torso
  sits at exact 50.0% dead-center in State 3 & State 4.
- Extracts crisp pure-black peak-pose PNG poster frames for zero-flash first paint.
"""

import os
import subprocess
import sys
import time
import cv2
import numpy as np
import imageio_ffmpeg

BASE_SRC = "/Volumes/WUWU/２０２６new works/20261102孔廟專案/20261214孔廟互動屏幕"
VIDEO_SRC_DIR = os.path.join(BASE_SRC, "禮虎動畫黑底1080x1080_4秒精華版")
PROJ_DIR = os.path.join(BASE_SRC, "tainan-confucius-kiosk")
MOTION_OUT_DIR = os.path.join(PROJ_DIR, "assets", "liho", "motion")

# (source_filename, slug, poster_ratio, x_shift_px, max_frames, keep_audio)
VIDEO_SPECS = [
    ("禮虎歡迎參觀-黑.mp4", "welcome",          0.82,    0, None, True),
    ("禮虎揮揮手-黑.mp4",   "wave",             0.45,   22, None, True),
    ("禮虎握手-黑.mp4",     "greet",            0.50,    0, None, True),
    ("禮虎抱抱-黑.mp4",     "hug",              0.55,    0, None, True),
    ("禮虎靈感來了-黑.mp4", "eureka",           0.65,    0, None, True),
    ("禮虎閱讀論語-黑.mp4", "read_analects",    0.50,    0, None, True),
    ("禮虎手舉圈圈-黑.mp4", "correct",          0.60,    0, None, True),
    ("禮虎手舉叉叉-黑.mp4", "wrong",            0.60,    0, None, True),
    ("禮虎知禮印章-黑.mp4", "seal_zhili",       0.88,    0, None, True),
    ("禮虎識樂印章-黑.mp4", "seal_shiyue",      0.88,    0, None, True),
    ("禮虎明思印章-黑.mp4", "seal_mingsi",      0.96,    0, None, True),
    # v10.1 Pre-stamp centered pure-action loops for Track 2 Stage 1 & Stage 2 briefings
    ("禮虎知禮印章-黑.mp4", "bow_loop",         0.48, -158,   52, False),
    ("禮虎識樂印章-黑.mp4", "bell_strike_loop", 0.35, -118,   52, False),
]

BLACK_FLOOR = 6  # Clamp near-black codec noise (0..6) to exact #000000


def clean_black_frame(bgr: np.ndarray, x_shift: int = 0) -> np.ndarray:
    """Snap near-black codec floor to exact #000000 and optionally recenter horizontally."""
    out = bgr
    if x_shift != 0:
        h, w = out.shape[:2]
        shifted = np.zeros_like(out)
        if x_shift > 0:
            shifted[:, x_shift:] = out[:, :w - x_shift]
        else:
            s = -x_shift
            shifted[:, :w - s] = out[:, s:]
        out = shifted
    else:
        out = out.copy()

    # Pure OLED black floor clamp without touching any anti-aliased edge > 6
    near_black = (out[:, :, 0] <= BLACK_FLOOR) & (out[:, :, 1] <= BLACK_FLOOR) & (out[:, :, 2] <= BLACK_FLOOR)
    out[near_black] = 0
    return out


def master_clip(
    src_name: str,
    slug: str,
    poster_ratio: float,
    x_shift: int,
    max_frames: int | None,
    keep_audio: bool,
    ffmpeg_bin: str,
) -> None:
    src_path = os.path.join(VIDEO_SRC_DIR, src_name)
    out_mp4 = os.path.join(MOTION_OUT_DIR, f"{slug}.mp4")
    out_png = os.path.join(MOTION_OUT_DIR, f"{slug}.png")

    if not os.path.exists(src_path):
        raise FileNotFoundError(f"Missing source video: {src_path}")

    cap = cv2.VideoCapture(src_path)
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {src_path}")

    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    raw_total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    total = min(raw_total, max_frames) if max_frames else raw_total
    poster_idx = min(max(0, total - 1), int(round(total * poster_ratio)))

    cmd = [
        ffmpeg_bin, "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24",
        "-s", f"{w}x{h}",
        "-r", f"{fps:.3f}",
        "-i", "-",
    ]
    if keep_audio:
        cmd += ["-i", src_path, "-map", "0:v:0", "-map", "1:a?"]
    else:
        cmd += ["-map", "0:v:0", "-an"]
    cmd += [
        "-c:v", "libx264",
        "-profile:v", "high",
        "-pix_fmt", "yuv420p",
        "-color_range", "tv",
        "-colorspace", "bt709",
        "-color_primaries", "bt709",
        "-color_trc", "bt709",
        "-crf", "20",
        "-preset", "medium",
    ]
    if keep_audio:
        cmd += ["-c:a", "aac", "-b:a", "128k", "-shortest"]
    cmd += ["-movflags", "+faststart", out_mp4]

    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)
    t0 = time.time()
    idx = 0
    saved_poster = False

    while True:
        if max_frames is not None and idx >= max_frames:
            break
        ok, frame = cap.read()
        if not ok:
            break
        cleaned = clean_black_frame(frame, x_shift=x_shift)
        if idx == poster_idx:
            cv2.imwrite(out_png, cleaned, [cv2.IMWRITE_PNG_COMPRESSION, 9])
            saved_poster = True
        proc.stdin.write(cleaned.tobytes())
        idx += 1

    proc.stdin.close()
    err = proc.stderr.read().decode("utf-8", errors="ignore")
    ret = proc.wait()
    cap.release()

    if ret != 0:
        raise RuntimeError(f"ffmpeg failed on {src_name}:\n{err[-800:]}")

    if not saved_poster:
        c2 = cv2.VideoCapture(out_mp4)
        ok, fr = c2.read()
        if ok:
            cv2.imwrite(out_png, clean_black_frame(fr), [cv2.IMWRITE_PNG_COMPRESSION, 9])
        c2.release()

    # Verify decoded output corners are pure #000000
    vcap = cv2.VideoCapture(out_mp4)
    vcap.set(cv2.CAP_PROP_POS_FRAMES, min(max(0, idx - 1), poster_idx))
    ok, vfr = vcap.read()
    vcap.release()
    corner_max = -1
    if ok:
        corners = np.concatenate([
            vfr[:12, :12].reshape(-1, 3),
            vfr[:12, -12:].reshape(-1, 3),
            vfr[-12:, :12].reshape(-1, 3),
            vfr[-12:, -12:].reshape(-1, 3),
        ])
        corner_max = int(corners.max())

    mp4_kb = os.path.getsize(out_mp4) / 1024.0
    png_kb = os.path.getsize(out_png) / 1024.0
    print(f"  [OK] {slug:14s} {w}x{h} {idx:3d}f ({idx/fps:.2f}s) | mp4={mp4_kb:6.1f}KB png={png_kb:5.1f}KB | corner_max={corner_max} ({time.time()-t0:.1f}s)")


def main():
    os.makedirs(MOTION_OUT_DIR, exist_ok=True)
    only = set(sys.argv[1:])
    ffmpeg_bin = imageio_ffmpeg.get_ffmpeg_exe()
    print(f"Using bundled ffmpeg: {ffmpeg_bin}")
    print("=== v9.5 Native Black-Background 1080x1080 OLED Mastering ===")
    t_all = time.time()
    for src_name, slug, poster_ratio, x_shift, max_frames, keep_audio in VIDEO_SPECS:
        if only and slug not in only:
            continue
        master_clip(src_name, slug, poster_ratio, x_shift, max_frames, keep_audio, ffmpeg_bin)

    total_mb = sum(
        os.path.getsize(os.path.join(MOTION_OUT_DIR, f))
        for f in os.listdir(MOTION_OUT_DIR)
        if f.endswith((".mp4", ".png")) and not f.startswith("._")
    ) / 1048576.0
    print(f"\nALL DONE in {time.time()-t_all:.1f}s! Total motion assets size: {total_mb:.2f} MB")


if __name__ == "__main__":
    main()
