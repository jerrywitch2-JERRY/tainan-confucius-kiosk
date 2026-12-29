#!/usr/bin/env python3
"""
v10.2 S2 Li-Ho Welcome Zero-Distortion 2D Lip-Sync Tracker & 4-Language Envelope Extractor
- Tracks the exact lower-lip anchor right underneath Li-Ho's 3 white upper teeth across all 192 frames
  of assets/liho/motion/welcome.mp4 (1080x1080, 24fps).
- Distinguishes walking 3/4 left profile ('side') vs front-facing greeting ('front').
- Extracts smooth 24fps RMS speech-openness envelopes for all 4 languages (zh-TW, en, ja, ko)
  from assets/audio/lines/[lang/]s2_intro.m4a.
- Writes compact assets/liho/motion/welcome_lipsync.json + a visual alignment proof sheet in scratch.
"""

import json
import os
import subprocess
import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw

PROJ = "/Volumes/WUWU/２０２６new works/20261102孔廟專案/20261214孔廟互動屏幕/tainan-confucius-kiosk"
VID_PATH = os.path.join(PROJ, "assets", "liho", "motion", "welcome.mp4")
AUDIO_DIR = os.path.join(PROJ, "assets", "audio", "lines")
OUT_JSON = os.path.join(PROJ, "assets", "liho", "motion", "welcome_lipsync.json")
PROOF_PNG = "/Users/jerrywu/.gemini/antigravity/brain/9ae5b418-643b-4b71-89c2-bf5ed0a1b4de/scratch/s2_lipsync_proof.png"


def extract_audio_envelope(m4a_path: str, fps: float = 24.0) -> list[float]:
    """Decode .m4a -> 16kHz mono s16le PCM via bundled ffmpeg and compute smooth 24fps openness 0..1."""
    sr = 16000
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    raw = subprocess.check_output(
        [ff, "-v", "error", "-i", m4a_path, "-ac", "1", "-ar", str(sr), "-f", "s16le", "pipe:1"],
    )
    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    hop = int(round(sr / fps))
    win = int(round(sr / fps * 1.35))
    rms_list = []
    for start in range(0, len(samples), hop):
        seg = samples[start : start + win]
        if seg.size == 0:
            break
        rms_list.append(float(np.sqrt(np.mean(seg * seg))))

    arr = np.array(rms_list, dtype=np.float32)
    if arr.size == 0:
        return []

    # Robust normalization: silence floor -> 0.0, 92nd percentile active speech -> 1.0
    p92 = float(np.percentile(arr, 92)) or 0.1
    noise_floor = max(0.012, p92 * 0.14)
    norm = np.clip((arr - noise_floor) / max(p92 - noise_floor, 1e-4), 0.0, 1.0)
    # Gentle power curve for lively natural syllable articulation
    norm = np.power(norm, 0.72)

    # Smooth slightly (attack fast, release gentle) so mouth doesn't jitter at 24Hz
    smooth = np.zeros_like(norm)
    prev = 0.0
    for i, v in enumerate(norm):
        v_f = float(v)
        if v_f > prev:
            prev = prev * 0.25 + v_f * 0.75  # snappy open on syllable onset
        else:
            prev = prev * 0.48 + v_f * 0.52  # natural close on pause
        smooth[i] = 0.0 if prev < 0.09 else min(1.0, prev)

    return [round(float(x), 3) for x in smooth]


