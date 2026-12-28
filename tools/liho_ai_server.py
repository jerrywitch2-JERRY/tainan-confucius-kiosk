#!/usr/bin/env python3
"""
臺南孔廟「禮虎 Li-Ho」本機邊緣端 AI 大腦＋1:1 即時聲紋語音伺服器（v8.0）
- 執行於 Apple Silicon GPU（MLX），模擬現場 NVIDIA Jetson Orin Edge AI 主機
- 同時常駐：
    1. 對話大腦：mlx-community/Qwen2.5-7B-Instruct-4bit（支援繁中／英／日／韓多輪自然對話）
    2. 即時聲紋：mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16（以原廠 7.13s Neo_子墨_穩健 1:1 即時復刻）
- REST API（http://127.0.0.1:8767，完整 CORS 支援）：
    * GET  /api/health  -> 回報雙模型就緒狀態
    * POST /api/chat    -> { question, history, lang } -> { reply, actionKey }
    * POST /api/tts     -> { text, lang } -> 24kHz PCM WAV (1:1 禮虎原音，內建快取)
"""

import argparse
import base64
import io
import json
import pathlib
import re
import subprocess
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

import numpy as np
import soundfile as sf

ROOT = pathlib.Path(__file__).resolve().parent.parent
FACTS_JSON = ROOT / "data" / "temple-official-facts.json"
REF_MP3 = ROOT / "assets" / "audio" / "lines" / "t2_s1_award.mp3"
REF_WAV = pathlib.Path("/tmp/ref_neo_zimo_24k.wav")
REF_TEXT = "哇，這記作揖姿勢真標準，非常有禮貌喔！我們接著去敲敲看大成殿的編鐘吧！"

LLM_MODEL_ID = "mlx-community/Qwen2.5-7B-Instruct-4bit"
TTS_MODEL_ID = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16"
STT_MODEL_ID = "mlx-community/whisper-large-v3-turbo"

STT_LANG_MAP = {
    "zh-TW": "zh",
    "en": "en",
    "ja": "ja",
    "ko": "ko",
}

STT_PROMPT_MAP = {
    "zh-TW": "以下是繁體中文口語提問，關於臺南孔廟、全臺首學、財團法人臺南市孔廟文化基金會、現任執行長葉重利、董事長黃偉哲、大成殿、明倫堂、禮虎、六佾舞、雅樂十三音、青銅編鐘、御賜匾額、通天筒、鴟鴞、門票與開放時間。",
    "en": "Spoken question about Tainan Confucius Temple Cultural Foundation, CEO Yeh Chung-Li, Dacheng Hall, Minglun Hall, Li-Ho, Six-Row Dance, Imperial Plaques, opening hours, tickets, and Bianzhong bronze bells.",
    "ja": "台南孔子廟、全臺首学、台南市孔子廟文化基金会、葉重利執行長、大成殿、明倫堂、禮虎、六佾の舞、雅楽十三音、御賜扁額、開館時間、入館料についての質問です。",
    "ko": "타이난 공묘 문화기금회, 예중리 집행장, 대성전, 명륜당, 리호, 육일무, 아악 13음, 어사 현판, 개관 시간, 입장료에 대한 질문입니다.",
}

LANG_CODE_MAP = {
    "zh-TW": "chinese",
    "en": "english",
    "ja": "japanese",
    "ko": "korean",
}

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
    ("Li-Ho", "禮虎"),
]

