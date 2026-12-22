#!/usr/bin/env python3
"""
臺南孔廟「禮虎 Li-Ho」原廠原音（Neo_子墨_穩健）1:1 Apple Silicon MLX 多語跨語系零樣本聲音復刻工具（v7.0）
- 使用 t2_s1_award.mp3（7.13 秒原廠人聲）作為唯一聲紋母帶
- 直接從 js/core/liho-voice.js 的 LIHO_SCRIPT 自動解析全部 42 句 × 4 語系（zh-TW / en / ja / ko）
- 原生執行於 Apple Silicon GPU（MLX），零回音、咬字清脆自然：
    * zh-TW：ICL 精準聲紋模式（ref_audio + ref_text, lang_code='chinese'）
    * en / ja / ko：跨語系純聲紋嵌入模式（ref_audio, ref_text=None, lang_code='english'|'japanese'|'korean'），
      鎖定原廠 Neo_子墨_穩健 男子中低音聲線，同時保持道地流利的外語發音！
- 支援 --langs en,ja,ko、--only s1_wake,s2_intro、--skip-existing 斷點續傳
"""

import argparse
import json
import pathlib
import re
import subprocess
import time
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "audio" / "lines"
VOICE_JS = ROOT / "js" / "core" / "liho-voice.js"
REF_MP3 = OUT_DIR / "t2_s1_award.mp3"
REF_WAV = pathlib.Path("/tmp/ref_neo_zimo_24k.wav")
REF_TEXT = "哇，這記作揖姿勢真標準，非常有禮貌喔！我們接著去敲敲看大成殿的編鐘吧！"

LANG_CODE_MAP = {
    "zh-TW": "chinese",
    "en": "english",
    "ja": "japanese",
    "ko": "korean",
}


def load_script_from_js() -> dict:
    """Parse LIHO_SCRIPT directly from js/core/liho-voice.js (single source of truth!)."""
    src = VOICE_JS.read_text(encoding="utf-8")
    m = re.search(r"export const LIHO_SCRIPT = \{(.*?)\n\};", src, re.S)
    if not m:
        raise RuntimeError(f"Unable to locate LIHO_SCRIPT in {VOICE_JS}")
    body = m.group(1)
    entries = {}
    block_re = re.compile(r"\n  ([a-z0-9_]+): \{(.*?)\n  \},", re.S)
    for bm in block_re.finditer(body):
        line_id = bm.group(1)
        inner = bm.group(2)
        langs = {}
        for lang_key in ("zh-TW", "en", "ja", "ko"):
            pat = re.compile(
                rf"(?:'{re.escape(lang_key)}'|{re.escape(lang_key)}):\s*'((?:\\'|[^'])*)'"
            )
            lm = pat.search(inner)
            if lm:
                txt = lm.group(1).replace("\\'", "'")
                langs[lang_key] = txt
        if langs:
            entries[line_id] = langs
    if len(entries) < 40:
        raise RuntimeError(f"Expected >= 40 script entries, parsed {len(entries)}")
    return entries


def prepare_reference_wav():
    """Convert official t2_s1_award.mp3 (32kHz mono) -> lossless 24kHz 16-bit mono WAV."""
    if not REF_MP3.exists():
        raise FileNotFoundError(f"找不到原廠參考音檔: {REF_MP3}")
    subprocess.run(
        [
            "/usr/bin/afconvert",
            "-f", "WAVE",
            "-d", "LEI16@24000",
            "-c", "1",
            str(REF_MP3),
            str(REF_WAV),
        ],
        check=True,
    )
    print(f"[Ref] Prepared 24kHz mono WAV: {REF_WAV} ({REF_WAV.stat().st_size} bytes)", flush=True)