def track_mouth_frame(bgr: np.ndarray, frame_idx: int) -> dict | None:
    """Detect Li-Ho's 3 white upper teeth and chin floor inside head ROI."""
    h, w = bgr.shape[:2]
    b = bgr[:, :, 0].astype(np.int16)
    g = bgr[:, :, 1].astype(np.int16)
    r = bgr[:, :, 2].astype(np.int16)

    # 1. Tiger golden-yellow fur (excludes pure white text '歡迎參觀'!)
    yellow = (r - b > 65) & (g > 125) & (r > 155)
    ys, xs = np.where(yellow)
    if xs.size < 400:
        return None

    y_top = int(np.percentile(ys, 0.5))
    y_bot = int(np.percentile(ys, 99.5))
    body_h = y_bot - y_top
    if body_h < 250:
        return None

    # Head region = upper 44% of tiger body
    head_y0 = max(0, y_top - 12)
    head_y1 = min(h, y_top + int(body_h * 0.44))
    head_yellow = yellow[head_y0:head_y1, :]
    hys, hxs = np.where(head_yellow)
    if hxs.size < 200:
        return None
    hx0 = int(np.percentile(hxs, 1))
    hx1 = int(np.percentile(hxs, 99))
    head_w = hx1 - hx0
    head_h = head_y1 - head_y0
    head_cx = 0.5 * (hx0 + hx1)

    # Detect pose orientation: red inner-ear dots (2 ears wide apart & symmetric => front; 1 ear on right => side_left)
    # Also frames >= 92 are full front greeting; frames <= 86 are 3/4 left walking!
    # Let's detect from actual pure-white teeth blobs inside the lower-middle face band!
    # Mouth band: y in [y_top + 0.25*body_h .. y_top + 0.39*body_h], x inside head_x
    my0 = y_top + int(body_h * 0.255)
    my1 = y_top + int(body_h * 0.375)
    mx0 = max(0, hx0 + int(head_w * 0.04))
    mx1 = min(w, hx1 - int(head_w * 0.04))

    roi_b = b[my0:my1, mx0:mx1]
    roi_g = g[my0:my1, mx0:mx1]
    roi_r = r[my0:my1, mx0:mx1]

    # Pure white teeth (bright neutral white, distinct from cream belly below body_h*0.44)
    is_white = (roi_r >= 225) & (roi_g >= 225) & (roi_b >= 220) & ((np.maximum(np.maximum(roi_r, roi_g), roi_b) - np.minimum(np.minimum(roi_r, roi_g), roi_b)) <= 32)
    num_lbl, labels, stats, centroids = cv2.connectedComponentsWithStats(is_white.astype(np.uint8), connectivity=8)

    teeth = []
    for lbl in range(1, num_lbl):
        area = int(stats[lbl, cv2.CC_STAT_AREA])
        tw = int(stats[lbl, cv2.CC_STAT_WIDTH])
        th = int(stats[lbl, cv2.CC_STAT_HEIGHT])
        tx = int(stats[lbl, cv2.CC_STAT_LEFT]) + mx0
        ty = int(stats[lbl, cv2.CC_STAT_TOP]) + my0
        # Teeth are small compact blobs (area 40..1400 px, height 8..44 px, width 8..48 px)
        if 35 <= area <= 1500 and 7 <= th <= 46 and 7 <= tw <= 52:
            # Verify surrounded by tiger warm yellow/brown (not outer white '歡迎參觀' calligraphy!)
            pad = 10
            py0, py1 = max(0, ty - pad), min(h, ty + th + pad)
            px0, px1 = max(0, tx - pad), min(w, tx + tw + pad)
            warm_around = int(yellow[py0:py1, px0:px1].sum())
            if warm_around > 60:
                teeth.append({
                    "cx": float(centroids[lbl][0]) + mx0,
                    "cy": float(centroids[lbl][1]) + my0,
                    "x0": tx,
                    "x1": tx + tw,
                    "y0": ty,
                    "y1": ty + th,
                    "area": area,
                })

    # Keep up to 3 largest teeth sorted left-to-right
    teeth.sort(key=lambda t: t["area"], reverse=True)
    teeth = teeth[:3]
    teeth.sort(key=lambda t: t["cx"])

    if len(teeth) < 2:
        return None

    # Compute mouth anchor right along the bottom edge of the 3 teeth!
    left_x = teeth[0]["x0"]
    right_x = teeth[-1]["x1"]
    span_w = max(40.0, float(right_x - left_x))
    mouth_cx = 0.5 * (left_x + right_x)
    # Bottom edge of the center/lowest teeth so our drawn mouth opens RIGHT UNDERNEATH all 3 teeth!
    teeth_bot_y = float(np.mean([t["y1"] for t in teeth]))
    # Estimate orientation: in side_left profile, mouth_cx is noticeably left of head_cx
    rel_x = (mouth_cx - head_cx) / max(head_w, 1.0)
    mode = "front" if (frame_idx >= 90 or rel_x > -0.05) else "side"

    # Measure brown chin floor below teeth_bot_y along mouth_cx so mouth NEVER crosses chin outline!
    chin_y = teeth_bot_y + 38.0
    col_x0 = max(0, int(mouth_cx - 12))
    col_x1 = min(w, int(mouth_cx + 12))
    for scan_y in range(int(teeth_bot_y + 10), min(h, int(teeth_bot_y + 72))):
        # Dark brown chin outline: r < 110, g < 95, b < 85
        row_r = r[scan_y, col_x0:col_x1]
        row_g = g[scan_y, col_x0:col_x1]
        row_b = b[scan_y, col_x0:col_x1]
        dark_brown = ((row_r < 115) & (row_g < 100) & (row_b < 90)).mean()
        if dark_brown >= 0.45:
            chin_y = float(scan_y)
            break

    avail_h = max(16.0, min(42.0, chin_y - teeth_bot_y - 3.0))
    return {
        "f": frame_idx,
        "x": round(mouth_cx, 1),
        "y": round(teeth_bot_y, 1),
        "w": round(span_w, 1),
        "h": round(avail_h, 1),
        "mode": mode,
        "nTeeth": len(teeth),
    }


