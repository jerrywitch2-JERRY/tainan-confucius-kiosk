/* ==========================================================================
   Ask Li-Ho AI Cultural Concierge (「問問禮虎」四語多模態 AI 智慧導覽助理 v7.1)
   - Zero-Flicker Incremental DOM Architecture:
     * Mounts shell once per open/language change (never destroys input focus or scroll!)
     * Appends only new chat bubbles (existing bubbles never re-run fadeUpSoft!)
     * Voice subscription updates ONLY inline Play/Pause buttons on state changes
   - Anti-Loop & Acoustic Echo Isolation:
     * Anti-reentrancy submit guard + instant SpeechRecognition abort on first result
     * Clean mic teardown before Li-Ho speaks so speakers never feed back into mic
   - Full 4-Language UI, Quick Questions, Semantic Knowledge Graph & Cloned Audio
   ========================================================================== */

import { SCREENS, appState, navigate, resetTrack2Progress } from '../core/state.js';
import { lihoVoice } from '../core/liho-voice.js';
import { playBronzeBell } from '../core/audio-engine.js';
import { renderLihoMotionHtml, activateLihoMotion, switchLihoMotion } from './liho-motion.js';

let activeConciergeSingleton = null;

export function openAiConcierge() {
  if (activeConciergeSingleton && typeof activeConciergeSingleton.open === 'function') {
    activeConciergeSingleton.open();
  }
}

const AI_UI = {
  'zh-TW': {
    title: '問問禮虎 · AI 智慧導覽',
    modeEdge: '● M4 Pro 邊緣 AI 大腦＋1:1 禮虎即時語音連線中',
    modeGemini: '● Gemini AI 即時連線模式',
    modeOffline: '● 邊緣端離線孔廟知識圖譜（<20ms）',
    close: '✕ 關閉',
    thinking: '禮虎正在思考並準備以原音回答您…',
    micListening: '🔴 請開口提問…（點此結束）',
    micIdle: '🎙 語音',
    micDenied: '未取得麥克風權限或未聽到聲音，請允許麥克風或直接打字發問。',
    micUnsupported: '目前瀏覽器不支援麥克風收音，請直接輸入文字或點選下方快捷問題。',
    placeholder: '輸入或開口問禮虎任何孔廟問題…',
    send: '發問',
    btnSpeak: '🔊 朗讀',
    btnPause: '⏸ 暫停',
    btnResume: '▶ 繼續',
    recLang: 'zh-TW',
    welcome:
      '你好，我是禮虎 Li-Ho！關於臺南孔廟的建築彩蛋、明倫堂、御賜匾額、六佾舞或古禮，都可以直接開口問我或點選下方問題喔！',
    quickQuestions: [
      '禮虎為什麼叫禮虎？',
      '大成殿屋頂為什麼有貓頭鷹？',
      '明倫堂有什麼特色？',
      '臺南孔廟為什麼是六佾舞？',
      '萬世師表匾額是誰賜的？',
      '想求考試順利要去哪裡？',
    ],
  },
  en: {
    title: 'Ask Li-Ho · AI Cultural Guide',
    modeEdge: '● M4 Pro Edge AI Brain + Live 1:1 Li-Ho Voice',
    modeGemini: '● Live Gemini AI Mode',
    modeOffline: '● Edge Offline Heritage Knowledge Graph (<20ms)',
    close: '✕ Close',
    thinking: 'Li-Ho is thinking and preparing a voice reply…',
    micListening: '🔴 Speak now…',
    micIdle: '🎙 Voice',
    micDenied: 'Microphone permission denied or no speech detected. Please allow mic or type below.',
    micUnsupported: 'Microphone recognition is unavailable in this browser. Type your question or tap a quick prompt below.',
    placeholder: 'Ask Li-Ho anything about Tainan Confucius Temple…',
    send: 'Ask',
    btnSpeak: '🔊 Listen',
    btnPause: '⏸ Pause',
    btnResume: '▶ Resume',
    recLang: 'en-US',
    welcome:
      'Hello, I am Li-Ho! Ask me anything about Dacheng Hall, Minglun Hall, Imperial Plaques, or the Six-Row Dance!',
    quickQuestions: [
      'Why is Li-Ho named Li-Ho?',
      'Why are there owls on Dacheng Hall’s roof?',
      'What is special about Minglun Hall?',
      'Why does Tainan perform the Six-Row Dance?',
      'Who bestowed the Imperial Plaques?',
      'Where should I pray for exam success?',
    ],
  },
  ja: {
    title: '禮虎に質問 · AI 文化ガイド',
    modeEdge: '● M4 Pro エッジ AI＋1:1 禮虎リアルタイム音声',
    modeGemini: '● Gemini AI ライブ接続中',
    modeOffline: '● オフライン孔子廟ナレッジグラフ（<20ms）',
    close: '✕ 閉じる',
    thinking: '禮虎が考えて音声を準備しています…',
    micListening: '🔴 お話しください…',
    micIdle: '🎙 音声',
    micDenied: 'マイク権限がないか音声が検出できませんでした。文字入力もお試しください。',
    micUnsupported: 'このブラウザは音声入力に対応していません。下の質問ボタンまたは文字入力をご利用ください。',
    placeholder: '台南孔子廟について何でも質問してください…',
    send: '送信',
    btnSpeak: '🔊 再生',
    btnPause: '⏸ 停止',
    btnResume: '▶ 再開',
    recLang: 'ja-JP',
    welcome:
      'こんにちは、禮虎（リホ）です！台南孔子廟の建築や明倫堂、扁額、六佾の舞について何でも聞いてくださいね！',
    quickQuestions: [
      '禮虎の名前の由来は？',
      '大成殿の屋根になぜフクロウがいるの？',
      '明倫堂の見どころは？',
      'なぜ六佾の舞なのですか？',
      '萬世師表の扁額は誰が賜ったの？',
      '学業・試験祈願はどこへ行けばいい？',
    ],
  },
  ko: {
    title: '리호에게 물어보세요 · AI 가이드',
    modeEdge: '● M4 Pro 엣지 AI 두뇌 + 1:1 리호 실시간 음성',
    modeGemini: '● Gemini AI 실시간 연결 중',
    modeOffline: '● 오프라인 공묘 지식 그래프 (<20ms)',
    close: '✕ 닫기',
    thinking: '리호가 생각하며 음성을 준비 중이에요…',
    micListening: '🔴 말씀해 주세요…',
    micIdle: '🎙 음성',
    micDenied: '마이크 권한이 없거나 음성이 인식되지 않았어요. 텍스트로 입력해 보세요.',
    micUnsupported: '이 브라우저는 음성 인식을 지원하지 않습니다. 텍스트를 입력하거나 아래 버튼을 눌러 주세요.',
    placeholder: '타이난 공묘에 대해 무엇이든 물어보세요…',
    send: '질문',
    btnSpeak: '🔊 듣기',
    btnPause: '⏸ 일시정지',
    btnResume: '▶ 계속',
    recLang: 'ko-KR',
    welcome:
      '안녕하세요, 리호예요! 타이난 공묘의 건축 비밀, 명륜당, 어사 현판, 육일무에 대해 무엇이든 물어보세요!',
    quickQuestions: [
      '리호는 왜 이름이 리호인가요?',
      '대성전 지붕에 왜 올빼미가 있나요?',
      '명륜당의 특징은 무엇인가요?',
      '왜 팔일무가 아니라 육일무인가요?',
      '만세사표 현판은 누가 하사했나요?',
      '시험 합격을 기원하려면 어디로 가나요?',
    ],
  },
};