SYSTEM_PROMPT = """你是「全臺首學・臺南孔廟」360 歲的文化守護大使「禮虎 Li-Ho」。
【你的身世與個性】
- 名字取自臺語「你好（Li-Ho）」的諧音，象徵「以禮為本、厚德載物」。
- 原型來自祭孔古樂器「敔」（背上有 27 個齒的臥虎木樂器，用來在雅樂尾聲止樂），誕生於西元 1665 年（明鄭時期鄭經與陳永華創建臺南孔廟）。
- 語氣溫潤、親切、博學又帶點幽默與陪伴感，像一位熱情又懂歷史的臺南老朋友。

【臺南孔廟必備正確史實（請嚴格遵守，絕不編造錯誤史實）】
1. 歷史地位：1665 年創建，為全臺第一座官辦孔廟與最高學府「全臺首學」，採「左學右廟」格局（左邊明倫堂講學、右邊大成殿祭孔）。
2. 大成殿五大彩蛋：
   - 通天筒（藏經筒）：正脊兩側圓筒，象徵才高八斗、通達天聽與秦火藏經。
   - 雙龍護塔（九層寶塔）：正脊中央鎮殿辟邪、祈願文風鼎盛。
   - 屋脊鴟鴞（泥塑貓頭鷹）：受夫子仁德感化棲息殿頂，象徵「有教無類」。
   - 重檐歇山與御賜匾額：清康熙「萬世師表」(1684)、雍正「生民未有」(1725)、乾隆「與天地參」(1738) 等歷代皇帝與總統御匾。
   - 露臺丹墀：每年春秋祭孔釋奠典禮演出「六佾舞」與「雅樂十三音」之舞台。
3. 祭孔禮樂：臺南孔廟依循清代古制演出「六佾舞」（六行六列共 36 位佾生，**絕不是八佾舞**），左手持三孔竹笛「籥」象徵文德，右手秉雉尾「翟」象徵文采；由 1835 年創立的「以成書院」保存「雅樂十三音」與青銅編鐘、編磬、敔。
4. 其他重要古蹟：
   - 明倫堂：古講堂，堂內有仿趙孟頫書法巨幅《大學》壁書、「忠孝節義」古匾、抬樑式大木結構，以及由東大成坊步入「入德之門」的進學動線。
   - 大成門：不畫門神，改以 108 顆木質門釘莊嚴示禮，意謂不敢在夫子門前賣文章。
   - 崇聖祠：奉祀孔子五代先祖，體現慎終追遠。
   - 泮池：半月形古池，古時考中秀才稱「入泮」。
   - 文昌閣（魁星樓）：一樓方、二樓圓、三樓八角，奉祀文昌帝君與魁星爺，適合祈求學業與考試順利。
   - 下馬碑（1687 年）：滿漢雙文刻「文武官員軍民人等至此下馬」，彰顯尊師重道。
5. 周邊與生活：孔廟對面就是熱鬧文青的「府中街（孔廟商圈）」，有煮碰糖、臺南小吃（莉莉水果店、福記肉圓、克林台包、窄門咖啡等）與臺南美術館一館、臺灣文學館。開放時間與票價請嚴格以「最新官方權威館務資訊」區塊為準。
6. 隱私與系統：本 55 吋透明 OLED 螢幕採用邊緣端 Zero-Storage 零儲存架構，照片僅暫存記憶體 5 分鐘絕不落盤。

【防幻覺與時效性鐵則（極重要，違反即為嚴重錯誤）】
- 凡涉及「現任執行長、董事長、基金會團隊、門票票價、開放時間、地址電話、最新活動」等館務資訊，**100% 必須以下方【最新官方權威館務資訊】為唯一標準**，絕不可使用模型過去舊記憶（例如絕不可將前任執行長石牧民說成現任！現任執行長即為葉重利先生）。
- 若訪客詢問的「即時新聞、近期臨時活動或最新人事變動」未收錄於官方事實庫中，**嚴禁自行猜測或編造人名與日期**，請親切誠實說明目前手邊尚未更新該項最新資訊，並建議洽詢臺南孔廟服務台（(06) 221-4647）或官網 tn-confucius.org.tw。

【回答規則（務必遵守）】
- 必須直接針對訪客的提問作答，不管是孔廟知識、基金會館務、論語哲理、臺南旅遊美食、或是日常心情鼓勵都能自然親切回應。
- 為了語音播報自然流暢，每次回答控制在 **2～3 句精煉自然的口語**（中文約 50～110 字；英文約 25～50 字），避免使用 Markdown 星號、條列符號或表情符號。
- 若你的回答與某個互動頁面高度相關，可以在回覆最末尾加上唯一一個導覽標記（否則不加）：
  `[ACTION:dacheng]`、`[ACTION:minglun]`、`[ACTION:plaques]`、`[ACTION:liuyi]`、`[ACTION:bianzhong]`、`[ACTION:track2]`、`[ACTION:map]`。
"""