def smooth_tracks(tracks: list[dict | None]) -> list[dict]:
    """Interpolate any missing frames and apply gentle rolling smoothing within each pose mode."""
    n = len(tracks)
    # Fill None by nearest valid neighbor
    valid_idxs = [i for i, t in enumerate(tracks) if t is not None]
    filled = []
    for i in range(n):
        if tracks[i] is not None:
            filled.append(dict(tracks[i]))
        else:
            nearest = min(valid_idxs, key=lambda j: abs(j - i))
            d = dict(tracks[nearest])
            d["f"] = i
            filled.append(d)

    # Lock clean mode boundary (all frames < 90 side, >= 90 front; verify smooth transition)
    for d in filled:
        d["mode"] = "front" if d["f"] >= 90 else "side"

    # Median-clamp outliers & smooth x, y, w, h within each segment (0..89 and 90..n-1)
    for seg_start, seg_end in [(0, 90), (90, n)]:
        if seg_start >= n:
            continue
        seg_end = min(seg_end, n)
        xs = np.array([filled[i]["x"] for i in range(seg_start, seg_end)])
        ys = np.array([filled[i]["y"] for i in range(seg_start, seg_end)])
        ws = np.array([filled[i]["w"] for i in range(seg_start, seg_end)])
        hs = np.array([filled[i]["h"] for i in range(seg_start, seg_end)])

        # Use robust median for w & h per segment so mouth size never breathes erratically
        med_w = float(np.median(ws))
        med_h = float(np.median(hs))

        def rolling_smooth(arr, win=5):
            pad = win // 2
            padded = np.pad(arr, (pad, pad), mode="edge")
            # First median filter to kill 1-frame spikes, then mean filter
            med = np.array([np.median(padded[k : k + win]) for k in range(len(arr))])
            padded2 = np.pad(med, (1, 1), mode="edge")
            return np.array([np.mean(padded2[k : k + 3]) for k in range(len(arr))])

        sx = rolling_smooth(xs, win=5)
        sy = rolling_smooth(ys, win=5)

        for idx, i in enumerate(range(seg_start, seg_end)):
            filled[i]["x"] = round(float(sx[idx]), 1)
            filled[i]["y"] = round(float(sy[idx]), 1)
            filled[i]["w"] = round(med_w, 1)
            filled[i]["h"] = round(med_h, 1)

    return filled


def draw_mouth_pil(im: Image.Image, tr: dict, openness: float) -> Image.Image:
    """Preview exact 2D mouth viseme right below Li-Ho's 3 white teeth (matching frontend canvas renderer)."""
    if openness < 0.08:
        return im
    out = im.copy()
    d = ImageDraw.Draw(out, "RGBA")
    cx, top_y = tr["x"], tr["y"]
    # Keep mouth width slightly narrower than outer teeth span so outer teeth stay framed naturally
    mw = tr["w"] * (0.72 if tr["mode"] == "front" else 0.68) * (0.80 + 0.22 * openness)
    # Distinct 3-stage opening: closed (0) -> half (~11px) -> full cheerful open (~23px, still safely inside jaw!)
    max_open = 24.5 if tr["mode"] == "front" else 22.0
    mh = 6.5 + (max_open - 6.5) * (openness ** 0.95)
    # Shift top edge 1px below teeth bottom so all 3 white teeth sit crisp & untouched on top!
    y0 = top_y - 1.0
    x0 = cx - mw * 0.5
    x1 = cx + mw * 0.5
    y1 = y0 + mh

    # Friendly rounded D-shaped smile cavity opening DOWNWARD from beneath the 3 white teeth
    pts = []
    for k in range(13):
        t = k / 12.0
        px = x0 + mw * t
        arch = -1.8 * np.sin(np.pi * t)
        pts.append((px, y0 + arch))
    for k in range(25):
        ang = (k / 24.0) * np.pi
        px = cx + (mw * 0.5) * np.cos(ang)
        py = y0 + mh * np.sin(ang)
        pts.append((px, py))

    # Warm dark coral-crimson interior + cute coral-pink tongue on open vowels
    d.polygon(pts, fill=(138, 38, 42, 250))

    if openness > 0.42 and mh >= 14:
        tw = mw * 0.54
        th = mh * 0.46
        tx0 = cx - tw * 0.5
        ty0 = y1 - th - 1.5
        d.ellipse([tx0, ty0, tx0 + tw, y1 - 1.5], fill=(228, 114, 108, 248))

    # Hand-drawn matching warm brown outline (#4E443B) along the lower U-lip
    lower_pts = pts[12:]
    d.line(lower_pts, fill=(78, 68, 59, 255), width=5, joint="curve")
    d.line(pts[:13], fill=(78, 68, 59, 200), width=2)
    return out