const KNOWLEDGE_GRAPH = [
  {
    voiceId: 'ai_kb_liho',
    keywords: [
      '禮虎', 'liho', 'li-ho', '名字', '誰', '敔', '幾歲', '生日', '自我介紹',
      'named', 'origin', 'who are you', '名前', '由来', 'リホ', '이름', '리호',
    ],
    reply: {
      'zh-TW':
        '你好！我是禮虎 Li-Ho，名字取自臺語「你好」的諧音，也象徵「以禮為本、厚德載物」！我的原型是祭孔古樂器「敔」（背上有二十七個齒的木虎，用來止樂），我和臺南孔廟一樣生於西元 1665 年 9 月 28 日，已經守護這裡三百六十歲囉！',
      en: 'I am Li-Ho—named after the Taiwanese greeting and inspired by the ancient wooden tiger instrument Yu, guarding this temple for 360 years!',
      ja: '禮虎（リホ）は台湾語の挨拶「你好」と祭孔古楽器「敔」に由来し、360年間ここを見守っています！',
      ko: '리호는 대만어 인사말과 제례 고악기 ‘어(敔)’에서 유래했으며 360년째 이곳을 지키고 있어요!',
    },
    action: {
      label: {
        'zh-TW': '來挑戰君子養成記 ▶',
        en: 'Try Path of the Scholar ▶',
        ja: '君子養成記に挑戦 ▶',
        ko: '군자 양성기 도전 ▶',
      },
      target: SCREENS.T2_S1_ETIQUETTE,
      isTrack2: true,
    },
  },
  {
    voiceId: 'ai_kb_roof',
    keywords: [
      '貓頭鷹', '鴟鴞', '屋頂', '屋脊', '通天筒', '藏經筒', '彩蛋', '大成殿',
      'owl', 'owls', 'roof', 'dacheng', 'tongtian', 'フクロウ', '屋根', '大成殿', '올빼미', '지붕', '대성전',
    ],
    reply: {
      'zh-TW':
        '你觀察得真仔細！大成殿屋頂有兩大建築彩蛋：兩側直指天際的「通天筒」象徵才高八斗與秦火藏經；垂脊上整排的泥塑貓頭鷹叫「鴟鴞」，古人視其為惡鳥，卻能受夫子仁德感化棲息殿頂，代表孔子「有教無類」的博大胸懷！',
      en: 'Great observation! Dacheng Hall’s roof features Tongtian Columns for scholarship and terracotta Chixiao owls symbolizing Education for All.',
      ja: '大成殿の屋根には通天筒と、有教無類を象徴するフクロウの鴟鴞が並んでいます！',
      ko: '대성전 지붕의 통천통은 높은 학식을, 올빼미 치효는 차별 없는 교육 유교무류를 상징해요!',
    },
    action: {
      label: {
        'zh-TW': '前往 #9 大成殿特色分頁 →',
        en: 'Open #9 Dacheng Hall Tour →',
        ja: '#9 大成殿の詳細ページへ →',
        ko: '#9 대성전 특징 페이지로 →',
      },
      target: SCREENS.T1_BUILDING_DETAIL,
      extra: { activeBuildingId: 'dacheng', activeFeatureId: 'chixiao', selectedLandmarkId: 9 },
    },
  },
  {
    voiceId: 'ai_kb_minglun',
    keywords: [
      '明倫堂', '大學', '壁書', '忠孝節義', '入德之門', '書院', '講堂',
      'minglun', 'lecture', 'great learning', '明倫堂', '見どころ', '명륜당', '특징', '대학',
    ],
    reply: {
      'zh-TW':
        '明倫堂創立於西元 1665 年，是全臺首學的古講堂！堂內正中央高懸仿趙孟頫筆意的巨幅「大學」壁書，還有「忠孝節義」四字古匾與抬樑大木結構，展現「左學右廟」的傳統儒學風華！',
      en: 'Founded in 1665, Minglun Hall is Taiwan’s oldest Confucian lecture hall, featuring the monumental Great Learning wall and Four Virtues plaques.',
      ja: '1665年創立の明倫堂は台湾最古の講堂で、巨幅の「大学」壁書と忠孝節義の扁額が掲げられています！',
      ko: '1665년 세워진 명륜당은 대만 최초 관학 강당으로, 거대한 대학 벽서와 충효절의 현판이 보존되어 있어요!',
    },
    action: {
      label: {
        'zh-TW': '前往 #4 明倫堂特色分頁 →',
        en: 'Open #4 Minglun Hall Tour →',
        ja: '#4 明倫堂の詳細ページへ →',
        ko: '#4 명륜당 특징 페이지로 →',
      },
      target: SCREENS.T1_BUILDING_DETAIL,
      extra: { activeBuildingId: 'minglun', activeFeatureId: 'daxue', selectedLandmarkId: 4 },
    },
  },
  {
    voiceId: 'ai_kb_liuyi',
    keywords: [
      '六佾舞', '八佾舞', '佾舞', '籥', '翟', '三獻禮', '祭孔',
      'six-row', 'dance', 'liuyi', '六佾', '舞', '육일무', '팔일무',
    ],
    reply: {
      'zh-TW':
        '臺南孔廟依循清代古制演出「六佾舞」，共有六行六列三十六位佾生（而非天子規格的八佾舞）。舞者左手持三孔竹笛「籥」象徵文德、右手秉雉尾「翟」象徵文采，並在初獻、亞獻、終獻三獻禮中展現儒家禮樂之美！',
      en: 'Tainan Confucius Temple preserves the Qing-era Six-Row Dance with 36 dancers holding Yu flutes and Di feather plumes across Three Offerings.',
      ja: '台南孔子廟は36名による六佾の舞と三献の礼を清代の古制のまま継承しています！',
      ko: '타이난 공묘는 36명의 일생이 약과 적을 들고 추는 청대 고제 육일무를 전승합니다!',
    },
    action: {
      label: {
        'zh-TW': '觀看六佾舞典藏 →',
        en: 'Watch Six-Row Dance →',
        ja: '六佾の舞アーカイブへ →',
        ko: '육일무 아카이브 보기 →',
      },
      target: SCREENS.T1_LIUYI,
    },
  },
  {
    voiceId: 'ai_kb_plaques',
    keywords: [
      '萬世師表', '匾額', '御匾', '康熙', '雍正', '乾隆', '下馬碑',
      'plaque', 'plaques', 'imperial', 'stele', 'kangxi', '扁額', '萬世師表', '현판', '만세사표',
    ],
    reply: {
      'zh-TW':
        '大成殿高懸歷代皇帝御賜匾額，其中全臺最早的是清康熙二十三年（1684 年）御賜的「萬世師表」，接著有雍正「生民未有」與乾隆「與天地參」；東大成坊外還立有 1687 年「下馬碑」，提醒文武百官行經聖廟皆須下馬步行致敬！',
      en: 'Dacheng Hall houses imperial plaques from Kangxi, Yongzheng, and Qianlong, plus the 1687 Dismounting Stele honoring teachers.',
      ja: '大成殿には康熙帝・雍正帝・乾隆帝の御賜扁額が並び、東門外には下馬碑が立っています！',
      ko: '대성전에는 강희·옹정·건륭제의 어사 현판이 걸려 있으며 바깥에는 하마비가 서 있어요!',
    },
    action: {
      label: {
        'zh-TW': '開啟御匾虛擬巡禮 →',
        en: 'Open Imperial Plaques →',
        ja: '御賜扁額巡りへ →',
        ko: '어사 현판 투어 열기 →',
      },
      target: SCREENS.T1_PLAQUES,
    },
  },
  {
    voiceId: 'ai_kb_music',
    keywords: [
      '編鐘', '雅樂', '十三音', '樂器', '音樂', '以成書院',
      'bell', 'yayue', 'music', '編鐘', '雅楽', '편종', '아악', '음악',
    ],
    reply: {
      'zh-TW':
        '臺南孔廟由創立於 1835 年的「以成書院」保存祭孔古樂「雅樂十三音」，包含八音之首的青銅編鐘、石質編磬與我的原型「敔」！想親手敲敲看十六枚青銅編鐘嗎？',
      en: 'Yicheng Academy preserves the 13-Tone Yayue orchestra—including bronze Bianzhong bells, stone chimes, and the wooden tiger Yu!',
      ja: '以成書院が雅楽十三音と青銅編鐘・古楽器「敔」を守り続けています！',
      ko: '이성서원이 아악 13음과 청동 편종, 그리고 저의 원형 악기 어(敔)를 계승하고 있어요!',
    },
    action: {
      label: {
        'zh-TW': '體驗敲擊青銅編鐘 ▶',
        en: 'Play Bronze Bells ▶',
        ja: '青銅編鐘を体験 ▶',
        ko: '청동 편종 연주 ▶',
      },
      target: SCREENS.T2_S2_BIANCHONG,
    },
  },
  {
    voiceId: 'ai_kb_exam',
    keywords: [
      '考試', '祈福', '文昌', '功名', '魁星', '學業',
      'exam', 'pray', 'study', 'wenchang', '学業', '試験', '祈願', '文昌閣', '시험', '합격', '문창각',
    ],
    reply: {
      'zh-TW':
        '祈求學業進步或金榜題名，一定要拜訪孔廟東北角的「文昌閣」（一樓方、二樓圓、三樓八角，奉祀文昌帝君與魁星爺），也可以先在這裡完成「君子養成記」領取專屬的數位君子御守帶回家喔！',
      en: 'For academic blessings, visit Wenchang Pavilion in the northeast corner—or complete the Scholar Challenge here for your Digital Omamori!',
      ja: '学業成就を祈るなら文昌閣へ！ここで君子養成記に挑戦してデジタル御守も受け取れますよ！',
      ko: '학업 성취를 기원한다면 문창각을 방문해 보세요! 여기서 군자 양성기를 완주해 디지털 부적도 받을 수 있어요!',
    },
    action: {
      label: {
        'zh-TW': '開啟君子修煉領御守 ▶',
        en: 'Claim Digital Omamori ▶',
        ja: 'デジタル御守を獲得 ▶',
        ko: '디지털 부적 받기 ▶',
      },
      target: SCREENS.T2_S1_ETIQUETTE,
      isTrack2: true,
    },
  },
  {
    voiceId: 'ai_kb_privacy',
    keywords: [
      '隱私', '照片', '拍照', '儲存', '安全',
      'privacy', 'photo', 'storage', 'プライバシー', '写真', '개인정보', '사진',
    ],
    reply: {
      'zh-TW':
        '請完全放心！本透明 OLED 智慧屏採用 NVIDIA Jetson 邊緣端 Zero-Storage 零儲存隱私架構，作揖照與數位御守只在本地記憶體暫存五分鐘供您掃碼下載，逾時或離席四十五秒即徹底銷毀，絕不保存個人影像。',
      en: 'Rest assured! Our Zero-Storage architecture keeps photos in RAM for at most 5 minutes and never writes personal images to disk.',
      ja: 'ご安心ください！Zero-Storage設計により、写真は本体に一切保存されず最大5分で自動消去されます。',
      ko: '안심하세요! Zero-Storage 설계로 사진은 기기에 저장되지 않고 최대 5분 후 자동 삭제됩니다.',
    },
    action: null,
  },
];

