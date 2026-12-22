#!/usr/bin/env python3
"""
臺南孔廟「禮虎 Li-Ho」男子中低音 AI 聲音復刻與語音批次產製工具（v5.1 全 31 句）
支援四種引擎：
  1. gemini-tts (Google Gemini 3.8 Flash TTS — 推薦！錄音室級溫厚男子中低音 Charon/Orus，需 GEMINI_API_KEY)
  2. cosyvoice  (FunAudioLLM/CosyVoice 2/3 — 3~10秒零樣本 1:1 復刻 Neo_子墨_穩健 原廠音色)
  3. gptsovits  (RVC-Boss/GPT-SoVITS REST API v2 — 中文/臺灣口音高精準度復刻)
  4. edge-tts   (rany2/edge-tts — 免 GPU，臺灣男聲 zh-TW-YunJheNeural 雲哲)

使用範例：
  # 方式 A：Gemini 3.8 Flash TTS 批次產出錄音室級男子中低音離線 .wav
  export GEMINI_API_KEY="你的API_KEY"
  python3 tools/generate_liho_voices.py --engine gemini-tts --voice Charon

  # 方式 B：以本機/Jetson 啟動的 CosyVoice API 1:1 零樣本復刻原廠 Neo_子墨_穩健 音檔
  python3 tools/generate_liho_voices.py --engine cosyvoice --api http://localhost:50000
"""

import argparse
import asyncio
import base64
import json
import os
import pathlib
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "audio" / "lines"
REF_MP3 = OUT_DIR / "t2_s1_award.mp3"
REF_TEXT = "哇，這記作揖姿勢真標準，非常有禮貌喔！我們接著去敲敲看大成殿的編鐘吧！"