def save_audio_to_m4a(audio_np: np.ndarray, sample_rate: int, out_m4a: pathlib.Path):
    import soundfile as sf

    out_m4a.parent.mkdir(parents=True, exist_ok=True)
    audio_np = np.asarray(audio_np, dtype=np.float32).squeeze()
    peak = float(np.max(np.abs(audio_np))) if audio_np.size > 0 else 0.0
    if peak > 1e-5:
        target_peak = 0.84
        if peak > target_peak or peak < 0.35:
            audio_np = audio_np * (target_peak / peak)

    tmp_wav = pathlib.Path(f"/tmp/clone_{out_m4a.parent.name}_{out_m4a.stem}.wav")
    sf.write(str(tmp_wav), audio_np, sample_rate, subtype="PCM_16")
    subprocess.run(
        [
            "/usr/bin/afconvert",
            "-f", "m4af",
            "-d", "aac",
            str(tmp_wav),
            str(out_m4a),
        ],
        check=True,
    )
    tmp_wav.unlink(missing_ok=True)
    return len(audio_np) / float(sample_rate)


def load_cloning_model(preferred_model: str):
    from mlx_audio.tts.utils import load_model

    print(f"[MLX] Loading voice-cloning model: {preferred_model} ...", flush=True)
    model = load_model(preferred_model)
    print(f"[MLX] Successfully loaded: {preferred_model}", flush=True)
    return model, preferred_model


# Phonetic normalization for zh-TW ONLY when feeding Qwen3-TTS so rare traditional
# characters pronounce accurately (on-screen UI stays 100% Traditional Chinese!)
ZH_TTS_PRONUNCIATION_FIXES = [
    ("臺南", "台南"),
    ("全臺", "全台"),
    ("臺灣", "台灣"),
    ("露臺", "露台"),
    ("臺語", "台語"),
    ("鴟鴞", "吃肖"),
    ("敔", "宇"),
    ("籥", "月"),
    ("翟", "迪"),
]


def normalize_tts_text(text: str, lang: str) -> str:
    if lang != "zh-TW":
        return text
    out = text
    for old, new in ZH_TTS_PRONUNCIATION_FIXES:
        out = out.replace(old, new)
    return out


def synthesize_line(model, text: str, lang: str):
    lang_code = LANG_CODE_MAP[lang]
    spoken_text = normalize_tts_text(text, lang)
    # Cross-lingual purity: omit Chinese ref_text for EN/JA/KO so speaker encoder clones
    # Neo_子墨_穩健's baritone timbre cleanly while keeping fluent native foreign pronunciation!
    if lang == "zh-TW":
        kwargs = {
            "text": spoken_text,
            "ref_audio": str(REF_WAV),
            "ref_text": REF_TEXT,
            "lang_code": lang_code,
        }
    else:
        kwargs = {
            "text": spoken_text,
            "ref_audio": str(REF_WAV),
            "ref_text": None,
            "lang_code": lang_code,
        }

    results = list(model.generate(**kwargs))
    chunks = []
    sr = getattr(model, "sample_rate", 24000) or 24000
    for r in results:
        if hasattr(r, "sample_rate") and r.sample_rate:
            sr = int(r.sample_rate)
        arr = np.array(r.audio, dtype=np.float32).squeeze()
        if arr.size > 0:
            chunks.append(arr)
    if not chunks:
        raise RuntimeError(f"Model returned empty audio for [{lang}] {text[:30]}")
    return np.concatenate(chunks), sr


def rel_path_for(lang: str, line_id: str) -> str:
    if lang == "zh-TW":
        return "t2_s1_award.mp3" if line_id == "t2_s1_award" else f"{line_id}.m4a"
    return f"{lang}/{line_id}.m4a"