const FALLBACK_REPLY = {
  'zh-TW':
    '好問題！全臺首學臺南孔廟創建於 1665 年，有超過三百六十年歷史。你可以點選「多模態智慧導覽」探索大成殿、明倫堂、御賜匾額與六佾舞，或是挑戰「君子養成記」與我一起敲編鐘、誦論語、領取數位君子御守喔！',
  en: 'Great question! Founded in 1665, Tainan Confucius Temple invites you to explore Dacheng Hall, Minglun Hall, plaques, and the Scholar Challenge!',
  ja: '素晴らしい質問です！1665年創立の台南孔子廟で、大成殿や明倫堂、君子養成記をぜひ体験してください！',
  ko: '좋은 질문이에요! 1665년 창건된 타이난 공묘에서 대성전과 명륜당, 군자 양성기를 체험해 보세요!',
};

const FALLBACK_ACTION_LABEL = {
  'zh-TW': '前往 3D 鳥瞰互動地圖 →',
  en: 'Explore 3D Aerial Map →',
  ja: '3D 鳥瞰マップへ →',
  ko: '3D 조감도 보러 가기 →',
};

function matchOfflineKnowledge(question, lang) {
  const q = (question || '').toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const item of KNOWLEDGE_GRAPH) {
    let score = 0;
    for (const kw of item.keywords) {
      if (q.includes(kw.toLowerCase())) score += kw.length;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  if (best) {
    return {
      voiceId: best.voiceId,
      reply: best.reply[lang] || best.reply['zh-TW'],
      action: best.action
        ? {
            label: best.action.label[lang] || best.action.label['zh-TW'],
            target: best.action.target,
            isTrack2: best.action.isTrack2,
            extra: best.action.extra,
          }
        : null,
    };
  }
  return {
    voiceId: 'ai_kb_fallback',
    reply: FALLBACK_REPLY[lang] || FALLBACK_REPLY['zh-TW'],
    action: {
      label: FALLBACK_ACTION_LABEL[lang] || FALLBACK_ACTION_LABEL['zh-TW'],
      target: SCREENS.T1_MAP,
    },
  };
}

const ACTION_KEY_MAP = {
  dacheng: {
    label: { 'zh-TW': '前往 #9 大成殿特色分頁 →', en: 'Open #9 Dacheng Hall Tour →', ja: '#9 大成殿の詳細ページへ →', ko: '#9 대성전 특징 페이지로 →' },
    target: SCREENS.T1_BUILDING_DETAIL,
    extra: { activeBuildingId: 'dacheng', activeFeatureId: 'tongtian', selectedLandmarkId: 9 },
  },
  minglun: {
    label: { 'zh-TW': '前往 #4 明倫堂特色分頁 →', en: 'Open #4 Minglun Hall Tour →', ja: '#4 明倫堂の詳細ページへ →', ko: '#4 명륜당 특징 페이지로 →' },
    target: SCREENS.T1_BUILDING_DETAIL,
    extra: { activeBuildingId: 'minglun', activeFeatureId: 'daxue', selectedLandmarkId: 4 },
  },
  plaques: {
    label: { 'zh-TW': '開啟御匾虛擬巡禮 →', en: 'Open Imperial Plaques →', ja: '御賜扁額巡りへ →', ko: '어사 현판 투어 열기 →' },
    target: SCREENS.T1_PLAQUES,
  },
  liuyi: {
    label: { 'zh-TW': '觀看六佾舞典藏 →', en: 'Watch Six-Row Dance →', ja: '六佾の舞アーカイブへ →', ko: '육일무 아카이브 보기 →' },
    target: SCREENS.T1_LIUYI,
  },
  bianzhong: {
    label: { 'zh-TW': '體驗敲擊青銅編鐘 ▶', en: 'Play Bronze Bells ▶', ja: '青銅編鐘を体験 ▶', ko: '청동 편종 연주 ▶' },
    target: SCREENS.T2_S2_BIANCHONG,
  },
  track2: {
    label: { 'zh-TW': '來挑戰君子養成記 ▶', en: 'Try Path of the Scholar ▶', ja: '君子養成記に挑戦 ▶', ko: '군자 양성기 도전 ▶' },
    target: SCREENS.T2_S1_ETIQUETTE,
    isTrack2: true,
  },
  map: {
    label: { 'zh-TW': '前往 3D 鳥瞰互動地圖 →', en: 'Explore 3D Aerial Map →', ja: '3D 鳥瞰マップへ →', ko: '3D 조감도 보러 가기 →' },
    target: SCREENS.T1_MAP,
  },
};

async function askLocalEdgeAi(question, history, lang) {
  if (lihoVoice.edgeAiBase === null) throw new Error('Edge AI disabled on static host');
  const res = await fetch(`${lihoVoice.edgeAiBase}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, history, lang }),
  });
  if (!res.ok) throw new Error(`Edge AI HTTP ${res.status}`);
  const data = await res.json();
  if (!data || !data.reply) throw new Error('Empty Edge AI reply');
  const actDef = data.actionKey && ACTION_KEY_MAP[data.actionKey];
  return {
    voiceId: null, // Dynamic answer -> spoken in real-time by 1:1 Cloned Qwen3-TTS on :8767!
    reply: data.reply.trim(),
    action: actDef
      ? {
          label: actDef.label[lang] || actDef.label['zh-TW'],
          target: actDef.target,
          isTrack2: actDef.isTrack2,
          extra: actDef.extra,
        }
      : null,
  };
}

async function askGeminiLive(question, apiKey, lang) {
  const langInstruction = {
    'zh-TW': '請用溫潤、親切的繁體中文，以 2~3 句精簡回答。',
    en: 'Please reply warmly and concisely in natural English in 2-3 sentences.',
    ja: '温かく丁寧な日本語で2〜3文で簡潔に答えてください。',
    ko: '따뜻하고 친절한 한국어로 2~3문장으로 간결하게 답해주세요.',
  }[lang] || '請用繁體中文精簡回答。';

  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      model: 'gemini-4-hydrogen',
      system_instruction: `你是臺南孔廟 360 歲的文化守護大使「禮虎 Li-Ho」（原型來自祭孔古樂器敔）。注意臺南孔廟為「六佾舞」而非八佾舞。${langInstruction}`,
      input: question,
      store: false,
    }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  // Support both Interactions API steps[].content[] and legacy outputs[]
  const steps = data.steps || data.outputs || [];
  for (let i = steps.length - 1; i >= 0; i -= 1) {
    const step = steps[i];
    const items = Array.isArray(step.content) ? step.content : [step];
    for (const item of items) {
      if (item && item.type === 'text' && item.text) {
        return { voiceId: null, reply: item.text.trim(), action: null };
      }
    }
  }
  throw new Error('Empty Gemini output');
}

export function mountAiConcierge(overlayEl, { onClose } = {}) {
  let activeLang = appState.lang;
  let shellMounted = false;
  let isOpen = false;
  let messages = [
    {
      role: 'liho',
      voiceId: 'ai_welcome',
      text: (AI_UI[activeLang] || AI_UI['zh-TW']).welcome,
      action: null,
    },
  ];
  let isListening = false;
  let isThinking = false;
  let activeRec = null;
  let lastSubmitAt = 0;
  let lastVoiceUiKey = '';
  let avatarRelaxTimer = null;

  const setAiAvatarClip = (clip, { loop = true, relaxAfterMs = 0 } = {}) => {
    clearTimeout(avatarRelaxTimer);
    const v = overlayEl.querySelector('#ai-liho-video');
    if (!v) return;
    switchLihoMotion(v, clip, { loop, sfx: false, restartIfSame: !loop });
    if (relaxAfterMs > 0) {
      avatarRelaxTimer = setTimeout(() => {
        if (!isThinking && isOpen) {
          const cur = overlayEl.querySelector('#ai-liho-video');
          if (cur) switchLihoMotion(cur, 'wave', { loop: true, sfx: false });
        }
      }, relaxAfterMs);
    }
  };

  // Block click propagation inside modal so clicks never wake/skip underlying screens
  overlayEl.addEventListener('click', (e) => e.stopPropagation());

  const stopMic = () => {
    if (activeRec) {
      const rec = activeRec;
      activeRec = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        // ignore
      }
    }
    isListening = false;
    syncMicBtn();
  };

  const getUi = () => AI_UI[appState.lang] || AI_UI['zh-TW'];

  const syncMicBtn = () => {
    const micBtn = overlayEl.querySelector('#btn-ai-mic');
    if (!micBtn) return;
    const ui = getUi();
    micBtn.className = `pill-btn ${isListening ? 'pill-gold-mini' : 'pill-red'}`;
    micBtn.textContent = isListening ? ui.micListening : ui.micIdle;
  };

  const syncModeBadge = () => {
    const badge = overlayEl.querySelector('#ai-mode-badge');
    if (!badge) return;
    const ui = getUi();
    const st = lihoVoice.getStatus();
    badge.textContent = st.edgeAiReady ? ui.modeEdge : st.hasGeminiKey ? ui.modeGemini : ui.modeOffline;
  };

  /**
   * Lightweight in-place update of ONLY the Play/Pause button text on existing bubbles.
   * ZERO innerHTML teardown -> ZERO flickering, ZERO focus loss, ZERO animation replay!
   */
  const syncVoiceButtons = () => {
    if (!isOpen || !shellMounted) return;
    const snap = lihoVoice.getStatus();
    const key = `${snap.speaking}|${snap.paused}|${snap.lineId}|${snap.hasGeminiKey}|${snap.edgeAiReady}|${appState.lang}`;
    if (key === lastVoiceUiKey) return;
    lastVoiceUiKey = key;

    syncModeBadge();
    const ui = getUi();
    const btns = overlayEl.querySelectorAll('.ai-replay-btn');
    btns.forEach((btn) => {
      const idx = Number(btn.dataset.voiceIdx);
      const m = messages[idx];
      if (!m) return;
      const isPlayingThis =
        snap.speaking &&
        ((m.voiceId && snap.lineId === m.voiceId) || (!m.voiceId && snap.text === m.text));
      btn.classList.toggle('playing', isPlayingThis);
      btn.textContent = isPlayingThis ? (snap.paused ? ui.btnResume : ui.btnPause) : ui.btnSpeak;
    });
  };

  const createMessageNode = (m, idx, animate = true) => {
    const ui = getUi();
    const snap = lihoVoice.getStatus();
    const isPlayingThis =
      m.role === 'liho' &&
      snap.speaking &&
      ((m.voiceId && snap.lineId === m.voiceId) || (!m.voiceId && snap.text === m.text));
    const voiceBtnLabel = isPlayingThis ? (snap.paused ? ui.btnResume : ui.btnPause) : ui.btnSpeak;

    const div = document.createElement('div');
    div.className = `ai-msg ${m.role}`;
    if (!animate) div.style.animation = 'none';

    const textEl = document.createElement('div');
    textEl.textContent = m.text;
    div.appendChild(textEl);

    if (m.role === 'liho') {
      const footer = document.createElement('div');
      footer.className = 'ai-msg-footer';

      if (m.action) {
        const actionBtn = document.createElement('button');
        actionBtn.type = 'button';
        actionBtn.className = 'ai-action-chip';
        actionBtn.textContent = m.action.label;
        actionBtn.addEventListener('click', () => {
          close();
          if (m.action.isTrack2) resetTrack2Progress();
          navigate(m.action.target, m.action.extra || {});
        });
        footer.appendChild(actionBtn);
      } else {
        footer.appendChild(document.createElement('span'));
      }

      const replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.className = `ai-replay-btn ${isPlayingThis ? 'playing' : ''}`;
      replayBtn.dataset.voiceIdx = String(idx);
      replayBtn.textContent = voiceBtnLabel;
      replayBtn.addEventListener('click', () => {
        stopMic();
        lihoVoice.unlockAudio();
        lihoVoice.toggleLine(m.voiceId || null, m.text, { lang: appState.lang, showSubtitle: false });
      });
      footer.appendChild(replayBtn);
      div.appendChild(footer);
    }

    return div;
  };

  const scrollLogToBottom = () => {
    const logEl = overlayEl.querySelector('#ai-chat-log');
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  };

  const setThinkingBubble = (show) => {
    const logEl = overlayEl.querySelector('#ai-chat-log');
    if (!logEl) return;
    const existing = logEl.querySelector('#ai-thinking-bubble');
    if (show && !existing) {
      const b = document.createElement('div');
      b.id = 'ai-thinking-bubble';
      b.className = 'ai-msg liho';
      b.textContent = getUi().thinking;
      logEl.appendChild(b);
      scrollLogToBottom();
    } else if (!show && existing) {
      existing.remove();
    }
  };

  /**
   * Builds the shell DOM ONCE on open or when language changes.
   */
  const mountShell = () => {
    const ui = getUi();
    const st = lihoVoice.getStatus();
    shellMounted = true;
    lastVoiceUiKey = '';

    overlayEl.innerHTML = `
      <div class="glass-card ai-panel">
        <div class="ai-header">
          <div class="ai-header-left">
            <div class="ai-liho-video-wrap">
              ${renderLihoMotionHtml({
                id: 'ai-liho-video',
                clip: 'wave',
                loop: true,
                sfx: false,
                className: 'ai-liho-video',
              })}
            </div>
            <div>
              <div class="ai-header-title">${ui.title}</div>
              <span class="ai-mode-badge" id="ai-mode-badge">
                ${st.edgeAiReady ? ui.modeEdge : st.hasGeminiKey ? ui.modeGemini : ui.modeOffline}
              </span>
            </div>
          </div>
          <button type="button" class="pill-btn pill-red" id="btn-ai-close" style="padding: 0.7cqh 2.6cqw; font-size: 2.5cqw;">
            ${ui.close}
          </button>
        </div>

        <div class="ai-chat-log" id="ai-chat-log"></div>

        <div class="ai-quick-chips">
          ${ui.quickQuestions
            .map((q) => `<button type="button" class="ai-quick-btn" data-q="${q}">${q}</button>`)
            .join('')}
        </div>

        <form class="ai-input-row" id="ai-form">
          <button type="button" class="pill-btn pill-red" id="btn-ai-mic" style="padding: 1.1cqh 2.6cqw;">
            ${ui.micIdle}
          </button>
          <input
            type="text"
            id="ai-input"
            class="ai-text-input"
            placeholder="${ui.placeholder}"
            autocomplete="off"
          />
          <button type="submit" class="pill-btn pill-gold-mini" style="padding: 1.1cqh 3cqw;">
            ${ui.send}
          </button>
        </form>
      </div>
    `;

    const logEl = overlayEl.querySelector('#ai-chat-log');
    messages.forEach((m, idx) => {
      logEl.appendChild(createMessageNode(m, idx, idx === messages.length - 1));
    });
    scrollLogToBottom();
    activateLihoMotion(overlayEl);

    overlayEl.querySelector('#btn-ai-close').addEventListener('click', close);

    overlayEl.querySelectorAll('.ai-quick-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleQuestion(btn.dataset.q));
    });

    overlayEl.querySelector('#ai-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = overlayEl.querySelector('#ai-input');
      const q = input.value.trim();
      if (!q) return;
      input.value = '';
      handleQuestion(q);
    });

    overlayEl.querySelector('#btn-ai-mic').addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        // Never auto-loop question 0 when mic is unavailable; guide user cleanly instead!
        const input = overlayEl.querySelector('#ai-input');
        if (input) {
          input.placeholder = ui.micUnsupported;
          input.focus();
        }
        return;
      }
      if (isListening) {
        stopMic();
        return;
      }

      // Stop Li-Ho speaking FIRST so the mic never hears speaker echo!
      lihoVoice.stop();
      stopMic();
      isListening = true;
      syncMicBtn();

      const rec = new SR();
      activeRec = rec;
      rec.lang = ui.recLang;
      rec.continuous = false;
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (evt) => {
        const transcript =
          evt.results && evt.results[0] && evt.results[0][0] ? evt.results[0][0].transcript.trim() : '';
        // Immediately destroy mic BEFORE Li-Ho replies -> ZERO acoustic echo loop!
        stopMic();
        if (transcript) {
          handleQuestion(transcript);
        }
      };
      rec.onerror = () => {
        stopMic();
        const input = overlayEl.querySelector('#ai-input');
        if (input) {
          input.placeholder = ui.micDenied;
        }
      };
      rec.onend = () => {
        if (activeRec === rec) {
          activeRec = null;
          isListening = false;
          syncMicBtn();
        }
      };

      try {
        rec.start();
      } catch {
        stopMic();
      }
    });
  };

  const appendMessage = (msg) => {
    messages.push(msg);
    const logEl = overlayEl.querySelector('#ai-chat-log');
    if (logEl) {
      logEl.appendChild(createMessageNode(msg, messages.length - 1, true));
      scrollLogToBottom();
    }
  };

  const handleQuestion = async (rawQ) => {
    const q = (rawQ || '').trim();
    const now = Date.now();
    // Anti-reentrancy & 400ms debounce guard: prevents duplicate submissions / skipping-record loops
    if (!q || isThinking || now - lastSubmitAt < 400) return;
    lastSubmitAt = now;
    isThinking = true;

    stopMic();
    lihoVoice.stop();
    const lang = appState.lang;
    playBronzeBell(587.33, 0.8, 0.1);
    appendMessage({ role: 'user', text: q });
    setThinkingBubble(true);
    setAiAvatarClip('read_analects', { loop: true });

    let answer;
    const isExactQuickChip = getUi().quickQuestions.includes(q);
    const key = lihoVoice.geminiApiKey;

    if (isExactQuickChip && !key && !lihoVoice.edgeAiReady) {
      await new Promise((r) => setTimeout(r, 200));
      answer = matchOfflineKnowledge(q, lang);
    } else if (lihoVoice.edgeAiReady && !isExactQuickChip) {
      // Real open-ended question -> Local M4 Pro Edge LLM Brain + Real-Time 1:1 Cloned Voice!
      try {
        answer = await askLocalEdgeAi(q, messages.slice(0, -1), lang);
      } catch {
        answer = matchOfflineKnowledge(q, lang);
      }
    } else if (isExactQuickChip) {
      // Quick chip: instant studio-perfected offline 1:1 cloned response (<20ms)!
      await new Promise((r) => setTimeout(r, 180));
      answer = matchOfflineKnowledge(q, lang);
    } else if (key) {
      try {
        answer = await askGeminiLive(q, key, lang);
      } catch {
        answer = matchOfflineKnowledge(q, lang);
      }
    } else {
      // Probe Edge AI once in case it just finished warming up
      const readyNow = await lihoVoice.probeEdgeAi();
      if (readyNow) {
        try {
          answer = await askLocalEdgeAi(q, messages.slice(0, -1), lang);
        } catch {
          answer = matchOfflineKnowledge(q, lang);
        }
      } else {
        await new Promise((r) => setTimeout(r, 220));
        answer = matchOfflineKnowledge(q, lang);
      }
    }

    isThinking = false;
    setThinkingBubble(false);

    // If user closed modal while thinking, do not speak
    if (!isOpen) return;

    setAiAvatarClip('eureka', { loop: false, relaxAfterMs: 4600 });
    appendMessage({ role: 'liho', voiceId: answer.voiceId || null, text: answer.reply, action: answer.action });
    lihoVoice.unlockAudio();
    lihoVoice.speakLine(answer.voiceId || null, answer.reply, { lang, showSubtitle: false });
  };

  // ONLY sync inline button state on voice state transitions — NEVER rebuild innerHTML!
  lihoVoice.subscribe((snap, eventKind) => {
    if (eventKind === 'progress') return;
    syncVoiceButtons();
  });

  const open = () => {
    // If already open, do NOT re-trigger speaking the last message!
    if (isOpen && !overlayEl.classList.contains('hidden')) {
      return;
    }
    const langChanged = activeLang !== appState.lang;
    if (langChanged) {
      activeLang = appState.lang;
      messages = [{ role: 'liho', voiceId: 'ai_welcome', text: getUi().welcome, action: null }];
      shellMounted = false;
    }

    isOpen = true;
    overlayEl.classList.remove('hidden');
    if (!shellMounted) {
      mountShell();
    } else {
      syncVoiceButtons();
    }
    // Refresh live M4 Pro Edge AI connection status in background
    lihoVoice.probeEdgeAi().then(() => syncModeBadge());

    const lastMsg = messages[messages.length - 1];
    lihoVoice.unlockAudio();
    lihoVoice.speakLine(lastMsg.voiceId || null, lastMsg.text, { lang: appState.lang, showSubtitle: false });
  };

  const close = () => {
    clearTimeout(avatarRelaxTimer);
    stopMic();
    isOpen = false;
    isThinking = false;
    lihoVoice.stop();
    overlayEl.classList.add('hidden');
    if (onClose) onClose();
  };

  const api = { open, close };
  activeConciergeSingleton = api;
  return api;
}