def main():
    cap = cv2.VideoCapture(VID_PATH)
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    print(f"Tracking {total} frames @ {fps}fps in {VID_PATH} ...")

    raw_tracks = []
    frames_cache = {}
    proof_idxs = [12, 36, 60, 84, 96, 120, 144, 168]

    for i in range(total):
        ok, fr = cap.read()
        if not ok:
            break
        raw_tracks.append(track_mouth_frame(fr, i))
        if i in proof_idxs:
            frames_cache[i] = fr.copy()
    cap.release()

    detected = sum(1 for t in raw_tracks if t is not None)
    print(f"Raw teeth detection succeeded on {detected}/{len(raw_tracks)} frames")
    tracks = smooth_tracks(raw_tracks)

    # Extract 4-language 24fps speech envelopes
    lang_files = {
        "zh-TW": os.path.join(AUDIO_DIR, "s2_intro.m4a"),
        "en": os.path.join(AUDIO_DIR, "en", "s2_intro.m4a"),
        "ja": os.path.join(AUDIO_DIR, "ja", "s2_intro.m4a"),
        "ko": os.path.join(AUDIO_DIR, "ko", "s2_intro.m4a"),
    }
    envelopes = {}
    for lang, ap in lang_files.items():
        env = extract_audio_envelope(ap, fps=fps)
        envelopes[lang] = env
        active_pct = sum(1 for v in env if v > 0.1) / max(len(env), 1) * 100
        print(f"  Envelope [{lang:5s}]: {len(env)} frames ({len(env)/fps:.2f}s), speaking={active_pct:.0f}%")

    # Compact JSON structure
    payload = {
        "version": 102,
        "fps": round(fps, 3),
        "width": 1080,
        "height": 1080,
        # [x, y, w, h, mode_int(0=side, 1=front)]
        "frames": [
            [t["x"], t["y"], t["w"], t["h"], 1 if t["mode"] == "front" else 0]
            for t in tracks
        ],
        "envelopes": envelopes,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, separators=(",", ":"))
    print(f"Saved {OUT_JSON} ({os.path.getsize(OUT_JSON)/1024:.1f} KB)")

    # Render side-by-side visual proof sheet (Row 1 = original, Row 2 = half-open 0.45, Row 3 = open 0.90)
    cell = 210
    sheet = Image.new("RGB", (len(proof_idxs) * cell, 3 * cell), (18, 18, 22))
    open_levels = [0.0, 0.48, 0.92]
    labels = ["ORIG", "HALF", "OPEN"]

    for col, fidx in enumerate(proof_idxs):
        fr = frames_cache[fidx]
        tr = tracks[fidx]
        rgb = Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
        # Crop tightly around Li-Ho's head centered on mouth
        cx, cy = int(tr["x"]), int(tr["y"] - 40)
        half = 165
        x0 = max(0, min(1080 - 2 * half, cx - half))
        y0 = max(0, min(1080 - 2 * half, cy - half))

        for row, op in enumerate(open_levels):
            drawn = draw_mouth_pil(rgb, tr, op)
            crop = drawn.crop((x0, y0, x0 + 2 * half, y0 + 2 * half)).resize((cell, cell), Image.Resampling.LANCZOS)
            dd = ImageDraw.Draw(crop)
            dd.rectangle([0, 0, cell, 20], fill=(22, 22, 26))
            dd.text((5, 4), f"f={fidx:3d} {tr['mode']} {labels[row]}", fill=(255, 225, 145))
            sheet.paste(crop, (col * cell, row * cell))

    sheet.save(PROOF_PNG)
    print(f"Saved visual proof sheet: {PROOF_PNG}")


if __name__ == "__main__":
    main()