LINES = {
    "s1_wake": "有朋自遠方來，不亦樂乎！",
    "s2_intro": "歡迎參觀臺南孔廟！你好，我是禮虎，守護孔廟三百六十歲囉！今天由我帶你探索古禮！",
    "map_dacheng": "這裡是臺南孔廟最神聖的大成殿！抬頭看看屋頂，通天筒象徵才高八斗，成群的貓頭鷹鴟鴞，代表孔子有教無類的胸懷！",
    "map_egg_tongtian": "這兩根直指天際的通天筒又叫藏經筒，傳說古代士人藏經護典，也讚頌孔子學識通達天聽。",
    "map_egg_chixiao": "屋脊上排排站的泥塑貓頭鷹叫鴟鴞，原被視為惡鳥，卻受孔子仁德感化棲息殿頂，象徵有教無類！",
    "map_minglun": "明倫堂是昔日臺灣府學的講學中心，堂內高懸大學之道壁書，展現左學右廟的儒學格局。",
    "map_chongsheng": "大成殿後方的崇聖祠奉祀孔子五代先祖，提醒我們慎終追遠、飲水思源的孝道精神。",
    "map_gate": "大成門不畫門神，而是釘上一百零八顆尊貴門釘，代表不敢在夫子門前賣文章的謙卑禮敬。",
    "map_panchi": "半月形的泮池是官學象徵，古時候秀才考中府學就叫做入泮，池畔綠蔭清幽迷人喔。",
    "bldg_dacheng_intro": "歡迎來到大成殿專屬導覽！請點選畫面上的金色光圈，或下方特色按鈕，由我禮虎為你揭曉五大建築彩蛋！",
    "bldg_dacheng_tongtian": "你看屋頂正脊兩側高高立起的圓筒，這叫「通天筒」，也稱藏經筒！傳說秦火焚書時士人藏經於煙囪，也象徵孔子學問才高八斗、通達天聽，是孔廟獨一無二的建築彩蛋！",
    "bldg_dacheng_chixiao": "仔細看屋頂垂脊上一整排可愛的泥塑貓頭鷹，古時候叫「鴟鴞」！本來古人以為牠是不祥惡鳥，卻受到孔子仁德感化飛來棲息殿頂，象徵夫子「有教無類」的博大胸懷喔！",
    "bldg_dacheng_pagoda": "大成殿屋頂正中央有座七層至九層的精緻寶塔，左右還有雙龍朝護！這叫「雙龍護塔」，除了鎮殿辟邪、保佑文運昌隆，也象徵孔子的德澤如寶塔般崇高莊嚴！",
    "bldg_dacheng_plaque": "大成殿採用尊貴的重檐歇山式屋頂，殿內更懸掛自清代康熙「萬世師表」以來歷代皇帝與中華民國總統的御賜匾額！你可以點下方「御匾巡禮」近距離欣賞喔！",
    "bldg_dacheng_terrace": "殿前這座寬廣的白色石砌高台稱為「露臺」又叫「丹墀」。每年祭孔釋奠典禮，三十六位佾生就在這裡伴隨雅樂十三音演出莊嚴的六佾舞！下面就能看六佾舞和聽雅樂喔！",
    "bldg_minglun_intro": "歡迎走進明倫堂！這裡是西元一六六五年創立的「全臺首學」古講堂，點選光圈或下方按鈕，我帶你看五大書院亮點！",
    "bldg_minglun_plaque": "正門高懸的「明倫堂」堂匾，意思是「闡明人倫大道」。臺南孔廟採「左學右廟」古制，右邊大成殿祭祀夫子，左邊就是儒生講學的明倫堂喔！",
    "bldg_minglun_daxue": "走進堂內最震撼的，就是正中央朱紅屏壁上的巨幅「大學」壁書！仿元代書法家趙孟頫筆意，勉勵學子從格物致知、誠意正心，一步步做到修身齊家！",
    "bldg_minglun_virtues": "橫樑上方高掛「忠、孝、節、義」四字古匾，這四個字正是儒家立身處世的根本準則，提醒學子讀聖賢書更要把品格落實在日常生活裡！",
    "bldg_minglun_timber": "明倫堂採用典雅的傳統抬樑式大木結構，三開間敞開軒廊讓自然天光灑入木雕棟架，展現書院寧靜端莊的讀書氛圍，和神聖嚴肅的大成殿各有風味！",
    "bldg_minglun_gate": "古時候學子要進入明倫堂聽課，會先經過東大成坊，再穿過「入德之門」踏入明倫堂庭院，寓意求學必須先「入德」修養心性，才能真正「明倫」喔！",
    "plaque_kangxi": "康熙二十三年御賜的「萬世師表」，是全臺最早的皇帝御匾，讚譽孔子永為後世萬代的師法典範。",
    "plaque_yongzheng": "雍正三年御賜的「生民未有」，出自孟子，推崇孔子是人類歷史上空前絕後的至聖先師。",
    "plaque_qianlong": "乾隆三年御賜的「與天地參」，出自中庸，讚頌孔子德化足以與天覆地載並列三才。",
    "plaque_stele": "東大成坊外的下馬碑以滿漢雙文刻著「文武官員軍民人等至此下馬」，彰顯尊師重道的崇高精神。",
    "liuyi_props": "臺南孔廟依循清代古制演出六佾舞，三十六位佾生左手持竹笛「籥」象徵文德，右手執雉尾「翟」象徵文采。",
    "liuyi_ritual": "三獻禮分為初獻迎神、亞獻獻爵與終獻送神，最後敲響我的原型古樂器「敔」止樂，莊嚴而悠遠。",
    "t2_s1_intro": "歡迎來到君子修煉第一關！請問在杏壇向夫子請益時，應該行哪一種揖禮呢？",
    "t2_s2_award": "太棒了！金石和鳴、節奏精準！恭喜獲得識樂印，一起去杏壇朗誦論語吧！",
    "t2_s3_award": "學而不思則罔，思而不學則殆。讀書與思考並重，方能明辨事理！恭喜獲得明思印！",
    "t2_s4_award": "恭喜通關，獲封文質彬彬、當代君子！請掃描二維碼帶回數位御守，本機絕不儲存您的照片喔。",
}


async def run_edge_tts(voice: str):
    import edge_tts

    manifest_files = {"t2_s1_award": "t2_s1_award.mp3"}
    manifest_sources = {"t2_s1_award": "OFFICIAL_MP3"}
    for line_id, text in LINES.items():
        out_path = OUT_DIR / f"{line_id}.mp3"
        comm = edge_tts.Communicate(text, voice=voice, rate="-4%")
        await comm.save(str(out_path))
        manifest_files[line_id] = out_path.name
        manifest_sources[line_id] = "EDGE_NEURAL_MP3"
        print(f"[edge-tts] OK {out_path.name} ({out_path.stat().st_size} bytes)")
    write_manifest(manifest_files, manifest_sources, f"rany2/edge-tts ({voice})")