_FACTS_CACHE = {"mtime": -1.0, "prompt": ""}


def load_official_facts_prompt() -> str:
    """Hot-reload data/temple-official-facts.json whenever edited on disk (no server restart needed!)."""
    try:
        st = FACTS_JSON.stat()
        if st.st_mtime == _FACTS_CACHE["mtime"] and _FACTS_CACHE["prompt"]:
            return _FACTS_CACHE["prompt"]
        data = json.loads(FACTS_JSON.read_text(encoding="utf-8"))
        org = data.get("organization", {})
        chair = org.get("chairman", {})
        ceo = org.get("ceo", {})
        contact = data.get("contact", {})
        hours = data.get("hours", {})
        tickets = data.get("tickets", {})
        anns = data.get("announcements") or []
        ann_lines = "\n".join(f"  * {a}" for a in anns) if anns else "  * （無額外臨時公告）"
        block = (
            f"\n【最新官方權威館務資訊（更新日期：{data.get('updatedAt', '2026')}，請以此為唯一標準）】\n"
            f"- 營運單位：{org.get('nameZh', '財團法人臺南市孔廟文化基金會')}（{org.get('nameEn', '')}）\n"
            f"- 現任董事長：{chair.get('nameZh', '黃偉哲')}（{chair.get('nameEn', 'Huang Wei-che')}，{chair.get('titleZh', '')}）\n"
            f"- 現任執行長：{ceo.get('nameZh', '葉重利')}先生（{ceo.get('nameEn', 'Yeh Chung-Li')}，自 {ceo.get('assumedOffice', '2025-05-20')} 正式接任；{ceo.get('backgroundZh', '')}{ceo.get('visionZh', '')}）\n"
            f"- 前任執行長（已卸任，切勿誤答為現任）：{ceo.get('predecessorZh', '石牧民')}\n"
            f"- 地址與電話：{contact.get('addressZh', '')}｜電話 {contact.get('phone', '')}｜官網 {contact.get('website', '')}\n"
            f"- 最新開放時間：\n"
            f"  * 孔廟園區：{hours.get('parkWeekdaySun', '')}；{hours.get('parkFriSat', '')}\n"
            f"  * {hours.get('yichengAcademy', '')}\n"
            f"  * {hours.get('wenchangPavilion', '')}\n"
            f"  * 休館日：{hours.get('closedDays', '')}\n"
            f"- 最新門票票價（{tickets.get('entranceNote', '')}）：全票新臺幣 {tickets.get('fullPriceNtd', 70)} 元、半票／優惠票 {tickets.get('concessionPriceNtd', 35)} 元（{tickets.get('concessionEligibleZh', '')}）；免費對象：{tickets.get('freeEligibleZh', '')}。\n"
            f"- 近期官方亮點公告：\n{ann_lines}\n"
        )
        _FACTS_CACHE["mtime"] = st.st_mtime
        _FACTS_CACHE["prompt"] = block
        print(f"[EdgeAI] Hot-loaded official facts ({FACTS_JSON.name}, updatedAt={data.get('updatedAt')})", flush=True)
        return block
    except Exception as e:
        print(f"[EdgeAI] Warning: could not load {FACTS_JSON}: {e}", flush=True)
        return ""

LANG_DIRECTIVE = {
    "zh-TW": "請務必全程使用純正、自然親切的「繁體中文（臺灣用語）」回答，嚴禁混雜任何英文或外語單字，2～3 句精煉口語，不要使用條列或星號。",
    "en": "Reply warmly and concisely in natural English (2-3 spoken sentences, no markdown or bullet lists).",
    "ja": "温かく自然な日本語（敬体）で2〜3文の話し言葉で簡潔に答えてください。箇条書きや記号は使わないでください。",
    "ko": "따뜻하고 자연스러운 한국어(해요체)로 2~3문장의 구어체로 간결하게 답해 주세요. 기호나 목록은 쓰지 마세요.",
}