def update_manifest(model_id: str, lang: str, line_ids: list):
    manifest_path = OUT_DIR / "manifest.json"
    if manifest_path.exists():
        existing = json.loads(manifest_path.read_text(encoding="utf-8"))
    else:
        existing = {}

    files_zh = existing.get("files", {})
    sources_zh = existing.get("sources", {})
    files_by_lang = existing.get("filesByLang", {})
    sources_by_lang = existing.get("sourcesByLang", {})

    if "zh-TW" not in files_by_lang and files_zh:
        files_by_lang["zh-TW"] = dict(files_zh)
        sources_by_lang["zh-TW"] = dict(sources_zh)

    files_by_lang.setdefault(lang, {})
    sources_by_lang.setdefault(lang, {})

    for lid in line_ids:
        rel = rel_path_for(lang, lid)
        src_type = "OFFICIAL_MP3" if (lang == "zh-TW" and lid == "t2_s1_award") else "CLONED_NEO_ZIMO"
        files_by_lang[lang][lid] = rel
        sources_by_lang[lang][lid] = src_type
        if lang == "zh-TW":
            files_zh[lid] = rel
            sources_zh[lid] = src_type

    files_zh["t2_s1_award"] = "t2_s1_award.mp3"
    sources_zh["t2_s1_award"] = "OFFICIAL_MP3"
    files_by_lang.setdefault("zh-TW", {})["t2_s1_award"] = "t2_s1_award.mp3"
    sources_by_lang.setdefault("zh-TW", {})["t2_s1_award"] = "OFFICIAL_MP3"

    total_count = sum(len(v) for v in files_by_lang.values())
    manifest = {
        "voiceProfile": f"四語 1:1 復刻原廠 Neo_子墨_穩健（{model_id}）",
        "note": "t2_s1_award.mp3 為原廠實錄檔；其餘繁體中文、英文、日文、韓文共 167 句為 Apple Silicon MLX 以原廠原音 1:1 跨語系零樣本復刻之離線 AAC 音檔，零回音、原音直出。",
        "files": files_zh,
        "sources": sources_zh,
        "filesByLang": files_by_lang,
        "sourcesByLang": sources_by_lang,
    }
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[Manifest] Updated {manifest_path} ({lang}: {len(files_by_lang[lang])} lines | ALL: {total_count} lines)", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--model",
        default="mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16",
        help="MLX voice-cloning model ID",
    )
    parser.add_argument(
        "--langs",
        default="en,ja,ko",
        help="Comma-separated language codes from zh-TW,en,ja,ko",
    )
    parser.add_argument(
        "--only",
        default="",
        help="Comma-separated lineIds to generate (empty = all 42 lines)",
    )
    parser.add_argument(
        "--skip-existing",
        action="store_true",
        help="Skip lines whose output .m4a already exists and is > 5KB",
    )
    args = parser.parse_args()

    script = load_script_from_js()
    langs = [x.strip() for x in args.langs.split(",") if x.strip() in LANG_CODE_MAP]
    if not langs:
        raise SystemExit("No valid languages specified (choose from zh-TW,en,ja,ko)")

    prepare_reference_wav()
    model, used_model_id = load_cloning_model(args.model)

    t_all = time.time()
    for lang in langs:
        if args.only.strip():
            target_ids = [x.strip() for x in args.only.split(",") if x.strip() in script]
        else:
            target_ids = [lid for lid in script.keys() if not (lang == "zh-TW" and lid == "t2_s1_award")]

        print(f"\n=== Cloning [{lang}] ({len(target_ids)} lines, lang_code={LANG_CODE_MAP[lang]}) ===", flush=True)
        done_ids = []
        for idx, lid in enumerate(target_ids, 1):
            rel = rel_path_for(lang, lid)
            out_m4a = OUT_DIR / rel
            if args.skip_existing and out_m4a.exists() and out_m4a.stat().st_size > 5000:
                done_ids.append(lid)
                print(f"[{lang} {idx:02d}/{len(target_ids):02d}] SKIP {rel} (exists {out_m4a.stat().st_size}B)", flush=True)
                continue

            text = script[lid].get(lang) or script[lid].get("zh-TW")
            t0 = time.time()
            audio_np, sr = synthesize_line(model, text, lang)
            dur = save_audio_to_m4a(audio_np, sr, out_m4a)
            dt = time.time() - t0
            sz = out_m4a.stat().st_size
            done_ids.append(lid)
            print(
                f"[{lang} {idx:02d}/{len(target_ids):02d}] OK {rel} | {dur:.2f}s audio | {sz} bytes | gen {dt:.1f}s",
                flush=True,
            )

        update_manifest(used_model_id, lang, done_ids)

    print(f"\nALL LANGUAGES DONE in {time.time() - t_all:.1f}s ({', '.join(langs)})", flush=True)


if __name__ == "__main__":
    main()