def run_gptsovits(api_base: str):
    manifest_files = {"t2_s1_award": "t2_s1_award.mp3"}
    manifest_sources = {"t2_s1_award": "OFFICIAL_MP3"}
    for line_id, text in LINES.items():
        q = urllib.parse.urlencode(
            {
                "text": text,
                "text_lang": "zh",
                "ref_audio_path": str(REF_MP3),
                "prompt_text": REF_TEXT,
                "prompt_lang": "zh",
                "media_type": "mp3",
            }
        )
        out_path = OUT_DIR / f"{line_id}.mp3"
        urllib.request.urlretrieve(f"{api_base.rstrip('/')}/tts?{q}", out_path)
        manifest_files[line_id] = out_path.name
        manifest_sources[line_id] = "OPENSOURCE_TTS"
        print(f"[gpt-sovits] OK {out_path.name}")
    write_manifest(manifest_files, manifest_sources, "RVC-Boss/GPT-SoVITS (Zero-Shot Neo_子墨_穩健)")


def run_cosyvoice(api_base: str):
    import requests  # optional dependency for multipart upload

    manifest_files = {"t2_s1_award": "t2_s1_award.mp3"}
    manifest_sources = {"t2_s1_award": "OFFICIAL_MP3"}
    for line_id, text in LINES.items():
        with open(REF_MP3, "rb") as ref_fh:
            res = requests.post(
                f"{api_base.rstrip('/')}/inference_zero_shot",
                data={"tts_text": text, "prompt_text": REF_TEXT},
                files={"prompt_wav": ("ref.mp3", ref_fh, "audio/mpeg")},
                timeout=120,
            )
            res.raise_for_status()
        out_path = OUT_DIR / f"{line_id}.wav"
        out_path.write_bytes(res.content)
        manifest_files[line_id] = out_path.name
        manifest_sources[line_id] = "OPENSOURCE_TTS"
        print(f"[cosyvoice] OK {out_path.name}")
    write_manifest(manifest_files, manifest_sources, "FunAudioLLM/CosyVoice (Zero-Shot Neo_子墨_穩健)")


def write_manifest(files: dict, sources: dict, profile: str):
    manifest = {
        "voiceProfile": profile,
        "note": "關卡一通關保留原廠 Neo_子墨_穩健.mp3，其餘節點可由開源 TTS 批次產製自動替換。",
        "files": files,
        "sources": sources,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Updated assets/audio/lines/manifest.json")


def run_gemini_tts(voice: str):
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("請先設定環境變數 export GEMINI_API_KEY='你的金鑰'")

    manifest_files = {"t2_s1_award": "t2_s1_award.mp3"}
    manifest_sources = {"t2_s1_award": "OFFICIAL_MP3"}
    url = "https://generativelanguage.googleapis.com/v1beta/interactions"
    for line_id, text in LINES.items():
        payload = {
            "model": "gemini-3.8-flash-tts",
            "input": [
                {
                    "type": "user_input",
                    "content": [
                        {
                            "type": "text",
                            "text": text,
                            "annotations": [
                                {
                                    "type": "speech_metadata",
                                    "style": "warm, steady, gentle Taiwanese Mandarin baritone male cultural museum narrator",
                                }
                            ],
                        }
                    ],
                }
            ],
            "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": voice}]},
        }
        req = urllib.request.Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=120) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        b64 = None
        for step in data.get("steps", data.get("outputs", [])):
            for item in step.get("content", [step]):
                if isinstance(item, dict) and item.get("type") == "audio" and item.get("data"):
                    b64 = item["data"]
        if not b64:
            raise RuntimeError(f"No audio returned for {line_id}")
        out_path = OUT_DIR / f"{line_id}.wav"
        out_path.write_bytes(base64.b64decode(b64))
        manifest_files[line_id] = out_path.name
        manifest_sources[line_id] = "GEMINI_TTS"
        print(f"[gemini-tts] OK {out_path.name} ({out_path.stat().st_size} bytes)")
    write_manifest(manifest_files, manifest_sources, f"Gemini 3.8 Flash TTS ({voice} 男子中低音)")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--engine", choices=["gemini-tts", "edge-tts", "cosyvoice", "gptsovits"], default="gemini-tts")
    parser.add_argument("--api", default="http://localhost:50000")
    parser.add_argument("--voice", default="Charon")
    args = parser.parse_args()

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if args.engine == "gemini-tts":
        run_gemini_tts(args.voice)
    elif args.engine == "edge-tts":
        asyncio.run(run_edge_tts(args.voice))
    elif args.engine == "gptsovits":
        run_gptsovits(args.api)
    elif args.engine == "cosyvoice":
        run_cosyvoice(args.api)


if __name__ == "__main__":
    main()