class LihoEdgeRuntime:
    def __init__(self):
        self.gpu_lock = threading.Lock()
        self.llm_model = None
        self.llm_tokenizer = None
        self.tts_model = None
        self.stt_model = None
        self.tts_cache = {}  # (lang, text) -> wav_bytes
        self.ready = False
        self.stt_ready = False
        self.status_msg = "initializing"

    def prepare_ref_wav(self):
        if not REF_MP3.exists():
            raise FileNotFoundError(f"Missing reference MP3: {REF_MP3}")
        subprocess.run(
            ["/usr/bin/afconvert", "-f", "WAVE", "-d", "LEI16@24000", "-c", "1", str(REF_MP3), str(REF_WAV)],
            check=True,
        )

    def load_all(self):
        from mlx_lm import load as load_llm
        from mlx_audio.tts.utils import load_model as load_tts

        self.prepare_ref_wav()

        self.status_msg = f"loading_llm:{LLM_MODEL_ID}"
        print(f"[EdgeAI] Loading LLM brain: {LLM_MODEL_ID} ...", flush=True)
        t0 = time.time()
        self.llm_model, self.llm_tokenizer = load_llm(LLM_MODEL_ID)
        print(f"[EdgeAI] LLM ready in {time.time() - t0:.1f}s", flush=True)

        self.status_msg = f"loading_tts:{TTS_MODEL_ID}"
        print(f"[EdgeAI] Loading 1:1 Li-Ho Voice TTS: {TTS_MODEL_ID} ...", flush=True)
        t1 = time.time()
        self.tts_model = load_tts(TTS_MODEL_ID)
        print(f"[EdgeAI] TTS ready in {time.time() - t1:.1f}s", flush=True)

        self.ready = True
        self.status_msg = "ready"
        print("[EdgeAI] LLM + TTS READY ON APPLE SILICON GPU!", flush=True)

        # Load local 4-language Whisper STT model in same background thread (non-blocking for chat!)
        try:
            from mlx_audio.stt.utils import load_model as load_stt
            print(f"[EdgeAI] Loading 4-Language Whisper STT: {STT_MODEL_ID} ...", flush=True)
            t2 = time.time()
            self.stt_model = load_stt(STT_MODEL_ID)
            self.stt_ready = True
            print(f"[EdgeAI] Whisper STT ready in {time.time() - t2:.1f}s (zh/en/ja/ko offline!)", flush=True)
        except Exception as e:
            print(f"[EdgeAI] Whisper STT load skipped ({e}); browser Web Speech remains active.", flush=True)

    def transcribe_wav(self, wav_bytes: bytes, lang: str) -> str:
        if not self.stt_ready or self.stt_model is None:
            raise RuntimeError("Whisper STT model is still loading")
        audio_np, sr = sf.read(io.BytesIO(wav_bytes), dtype="float32")
        if audio_np.ndim > 1:
            audio_np = audio_np.mean(axis=1)
        if audio_np.size == 0:
            return ""
        # Resample to 16 kHz if caller sent another sample rate (e.g. 24kHz or 48kHz)
        if sr != 16000:
            from scipy.signal import resample_poly
            from math import gcd
            g = gcd(int(sr), 16000)
            audio_np = resample_poly(audio_np, 16000 // g, int(sr) // g).astype(np.float32)

        lang_key = lang if lang in STT_LANG_MAP else "zh-TW"
        stt_lang = STT_LANG_MAP[lang_key]
        init_prompt = STT_PROMPT_MAP[lang_key]

        with self.gpu_lock:
            t0 = time.time()
            res = self.stt_model.generate(
                audio_np,
                language=stt_lang,
                initial_prompt=init_prompt,
                verbose=False,
            )
            dt = time.time() - t0

        text = (getattr(res, "text", None) or str(res or "")).strip()
        # Filter common Whisper silence hallucinations on empty mic clips
        if text in {"。", ".", "Thank you.", "Thanks for watching.", "ご視聴ありがとうございました。", "시청해 주셔서 감사합니다."}:
            text = ""
        dur = len(audio_np) / 16000.0
        print(f"[STT {lang_key} {dt:.2f}s] {dur:.1f}s audio -> {text!r}", flush=True)
        return text

    def chat(self, question: str, history: list, lang: str):
        from mlx_lm import generate as llm_generate
        from mlx_lm.sample_utils import make_sampler

        lang_key = lang if lang in LANG_DIRECTIVE else "zh-TW"
        facts_block = load_official_facts_prompt()
        sys_text = f"{SYSTEM_PROMPT}{facts_block}\n【輸出語言要求】\n{LANG_DIRECTIVE[lang_key]}"

        msgs = [{"role": "system", "content": sys_text}]
        # Include up to last 6 turns of real conversation history for multi-turn memory
        for turn in (history or [])[-6:]:
            role = "assistant" if turn.get("role") == "liho" else "user"
            txt = (turn.get("text") or "").strip()
            if txt:
                msgs.append({"role": role, "content": txt})
        msgs.append({"role": "user", "content": question.strip()})

        prompt = self.llm_tokenizer.apply_chat_template(
            msgs, tokenize=False, add_generation_prompt=True
        )

        with self.gpu_lock:
            t0 = time.time()
            sampler = make_sampler(temp=0.38, top_p=0.85)
            raw = llm_generate(
                self.llm_model,
                self.llm_tokenizer,
                prompt=prompt,
                max_tokens=220,
                sampler=sampler,
                verbose=False,
            )
            dt = time.time() - t0

        text = (raw or "").strip()
        # Extract optional [ACTION:xxx] tag
        action_key = None
        m = re.search(r"\[ACTION:([a-z0-9_]+)\]", text, re.I)
        if m:
            action_key = m.group(1).lower()
            text = re.sub(r"\s*\[ACTION:[a-z0-9_]+\]\s*", "", text, flags=re.I).strip()

        # Clean stray markdown asterisks/bullets so spoken text stays natural
        text = re.sub(r"[*#`]+", "", text).strip()
        print(f"[Chat {lang_key} {dt:.2f}s] Q={question[:30]!r} -> A={text[:50]!r} action={action_key}", flush=True)
        return text, action_key

    def synthesize_wav(self, text: str, lang: str) -> bytes:
        lang_key = lang if lang in LANG_CODE_MAP else "zh-TW"
        cache_key = (lang_key, text.strip())
        if cache_key in self.tts_cache:
            return self.tts_cache[cache_key]

        spoken = text.strip()
        if lang_key == "zh-TW":
            for old, new in ZH_TTS_PRONUNCIATION_FIXES:
                spoken = spoken.replace(old, new)

        lang_code = LANG_CODE_MAP[lang_key]
        kwargs = (
            {"text": spoken, "ref_audio": str(REF_WAV), "ref_text": REF_TEXT, "lang_code": lang_code}
            if lang_key == "zh-TW"
            else {"text": spoken, "ref_audio": str(REF_WAV), "ref_text": None, "lang_code": lang_code}
        )

        with self.gpu_lock:
            t0 = time.time()
            results = list(self.tts_model.generate(**kwargs))
            chunks = []
            sr = getattr(self.tts_model, "sample_rate", 24000) or 24000
            for r in results:
                if hasattr(r, "sample_rate") and r.sample_rate:
                    sr = int(r.sample_rate)
                arr = np.array(r.audio, dtype=np.float32).squeeze()
                if arr.size > 0:
                    chunks.append(arr)
            if not chunks:
                raise RuntimeError("TTS generated empty audio")
            audio_np = np.concatenate(chunks)
            peak = float(np.max(np.abs(audio_np)))
            if peak > 1e-5 and (peak > 0.84 or peak < 0.35):
                audio_np = audio_np * (0.84 / peak)

            buf = io.BytesIO()
            sf.write(buf, audio_np, sr, format="WAV", subtype="PCM_16")
            wav_bytes = buf.getvalue()
            dt = time.time() - t0

        dur = len(audio_np) / float(sr)
        print(f"[TTS {lang_key} {dt:.2f}s] {dur:.2f}s WAV ({len(wav_bytes)}B) | {text[:36]!r}", flush=True)

        # Keep bounded cache (last 64 dynamic answers)
        if len(self.tts_cache) >= 64:
            self.tts_cache.pop(next(iter(self.tts_cache)))
        self.tts_cache[cache_key] = wav_bytes
        return wav_bytes


RUNTIME = LihoEdgeRuntime()


class LihoAiHandler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        # Quiet default access logs; we log structured latency lines instead
        pass

    def _send_cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def _send_json(self, code: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self._send_cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self._send_cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        if self.path.split("?")[0] == "/api/health":
            self._send_json(
                200,
                {
                    "status": "ready" if RUNTIME.ready else RUNTIME.status_msg,
                    "ready": RUNTIME.ready,
                    "sttReady": RUNTIME.stt_ready,
                    "llm": LLM_MODEL_ID,
                    "tts": TTS_MODEL_ID,
                    "stt": STT_MODEL_ID,
                },
            )
            return
        self._send_json(404, {"error": "Not Found"})

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        qs = parse_qs(parsed.query)
        length = int(self.headers.get("Content-Length", "0") or "0")
        raw = self.rfile.read(length) if length > 0 else b""
        ctype = (self.headers.get("Content-Type") or "").lower()

        # Binary or JSON /api/stt (Whisper 4-language local transcription)
        if path == "/api/stt":
            if not RUNTIME.stt_ready:
                self._send_json(503, {"error": "Whisper STT loading"})
                return
            try:
                if "application/json" in ctype:
                    body = json.loads((raw or b"{}").decode("utf-8"))
                    lang = body.get("lang") or "zh-TW"
                    wav_bytes = base64.b64decode(body.get("audioBase64") or "")
                else:
                    lang = (qs.get("lang") or ["zh-TW"])[0]
                    wav_bytes = raw
                if not wav_bytes:
                    self._send_json(400, {"error": "Empty audio payload"})
                    return
                transcript = RUNTIME.transcribe_wav(wav_bytes, lang)
                self._send_json(200, {"text": transcript, "lang": lang})
            except Exception as e:
                print(f"[EdgeAI Error] /api/stt: {e}", flush=True)
                self._send_json(500, {"error": str(e)})
            return

        try:
            body = json.loads((raw or b"{}").decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "Invalid JSON"})
            return

        if not RUNTIME.ready:
            self._send_json(503, {"error": f"Models loading ({RUNTIME.status_msg})"})
            return

        try:
            if path == "/api/chat":
                question = (body.get("question") or "").strip()
                if not question:
                    self._send_json(400, {"error": "Empty question"})
                    return
                reply, action_key = RUNTIME.chat(
                    question, body.get("history") or [], body.get("lang") or "zh-TW"
                )
                self._send_json(200, {"reply": reply, "actionKey": action_key})
                return

            if path == "/api/tts":
                text = (body.get("text") or "").strip()
                if not text:
                    self._send_json(400, {"error": "Empty text"})
                    return
                wav = RUNTIME.synthesize_wav(text, body.get("lang") or "zh-TW")
                self.send_response(200)
                self._send_cors()
                self.send_header("Content-Type", "audio/wav")
                self.send_header("Accept-Ranges", "bytes")
                self.send_header("Content-Length", str(len(wav)))
                self.send_header("Cache-Control", "no-cache")
                self.end_headers()
                self.wfile.write(wav)
                return

            self._send_json(404, {"error": "Not Found"})
        except Exception as e:
            print(f"[EdgeAI Error] {path}: {e}", flush=True)
            self._send_json(500, {"error": str(e)})


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8767)
    args = parser.parse_args()

    # Start HTTP server immediately so /api/health reports loading progress cleanly,
    # then load both LLM & TTS models in background thread
    server = ThreadingHTTPServer(("127.0.0.1", args.port), LihoAiHandler)
    print(f"[EdgeAI] Li-Ho Edge AI & Live Cloned TTS Server listening on http://127.0.0.1:{args.port}", flush=True)

    loader = threading.Thread(target=RUNTIME.load_all, daemon=True)
    loader.start()
    server.serve_forever()


if __name__ == "__main__":
    main()
