/* ==========================================================================
   Unified Li-Ho Voice Engine v5.1 — Baritone Male Voice Edition
   - Consistent warm mid-low male baritone across ALL 32 lines + AI Q&A
   - Priority 1: Official MP3 (Neo_子墨_穩健) / Studio Pre-rendered Audio
   - Priority 2: Gemini 3.8 Flash TTS (Charon / Orus / Enceladus / Alnilam)
                 with in-memory Blob cache (zero backend, instant studio baritone!)
   - Priority 3: GitHub Open-Source Local TTS API (CosyVoice / GPT-SoVITS / Fish Speech)
   - Priority 4: Local Baritone Male .m4a + Web Audio Warm Baritone Mastering EQ
   - Priority 5: Male-First Browser Voice (Rocko / Reed / YunJhe, pitch 0.80, rate 0.93)
   ========================================================================== */

export const LIHO_SCRIPT = {
  s1_wake: {
    'zh-TW': '有朋自遠方來，不亦樂乎！',
    en: 'Is it not a joy to have friends come from afar!',
    ja: '朋あり遠方より来たる、また楽しからずや！',
    ko: '벗이 먼 곳에서 찾아오니 또한 즐겁지 아니한가!',
  },
  s2_intro: {
    'zh-TW': '歡迎參觀臺南孔廟！你好，我是禮虎 Li-Ho，守護孔廟三百六十歲囉！今天由我帶你探索古禮！',
    en: 'Welcome to Tainan Confucius Temple! Hello, I am Li-Ho, guardian of this temple for 360 years. Let us explore ancient rites!',
    ja: '台南孔子廟へようこそ！こんにちは、禮虎（リホ）です。360年間ここを見守ってきました。一緒に古礼を巡りましょう！',
    ko: '타이난 공묘에 오신 것을 환영해요! 저는 360년 동안 이곳을 지켜온 리호(Li-Ho)입니다. 함께 고례를 탐험해 봐요!',
  },
  map_dacheng: {
    'zh-TW': '這裡是臺南孔廟最神聖的大成殿！抬頭看看屋頂，通天筒象徵才高八斗，成群的貓頭鷹鴟鴞，代表孔子有教無類的胸懷！',
    en: 'This is Dacheng Hall! The Tongtian columns on the roof symbolize lofty scholarship, and the owls represent Education for All.',
    ja: 'ここが中心殿の大成殿です！屋根の通天筒は高い学識を、フクロウの鴟鴞は「有教無類」を象徴しています。',
    ko: '여기가 대성전입니다! 지붕의 통천통은 높은 학식을, 올빼미 치효는 차별 없는 교육을 상징해요.',
  },
  map_egg_tongtian: {
    'zh-TW': '這兩根直指天際的通天筒又叫藏經筒，傳說古代士人藏經護典，也讚頌孔子學識通達天聽。',
    en: 'These twin Tongtian columns celebrate the preservation of Confucian classics and scholarship reaching the heavens.',
    ja: '屋根に立つ通天筒は、経典を守った故事と天に通じる深い学識を讃えています。',
    ko: '하늘을 향한 통천통은 경전을 지켜낸 고사와 하늘에 닿는 깊은 학식을 기립니다.',
  },
  map_egg_chixiao: {
    'zh-TW': '屋脊上排排站的泥塑貓頭鷹叫鴟鴞，原被視為惡鳥，卻受孔子仁德感化棲息殿頂，象徵有教無類！',
    en: 'The roof owls called Chixiao were tamed by Confucius’s benevolence, symbolizing Education for All.',
    ja: '軒先に並ぶ鴟鴞は孔子の徳に感化され、分け隔てなく教える「有教無類」の象徴となりました。',
    ko: '처마의 올빼미 치효는 공자의 인덕에 감화되어 차별 없는 교육 ‘유교무류’를 상징합니다.',
  },
  map_minglun: {
    'zh-TW': '明倫堂是昔日臺灣府學的講學中心，堂內高懸大學之道壁書，展現左學右廟的儒學格局。',
    en: 'Minglun Hall was the historic lecture hall of Taiwan’s first public academy, featuring the Great Learning wall.',
    ja: '明倫堂は台湾府学の講堂として使われ、堂内には「大学」の壁書が掲げられています。',
    ko: '명륜당은 대만 최초 관학의 강당으로, 내부에 장엄한 대학 벽서가 모셔져 있습니다.',
  },
  map_chongsheng: {
    'zh-TW': '大成殿後方的崇聖祠奉祀孔子五代先祖，提醒我們慎終追遠、飲水思源的孝道精神。',
    en: 'Chongsheng Shrine honors five generations of Confucius’s ancestors, celebrating filial gratitude.',
    ja: '大成殿の背後にある崇聖祠は孔子五代の先祖を祀り、孝道の精神を伝えています。',
    ko: '대성전 뒤편의 숭성사는 공자의 5대 선조를 모시며 효도의 근본을 되새깁니다.',
  },
  map_gate: {
    'zh-TW': '大成門不畫門神，而是釘上一百零八顆尊貴門釘，代表不敢在夫子門前賣文章的謙卑禮敬。',
    en: 'Dacheng Gate has 108 wooden studs instead of door gods, honoring Confucius with humility.',
    ja: '大成門は門神を描かず108個の門釘を配し、孔子への深い敬意を表しています。',
    ko: '대성문은 문신 대신 108개의 문못을 달아 공자에 대한 겸손을 표현합니다.',
  },
  map_panchi: {
    'zh-TW': '半月形的泮池是官學象徵，古時候秀才考中府學就叫做入泮，池畔綠蔭清幽迷人喔。',
    en: 'The crescent Panchi Pond marks an official Confucian academy—passing the scholar exam was called entering the pond.',
    ja: '半月形の泮池は官学の象徴で、科挙の秀才合格を「入泮」と呼びました。',
    ko: '반달 모양의 반지는 관학의 상징으로, 과거에 급제해 입학함을 ‘입반’이라 불렀습니다.',
  },
  // v5.0 Dedicated Building Showcase — Dacheng Hall (#9)
  bldg_dacheng_intro: {
    'zh-TW': '歡迎來到大成殿專屬導覽！請點選畫面上的金色光圈，或下方特色按鈕，由我禮虎為你揭曉五大建築彩蛋！',
    en: 'Welcome to the Dacheng Hall architectural showcase! Tap any glowing golden ring or feature button below to uncover its five secrets.',
    ja: '大成殿の専用ガイドへようこそ！光るリングや下のボタンを押して、5つの建築の秘密を一緒に見ていきましょう！',
    ko: '대성전 전용 가이드에 오신 것을 환영해요! 빛나는 황금 고리나 아래 특징 버튼을 눌러 다섯 가지 건축 비밀을 확인해 보세요!',
  },
  bldg_dacheng_tongtian: {
    'zh-TW': '你看屋頂正脊兩側高高立起的圓筒，這叫「通天筒」，也稱藏經筒！傳說秦火焚書時士人藏經於煙囪，也象徵孔子學問才高八斗、通達天聽，是孔廟獨一無二的建築彩蛋！',
    en: 'Look at the twin cylindrical columns rising from the roof ridge—called Tongtian Columns. Legend links them to preserving Confucian classics during ancient book burnings, symbolizing towering scholarship reaching Heaven.',
    ja: '大屋根の両端に立つ円筒が「通天筒（蔵経筒）」です。焚書坑儒の際に経典を守った故事に由来し、天に通じる深い学識を象徴しています。',
    ko: '지붕 양끝에 우뚝 솟은 원통이 바로 ‘통천통(장경통)’이에요! 고대 유가 경전을 지켜낸 고사와 하늘에 닿는 높은 학식을 상징하는 공묘만의 건축 비밀입니다.',
  },
  bldg_dacheng_chixiao: {
    'zh-TW': '仔細看屋頂垂脊上一整排可愛的泥塑貓頭鷹，古時候叫「鴟鴞」！本來古人以為牠是不祥惡鳥，卻受到孔子仁德感化飛來棲息殿頂，象徵夫子「有教無類」的博大胸懷喔！',
    en: 'Spot the rows of terracotta owls called Chixiao perched along the curved eaves! Once feared as ill-omened birds, they were tamed by Confucius’s virtue—symbolizing Education for All.',
    ja: '屋根の軒先にずらりと並ぶフクロウの彫刻は「鴟鴞」と呼ばれます。孔子の徳に感化されて集まったとされ、「有教無類」の象徴です。',
    ko: '지붕 추녀 끝에 줄지어 앉은 귀여운 올빼미 조각을 ‘치효’라고 해요! 공자의 인덕에 감화되어 내려앉았다는 이야기로 ‘유교무류’를 상징합니다.',
  },
  bldg_dacheng_pagoda: {
    'zh-TW': '大成殿屋頂正中央有座七層至九層的精緻寶塔，左右還有雙龍朝護！這叫「雙龍護塔」，除了鎮殿辟邪、保佑文運昌隆，也象徵孔子的德澤如寶塔般崇高莊嚴！',
    en: 'At the very crest of Dacheng Hall stands a miniature multi-tier pagoda guarded by twin dragons—warding off misfortune while celebrating flourishing literary spirit and Confucius’s lofty virtue.',
    ja: '屋根の中央にそびえる宝塔と二頭の龍は「双龍護塔」。厄除けと文運隆盛を祈り、孔子の崇高な徳を表しています。',
    ko: '지붕 정중앙의 탑과 좌우 두 마리 용을 ‘쌍룡호탑’이라 부릅니다. 액운을 막고 학문의 융성함과 공자의 드높은 덕을 기립니다.',
  },
  bldg_dacheng_plaque: {
    'zh-TW': '大成殿採用尊貴的重檐歇山式屋頂，殿內更懸掛自清代康熙「萬世師表」以來歷代皇帝與中華民國總統的御賜匾額！你可以點下方「御匾巡禮」近距離欣賞喔！',
    en: 'Beneath Dacheng Hall’s dignified double-eave roof hang imperial plaques bestowed since Emperor Kangxi’s 1684 "Model Teacher for Ten Thousand Ages." Tap Imperial Plaques below for a close-up!',
    ja: '重檐歇山造りの大屋根の下には、康熙帝の「萬世師表」をはじめ歴代皇帝や総統の御賜扁額が並びます。下のボタンから詳しくご覧いただけます。',
    ko: '격조 높은 중첨 팔작지붕 아래에는 강희제의 ‘만세사표’를 비롯한 역대 황제와 총통의 어사 현판이 걸려 있어요! 아래 버튼으로 자세히 감상해 보세요.',
  },
  bldg_dacheng_terrace: {
    'zh-TW': '殿前這座寬廣的白色石砌高台稱為「露臺」又叫「丹墀」。每年祭孔釋奠典禮，三十六位佾生就在這裡伴隨雅樂十三音演出莊嚴的六佾舞！下面就能看六佾舞和聽雅樂喔！',
    en: 'This broad elevated sandstone platform in front of the hall is the Ceremonial Terrace. During Confucius Memorial Ceremonies, 36 dancers perform the Six-Row Dance here to 13-Tone Yayue music!',
    ja: '殿前の広い石造りの舞台は「露台（丹墀）」。毎年釈奠大典では、36名の佾生が雅楽十三音に合わせて荘厳な六佾の舞を奉納します。',
    ko: '전각 앞 넓은 흰 돌무대를 ‘노대(단지)’라 해요. 해마다 석전대제 때 36명의 일생이 아악 13음에 맞춰 장엄한 육일무를 펼치는 무대입니다!',
  },
  // v5.0 Dedicated Building Showcase — Minglun Hall (#4)
  bldg_minglun_intro: {
    'zh-TW': '歡迎走進明倫堂！這裡是西元一六六五年創立的「全臺首學」古講堂，點選光圈或下方按鈕，我帶你看五大書院亮點！',
    en: 'Welcome to Minglun Hall, Taiwan’s historic 1665 Confucian lecture hall! Tap any glowing ring or button below to explore its five highlights.',
    ja: '明倫堂へようこそ！1665年創立の「全臺首学」の歴史ある講堂です。光るリングや下のボタンから5つの見どころをご案内します！',
    ko: '명륜당에 오신 것을 환영해요! 1665년 세워진 대만 최초 관학의 강당입니다. 고리나 아래 버튼을 눌러 다섯 가지 매력을 확인해 보세요!',
  },
  bldg_minglun_plaque: {
    'zh-TW': '正門高懸的「明倫堂」堂匾，意思是「闡明人倫大道」。臺南孔廟採「左學右廟」古制，右邊大成殿祭祀夫子，左邊就是儒生講學的明倫堂喔！',
    en: 'The Minglun Hall plaque means "Illuminating Human Ethics." Following the classical Left-Academy, Right-Temple layout, Dacheng Hall is for ritual while Minglun Hall is where scholars studied.',
    ja: '正面に掲げられた「明倫堂」の扁額は人倫の道を説く学び舎の証。「左学右廟」の古制に基づき、大成殿の隣で学問が講じられました。',
    ko: '정면의 ‘명륜당’ 현판은 인륜의 도리를 밝힌다는 뜻이에요. ‘좌학우묘’의 전통에 따라 대성전 옆에서 유생들이 학문을 닦았습니다.',
  },
  bldg_minglun_daxue: {
    'zh-TW': '走進堂內最震撼的，就是正中央朱紅屏壁上的巨幅「大學」壁書！仿元代書法家趙孟頫筆意，勉勵學子從格物致知、誠意正心，一步步做到修身齊家！',
    en: 'Inside stands the monumental vermilion screen inscribed with the full text of The Great Learning in Zhao Mengfu’s calligraphy style—guiding scholars from self-cultivation to moral harmony.',
    ja: '堂内中央の朱色の屏風に広がる「大学」全文の壁書は圧巻です。趙孟頫の書風に倣い、格物致知と修身の道を示しています。',
    ko: '당내 정중앙 주홍 병풍에 펼쳐진 거대한 ‘대학’ 벽서가 가장 인상적이에요! 격물치지에서 수신제가로 이어지는 유학의 가르침을 전합니다.',
  },
  bldg_minglun_virtues: {
    'zh-TW': '橫樑上方高掛「忠、孝、節、義」四字古匾，這四個字正是儒家立身處世的根本準則，提醒學子讀聖賢書更要把品格落實在日常生活裡！',
    en: 'Hanging beneath the upper beams are the four classic moral plaques: Loyalty, Filial Piety, Integrity, and Righteousness—reminding students that character matters above all.',
    ja: '梁の上に掲げられた「忠・孝・節・義」の四文字は、儒学における人格陶冶の柱。学びを日々の行いに活かす大切さを伝えています。',
    ko: '들보 위에 걸린 ‘충·효·절·의’ 네 글자 현판은 유학이 강조하는 네 가지 근본 덕목으로, 배움보다 바른 품성이 우선임을 일깨워 줍니다.',
  },
  bldg_minglun_timber: {
    'zh-TW': '明倫堂採用典雅的傳統抬樑式大木結構，三開間敞開軒廊讓自然天光灑入木雕棟架，展現書院寧靜端莊的讀書氛圍，和神聖嚴肅的大成殿各有風味！',
    en: 'Minglun Hall features traditional Taiwanese beam-frame timber trusses and airy open bays that invite natural courtyard sunlight—creating a serene, scholarly atmosphere distinct from the sanctuary.',
    ja: '伝統的な抬梁式の木造架構と開放的な軒廊が柔らかな光を取り込み、かつての書院の静かで端正な学びの空気を伝えています。',
    ko: '전통 목조 가구와 탁 트인 처마 공간으로 자연 채광이 스며들어, 옛 서원의 고요하고 단아한 학문의 정취를 그대로 느낄 수 있어요.',
  },
  bldg_minglun_gate: {
    'zh-TW': '古時候學子要進入明倫堂聽課，會先經過東大成坊，再穿過「入德之門」踏入明倫堂庭院，寓意求學必須先「入德」修養心性，才能真正「明倫」喔！',
    en: 'Historically, scholars walked past the Eastern Gate and through the Gate of Entering Virtue before stepping into Minglun Hall—symbolizing that moral cultivation precedes true learning.',
    ja: 'かつて学徒は東大成坊から「入徳之門」をくぐり明倫堂へ進みました。まず徳を修めてこそ真の学問に通じるという願いが込められています。',
    ko: '옛 유생들은 동대성방과 ‘입덕지문’을 거쳐 명륜당에 들어섰습니다. 먼저 덕을 쌓아야 참된 학문과 인륜에 이를 수 있다는 깊은 뜻이 담겨 있어요!',
  },
  plaque_kangxi: {
    'zh-TW': '康熙二十三年御賜的「萬世師表」，是全臺最早的皇帝御匾，讚譽孔子永為後世萬代的師法典範。',
    en: 'Bestowed in 1684 by Emperor Kangxi, Model Teacher for Ten Thousand Ages is the oldest imperial plaque here.',
    ja: '1684年に康熙帝より賜った台湾最古の御賜扁額「萬世師表」です。',
    ko: '1684년 강희제가 하사한 대만 최초의 어사 현판 ‘만세사표’입니다.',
  },
  plaque_yongzheng: {
    'zh-TW': '雍正三年御賜的「生民未有」，出自孟子，推崇孔子是人類歷史上空前絕後的至聖先師。',
    en: 'Bestowed in 1725 by Emperor Yongzheng, praising Confucius as unparalleled in human history.',
    ja: '1725年に雍正帝が賜った「生民未有」。人類史上比類なき聖人であることを讃えています。',
    ko: '1725년 옹정제가 하사한 ‘생민미유’는 인류 역사상 가장 위대한 성인임을 찬미합니다.',
  },
  plaque_qianlong: {
    'zh-TW': '乾隆三年御賜的「與天地參」，出自中庸，讚頌孔子德化足以與天覆地載並列三才。',
    en: 'Bestowed in 1738 by Emperor Qianlong, praising Confucius’s moral radiance as standing beside Heaven and Earth.',
    ja: '1738年に乾隆帝が下賜した「與天地參」。孔子の徳が天地と並び立つことを表します。',
    ko: '1738년 건륭제가 하사한 ‘여천지참’은 공자의 덕화가 천지와 나란함을 뜻합니다.',
  },
  plaque_stele: {
    'zh-TW': '東大成坊外的下馬碑以滿漢雙文刻著「文武官員軍民人等至此下馬」，彰顯尊師重道的崇高精神。',
    en: 'The 1687 Dismounting Stele reminds all officials and citizens to dismount in reverence for teachers.',
    ja: '下馬碑には身分を問わず馬を降りて敬意を表すよう刻まれ、尊師重道を伝えています。',
    ko: '하마비는 지위 고하를 막론하고 말에서 내려 스승을 공경하라는 뜻을 담고 있습니다.',
  },
  liuyi_props: {
    'zh-TW': '臺南孔廟依循清代古制演出六佾舞，三十六位佾生左手持竹笛「籥」象徵文德，右手執雉尾「翟」象徵文采。',
    en: 'Tainan Confucius Temple preserves the Six-Row Dance with 36 dancers holding the Yu flute and Di feather plume.',
    ja: '台南孔子廟は36名による六佾の舞を継承。左手の籥は文徳、右手の翟は文采を象徴します。',
    ko: '타이난 공묘의 36인 육일무에서 왼손의 약은 문덕을, 오른손의 적은 문채를 상징합니다.',
  },
  liuyi_ritual: {
    'zh-TW': '三獻禮分為初獻迎神、亞獻獻爵與終獻送神，最後敲響我的原型古樂器「敔」止樂，莊嚴而悠遠。',
    en: 'The Three Offerings welcome the spirits, present the goblet, and conclude with the wooden tiger Yu.',
    ja: '三献の礼は初献・亜献・終献から成り、最後に禮虎の原型「敔」を鳴らして厳かに結びます。',
    ko: '삼헌례는 초헌·아헌·종헌으로 이어지며, 마지막에 리호의 원형 악기 어(敔)로 장엄히 마칩니다.',
  },
  t2_s1_brief: {
    'zh-TW': '歡迎挑戰君子養成記第一關！先回答一題古禮小測驗，再對準螢幕上的禮虎剪影擺出天揖作揖姿勢拍照，就能獲得知禮印喔！',
    en: 'Welcome to Stage One! Answer a quick etiquette question, then align with my bow silhouette for a photo to earn the Etiquette Seal!',
    ja: '第一関へようこそ！古礼クイズに答えてから、禮虎のシルエットに合わせて作揖ポーズで撮影すると知礼印をゲットできます！',
    ko: '첫 번째 관문에 오신 걸 환영해요! 고례 퀴즈를 맞히고 리호 실루엣에 맞춰 읍례 포즈로 촬영하면 지례인을 받을 수 있어요!',
  },
  t2_s2_brief: {
    'zh-TW': '來到第二關青銅編鐘囉！先聽一段示範旋律，再依序敲擊發亮的古鐘演奏八拍雅樂，就能贏得識樂印！',
    en: 'Welcome to Stage Two, Bronze Bells! Listen to the demo melody, then strike the glowing bells in order to earn the Music Seal!',
    ja: '第二関は青銅編鐘です！お手本の旋律を聴いて、光る鐘を順番に叩いて雅楽を奏でると識楽印を獲得できます！',
    ko: '두 번째 관문은 청동 편종이에요! 시범 멜로디를 듣고 빛나는 종을 순서대로 두드려 연주하면 식악인을 얻을 수 있어요!',
  },
  t2_s3_brief: {
    'zh-TW': '第三關是杏壇論語接龍！請看螢幕上的論語上句，直接開口唸出下句，或點選下方正確卡片，就能解鎖明思印喔！',
    en: 'Stage Three is the Analects Relay! Read the opening phrase aloud to complete the quote, or tap the matching card below to unlock the Wisdom Seal!',
    ja: '第三関は論語リレーです！上の句に続く言葉を声に出すか、下の正しいカードを選んで明思印を解放しましょう！',
    ko: '세 번째 관문은 논어 이어말하기예요! 화면의 앞구절에 이어질 문장을 말하거나 아래 정답 카드를 눌러 명사인을 획득하세요!',
  },
  t2_s4_brief: {
    'zh-TW': '恭喜集滿三枚君子印章！最後一關可以沿用剛剛的作揖照或重新自拍，合成你的專屬數位君子御守，掃描二維碼帶回家喔！',
    en: 'You collected all three Scholar Seals! In this final stage, keep your bow photo or retake one to mint your personal Digital Omamori via QR code!',
    ja: '三つの印章コンプリートおめでとう！最後は先ほどの写真か再撮影であなただけのデジタル御守を作り、QRコードでお持ち帰りください！',
    ko: '세 개의 군자 인장을 모두 모으셨어요! 마지막 단계에서 사진으로 나만의 디지털 군자 부적을 만들고 QR 코드로 저장해 보세요!',
  },
  t2_s1_intro: {
    'zh-TW': '歡迎來到君子修煉第一關！請問在杏壇向夫子請益時，應該行哪一種揖禮呢？',
    en: 'Welcome to Stage 1! When paying respect to Confucius at Apricot Altar, which ancient bow is proper?',
    ja: 'ステージ1へようこそ！杏壇で孔子に教えを請う際、どの揖礼を行うべきでしょうか？',
    ko: '1단계에 오신 것을 환영해요! 행단에서 공자께 가르침을 청할 때 어떤 읍례가 맞을까요?',
  },
  t2_s1_award: {
    'zh-TW': '哇，這記作揖姿勢真標準，非常有禮貌喔！我們接著去敲敲看大成殿的編鐘吧！',
    en: 'Wow, what a graceful and polite bow! Next, let us play the ceremonial bronze bells of Dacheng Hall!',
    ja: 'わあ、とても美しい作揖の姿勢ですね！次は大成殿の青銅編鐘を奏でてみましょう！',
    ko: '와, 정말 단정하고 예의 바른 읍례 자세예요! 이제 대성전의 청동 편종을 연주해 볼까요?',
  },
  t2_s2_award: {
    'zh-TW': '太棒了！金石和鳴、節奏精準！恭喜獲得識樂印，一起去杏壇朗誦論語吧！',
    en: 'Splendid bronze resonance! You earned the Music Seal—next, let us recite the Analects!',
    ja: 'お見事！澄んだ編鐘の響きで「識楽印」を獲得です。次は論語リレーへ進みましょう！',
    ko: '훌륭해요! 맑은 청동 울림으로 식악인을 획득했습니다. 이제 논어 이어말하기에 도전해 봐요!',
  },
  t2_s3_award: {
    'zh-TW': '學而不思則罔，思而不學則殆。讀書與思考並重，方能明辨事理！恭喜獲得明思印！',
    en: 'Balance learning with reflection to cultivate true wisdom! You earned the Wisdom Seal!',
    ja: '学びと思索の両輪が知恵を育みます！「明思印」の獲得おめでとうございます！',
    ko: '배움과 사유가 조화를 이룰 때 참된 지혜가 자랍니다! 명사인 획득을 축하해요!',
  },
  t2_s4_award: {
    'zh-TW': '恭喜通關，獲封文質彬彬、當代君子！請掃描二維碼帶回數位御守，本機絕不儲存您的照片喔。',
    en: 'Congratulations, Modern Refined Scholar! Scan the QR code for your Digital Omamori—zero photos are stored.',
    ja: '全ステージ達成おめでとうございます！QRコードで専用御守をお持ち帰りください。写真は保存されません。',
    ko: '모든 단계를 통과한 현대 군자님 축하해요! QR 코드로 디지털 부적을 저장하세요. 사진은 남지 않습니다.',
  },
  // v6.1 Ask Li-Ho AI Cultural Concierge (10 cloned lines)
  ai_welcome: {
    'zh-TW': '你好，我是禮虎 Li-Ho！關於臺南孔廟的建築彩蛋、明倫堂、御賜匾額、六佾舞或古禮，都可以直接開口問我或點選下方問題喔！',
    en: 'Hello, I am Li-Ho! Ask me anything about Dacheng Hall, Minglun Hall, Imperial Plaques, or the Six-Row Dance!',
    ja: 'こんにちは、禮虎（リホ）です！台南孔子廟の建築や明倫堂、扁額、六佾の舞について何でも聞いてくださいね！',
    ko: '안녕하세요, 리호예요! 타이난 공묘의 건축 비밀, 명륜당, 어사 현판, 육일무에 대해 무엇이든 물어보세요!',
  },
  ai_kb_liho: {
    'zh-TW': '你好！我是禮虎 Li-Ho，名字取自臺語「你好」的諧音，也象徵「以禮為本、厚德載物」！我的原型是祭孔古樂器「敔」，已經守護這裡三百六十歲囉！',
    en: 'I am Li-Ho—named after the Taiwanese greeting and inspired by the ancient wooden tiger instrument Yu, guarding this temple for 360 years!',
    ja: '禮虎（リホ）は台湾語の挨拶「你好」と祭孔古楽器「敔」に由来し、360年間ここを見守っています！',
    ko: '리호는 대만어 인사말과 제례 고악기 ‘어(敔)’에서 유래했으며 360년째 이곳을 지키고 있어요!',
  },
  ai_kb_roof: {
    'zh-TW': '你觀察得真仔細！大成殿屋頂有通天筒象徵才高八斗與秦火藏經；垂脊上整排的貓頭鷹鴟鴞，代表孔子有教無類的博大胸懷！',
    en: 'Great observation! Dacheng Hall’s roof features Tongtian Columns for scholarship and terracotta Chixiao owls symbolizing Education for All.',
    ja: '大成殿の屋根には通天筒と、有教無類を象徴するフクロウの鴟鴞が並んでいます！',
    ko: '대성전 지붕의 통천통은 높은 학식을, 올빼미 치효는 차별 없는 교육 유교무류를 상징해요!',
  },
  ai_kb_minglun: {
    'zh-TW': '明倫堂創立於西元一六六五年，是全臺首學的古講堂！堂內高懸巨幅大學壁書與忠孝節義四字古匾，展現左學右廟的傳統儒學風華！',
    en: 'Founded in 1665, Minglun Hall is Taiwan’s oldest Confucian lecture hall, featuring the monumental Great Learning wall and Four Virtues plaques.',
    ja: '1665年創立の明倫堂は台湾最古の講堂で、巨幅の「大学」壁書と忠孝節義の扁額が掲げられています！',
    ko: '1665년 세워진 명륜당은 대만 최초 관학 강당으로, 거대한 대학 벽서와 충효절의 현판이 보존되어 있어요!',
  },
  ai_kb_liuyi: {
    'zh-TW': '臺南孔廟依循清代古制演出六佾舞，三十六位佾生左手持籥、右手秉翟，在三獻禮中展現儒家禮樂之美！',
    en: 'Tainan Confucius Temple preserves the Qing-era Six-Row Dance with 36 dancers holding Yu flutes and Di feather plumes across Three Offerings.',
    ja: '台南孔子廟は36名による六佾の舞と三献の礼を清代の古制のまま継承しています！',
    ko: '타이난 공묘는 36명의 일생이 약과 적을 들고 추는 청대 고제 육일무를 전승합니다!',
  },
  ai_kb_plaques: {
    'zh-TW': '大成殿懸掛清康熙萬世師表、雍正生民未有與乾隆與天地參等歷代御匾；東大成坊外還立有下馬碑，彰顯尊師重道！',
    en: 'Dacheng Hall houses imperial plaques from Kangxi, Yongzheng, and Qianlong, plus the 1687 Dismounting Stele honoring teachers.',
    ja: '大成殿には康熙帝・雍正帝・乾隆帝の御賜扁額が並び、東門外には下馬碑が立っています！',
    ko: '대성전에는 강희·옹정·건륭제의 어사 현판이 걸려 있으며 바깥에는 하마비가 서 있어요!',
  },
  ai_kb_music: {
    'zh-TW': '臺南孔廟由以成書院保存祭孔古樂雅樂十三音，包含青銅編鐘、石質編磬與我的原型敔！想親手敲敲看編鐘嗎？',
    en: 'Yicheng Academy preserves the 13-Tone Yayue orchestra—including bronze Bianzhong bells, stone chimes, and the wooden tiger Yu!',
    ja: '以成書院が雅楽十三音と青銅編鐘・古楽器「敔」を守り続けています！',
    ko: '이성서원이 아악 13음과 청동 편종, 그리고 저의 원형 악기 어(敔)를 계승하고 있어요!',
  },
  ai_kb_exam: {
    'zh-TW': '祈求學業進步或金榜題名，一定要拜訪東北角的文昌閣，也可以先在這裡完成君子養成記領取專屬數位君子御守喔！',
    en: 'For academic blessings, visit Wenchang Pavilion in the northeast corner—or complete the Scholar Challenge here for your Digital Omamori!',
    ja: '学業成就を祈るなら文昌閣へ！ここで君子養成記に挑戦してデジタル御守も受け取れますよ！',
    ko: '학업 성취를 기원한다면 문창각을 방문해 보세요! 여기서 군자 양성기를 완주해 디지털 부적도 받을 수 있어요!',
  },
  ai_kb_privacy: {
    'zh-TW': '請完全放心！本透明螢幕採用邊緣端零儲存隱私架構，作揖照與數位御守只在記憶體暫存五分鐘，絕不保存個人影像。',
    en: 'Rest assured! Our Zero-Storage architecture keeps photos in RAM for at most 5 minutes and never writes personal images to disk.',
    ja: 'ご安心ください！Zero-Storage設計により、写真は本体に一切保存されず最大5分で自動消去されます。',
    ko: '안심하세요! Zero-Storage 설계로 사진은 기기에 저장되지 않고 최대 5분 후 자동 삭제됩니다.',
  },
  ai_kb_fallback: {
    'zh-TW': '好問題！全臺首學臺南孔廟創建於一六六五年，歡迎探索大成殿、明倫堂、御匾與六佾舞，或挑戰君子養成記喔！',
    en: 'Great question! Founded in 1665, Tainan Confucius Temple invites you to explore Dacheng Hall, Minglun Hall, plaques, and the Scholar Challenge!',
    ja: '素晴らしい質問です！1665年創立の台南孔子廟で、大成殿や明倫堂、君子養成記をぜひ体験してください！',
    ko: '좋은 질문이에요! 1665년 창건된 타이난 공묘에서 대성전과 명륜당, 군자 양성기를 체험해 보세요!',
  },
};

class LihoVoiceEngine {
  constructor() {
    this.muted = false;
    this.autoNarrate = false; // false = on-demand buttons on map/plaques/liuyi; true = auto-narrate every screen
    this.speaking = false;
    this.paused = false;
    this.progress = 0;
    this.currentLineId = null;
    this.currentText = '';
    this.activeSourceType = 'READY';
    this.activeVoiceName = '';
    this.preferredVoiceName = sessionStorage.getItem('liho_preferred_voice') || '';
    this.baritoneWarmth = false; // Disabled by default so 1:1 cloned Neo_子墨_穩健 plays pure & echo-free
    this.geminiTtsVoice = sessionStorage.getItem('liho_gemini_tts_voice') || 'Charon';
    this.geminiTtsCache = new Map(); // text+voice -> blobUrl
    this.edgeAiBase = this._resolveEdgeAiBase();
    this.edgeAiReady = false;
    this.edgeSttReady = false;
    this.edgeTtsCache = new Map(); // lang|text -> blobUrl
    this._audioCtx = null;
    this.manifestFiles = { t2_s1_award: 't2_s1_award.mp3' };
    this.manifestMeta = { t2_s1_award: 'OFFICIAL_MP3' };
    this.manifestFilesByLang = { 'zh-TW': this.manifestFiles };
    this.manifestMetaByLang = { 'zh-TW': this.manifestMeta };
    this.currentAudio = null;
    this._activeUtterance = null; // Prevents Chrome/Safari GC from silently killing active speech!
    this.lastCall = null;
    this.listeners = new Set();
    this.geminiApiKey = sessionStorage.getItem('liho_gemini_key') || '';
    this.openTtsUrl = sessionStorage.getItem('liho_open_tts_url') || '';
    this.openTtsEngine = sessionStorage.getItem('liho_open_tts_engine') || 'cosyvoice';
    this.playToken = 0;
    this._progressTimer = null;
    this._fallbackRemainingMs = 0;
    this._fallbackTick = null;
    this._speakDelayTimer = null;
    this._pendingResolve = null;
    this._unlocked = false;

    this._loadManifest();
    this._primeVoices();
    this.probeEdgeAi();
  }

  _resolveEdgeAiBase() {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = (params.get('ai') || '').trim().replace(/\/+$/, '');
      if (fromUrl && /^https?:\/\//i.test(fromUrl)) {
        sessionStorage.setItem('liho_edge_ai_base', fromUrl);
        params.delete('ai');
        const cleanQuery = params.toString();
        const cleanUrl = `${window.location.pathname}${cleanQuery ? `?${cleanQuery}` : ''}${window.location.hash}`;
        window.history.replaceState({}, '', cleanUrl);
        return fromUrl;
      }
      const saved = (sessionStorage.getItem('liho_edge_ai_base') || '').trim().replace(/\/+$/, '');
      if (saved && /^https?:\/\//i.test(saved)) return saved;
    } catch {
      // ignore URL/sessionStorage errors
    }
    if (window.location.protocol === 'file:') return 'http://localhost:8767';
    // On static hosts (e.g. GitHub Pages) without ?ai= override, return null so we skip /api/health (zero 404s!)
    const host = (window.location.hostname || '').toLowerCase();
    if (host.endsWith('.github.io')) return null;
    return '';
  }

  setEdgeAiBase(url) {
    const clean = (url || '').trim().replace(/\/+$/, '');
    if (clean && /^https?:\/\//i.test(clean)) {
      this.edgeAiBase = clean;
      sessionStorage.setItem('liho_edge_ai_base', clean);
    } else {
      sessionStorage.removeItem('liho_edge_ai_base');
      this.edgeAiBase = this._resolveEdgeAiBase();
    }
    return this.probeEdgeAi();
  }

  async probeEdgeAi() {
    if (this.edgeAiBase === null) {
      if (this.edgeAiReady) {
        this.edgeAiReady = false;
        this._emit('state');
      }
      return false;
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2800);
      const res = await fetch(`${this.edgeAiBase}/api/health`, { cache: 'no-cache', signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const nextReady = Boolean(data && data.ready);
        const nextStt = Boolean(data && data.sttReady);
        if (nextReady !== this.edgeAiReady || nextStt !== this.edgeSttReady) {
          this.edgeAiReady = nextReady;
          this.edgeSttReady = nextStt;
          this._emit('state');
        }
        return nextReady;
      }
    } catch {
      // Edge server offline; graceful fallback
    }
    if (this.edgeAiReady || this.edgeSttReady) {
      this.edgeAiReady = false;
      this.edgeSttReady = false;
      this._emit('state');
    }
    return false;
  }

  async _fetchEdgeMlxTts(text, lang) {
    if (this.edgeAiBase === null) throw new Error('Edge MLX TTS disabled on static host');
    const cacheKey = `${lang}|${text}`;
    if (this.edgeTtsCache.has(cacheKey)) {
      return this.edgeTtsCache.get(cacheKey);
    }
    const res = await fetch(`${this.edgeAiBase}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang }),
    });
    if (!res.ok) throw new Error(`Edge MLX TTS HTTP ${res.status}`);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    this.edgeTtsCache.set(cacheKey, blobUrl);
    return blobUrl;
  }

  async _loadManifest() {
    try {
      const res = await fetch('./assets/audio/lines/manifest.json', { cache: 'no-cache' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.files) this.manifestFiles = data.files;
        if (data && data.sources) this.manifestMeta = data.sources;
        if (data && data.filesByLang) {
          this.manifestFilesByLang = data.filesByLang;
        } else {
          this.manifestFilesByLang = { 'zh-TW': this.manifestFiles };
        }
        if (data && data.sourcesByLang) {
          this.manifestMetaByLang = data.sourcesByLang;
        } else {
          this.manifestMetaByLang = { 'zh-TW': this.manifestMeta };
        }
      }
    } catch {
      // Keep default manifest
    }
  }

  _primeVoices() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
        this._emit();
      };
    }
  }

  /**
   * Unlock Web Speech & HTML5 Audio cleanly on first user gesture
   */
  unlockAudio() {
    if (this._unlocked) return;
    this._unlocked = true;
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // ignore
      }
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _emit(eventKind = 'state') {
    const snap = this.getStatus();
    for (const fn of this.listeners) fn(snap, eventKind);
  }

  getStatus() {
    return {
      muted: this.muted,
      autoNarrate: this.autoNarrate,
      speaking: this.speaking,
      paused: this.paused,
      progress: this.progress,
      lineId: this.currentLineId,
      text: this.currentText,
      sourceType: this.activeSourceType,
      activeVoiceName: this.activeVoiceName,
      preferredVoiceName: this.preferredVoiceName,
      baritoneWarmth: this.baritoneWarmth,
      geminiTtsVoice: this.geminiTtsVoice,
      hasGeminiKey: Boolean(this.geminiApiKey),
      edgeAiReady: this.edgeAiReady,
      openTtsUrl: this.openTtsUrl,
      openTtsEngine: this.openTtsEngine,
    };
  }

  toggleBaritoneWarmth() {
    this.baritoneWarmth = !this.baritoneWarmth;
    sessionStorage.setItem('liho_baritone_warmth', this.baritoneWarmth ? '1' : '0');
    this._emit();
    return this.baritoneWarmth;
  }

  setGeminiTtsVoice(voiceName) {
    this.geminiTtsVoice = voiceName || 'Charon';
    sessionStorage.setItem('liho_gemini_tts_voice', this.geminiTtsVoice);
    this._emit();
  }

  _getAudioContext() {
    if (!this._audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this._audioCtx = new AC();
    }
    if (this._audioCtx && this._audioCtx.state === 'suspended') {
      this._audioCtx.resume().catch(() => {});
    }
    return this._audioCtx;
  }

  /**
   * Warm Baritone Male Mastering Chain for local synthesized .m4a tracks
   * - Adds chest-voice warmth (180Hz LowShelf +4.5dB, 320Hz +2.5dB)
   * - Rolls off harsh synthetic sibilance (4600Hz LowPass)
   * - Subtle pitch/rate lowering (0.93x, preservesPitch=false) for steady baritone tone
   */
  _attachBaritoneMaster(audioEl) {
    if (!this.baritoneWarmth) return;
    try {
      audioEl.preservesPitch = false;
      audioEl.mozPreservesPitch = false;
      audioEl.webkitPreservesPitch = false;
      audioEl.playbackRate = 0.93;

      const ctx = this._getAudioContext();
      if (!ctx) return;
      const src = ctx.createMediaElementSource(audioEl);

      const chestShelf = ctx.createBiquadFilter();
      chestShelf.type = 'lowshelf';
      chestShelf.frequency.value = 180;
      chestShelf.gain.value = 4.5;

      const warmBody = ctx.createBiquadFilter();
      warmBody.type = 'peaking';
      warmBody.frequency.value = 320;
      warmBody.Q.value = 1.1;
      warmBody.gain.value = 2.6;

      const deHarsh = ctx.createBiquadFilter();
      deHarsh.type = 'lowpass';
      deHarsh.frequency.value = 4600;
      deHarsh.Q.value = 0.7;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 3.2;

      src.connect(chestShelf);
      chestShelf.connect(warmBody);
      warmBody.connect(deHarsh);
      deHarsh.connect(comp);
      comp.connect(ctx.destination);
    } catch {
      // Fallback safely to direct playback if AudioContext is restricted
    }
  }

  async _fetchGeminiTts(text, lang) {
    const cacheKey = `${this.geminiTtsVoice}|${lang}|${text}`;
    if (this.geminiTtsCache.has(cacheKey)) {
      return this.geminiTtsCache.get(cacheKey);
    }
    const styleMap = {
      'zh-TW': 'warm, steady, gentle Taiwanese Mandarin baritone male cultural guide with calm museum narrator pacing',
      en: 'warm, steady, friendly baritone male museum narrator',
      ja: 'warm, calm, polite Japanese baritone male cultural museum guide',
      ko: 'warm, steady, friendly Korean baritone male cultural museum narrator',
    };
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': this.geminiApiKey,
      },
      body: JSON.stringify({
        model: 'gemini-3.8-flash-tts',
        input: [
          {
            type: 'user_input',
            content: [
              {
                type: 'text',
                text,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: styleMap[lang] || styleMap['zh-TW'],
                  },
                ],
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ voice: this.geminiTtsVoice }],
        },
      }),
    });
    if (!res.ok) throw new Error(`Gemini TTS HTTP ${res.status}`);
    const data = await res.json();
    let b64 = null;
    let mime = 'audio/wav';
    const steps = data.steps || data.outputs || [];
    for (const step of steps) {
      const contents = step.content || [step];
      for (const item of contents) {
        if (item && item.type === 'audio' && item.data) {
          b64 = item.data;
          if (item.mime_type) mime = item.mime_type;
        }
      }
    }
    if (!b64) throw new Error('Gemini TTS returned no audio payload');
    const binStr = atob(b64);
    const bytes = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i += 1) bytes[i] = binStr.charCodeAt(i);
    const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
    this.geminiTtsCache.set(cacheKey, blobUrl);
    return blobUrl;
  }

  getAvailableChineseVoices() {
    if (!('speechSynthesis' in window)) return [];
    const all = window.speechSynthesis.getVoices() || [];
    const zh = all.filter((v) => /^zh|chinese|mandarin|國語|中文|台灣|臺灣|meijia|tingting|sinji/i.test(`${v.lang} ${v.name}`));
    return zh.length > 0 ? zh : all.slice(0, 12);
  }

  setPreferredVoice(voiceName) {
    this.preferredVoiceName = voiceName || '';
    if (this.preferredVoiceName) sessionStorage.setItem('liho_preferred_voice', this.preferredVoiceName);
    else sessionStorage.removeItem('liho_preferred_voice');
    this._emit();
  }

  toggleAutoNarrate() {
    this.autoNarrate = !this.autoNarrate;
    this._emit();
    return this.autoNarrate;
  }

  setGeminiApiKey(key) {
    this.geminiApiKey = (key || '').trim();
    if (this.geminiApiKey) sessionStorage.setItem('liho_gemini_key', this.geminiApiKey);
    else sessionStorage.removeItem('liho_gemini_key');
    this._emit();
  }

  setOpenTtsConfig(url, engine = 'cosyvoice') {
    this.openTtsUrl = (url || '').trim().replace(/\/+$/, '');
    this.openTtsEngine = engine;
    if (this.openTtsUrl) {
      sessionStorage.setItem('liho_open_tts_url', this.openTtsUrl);
      sessionStorage.setItem('liho_open_tts_engine', this.openTtsEngine);
    } else {
      sessionStorage.removeItem('liho_open_tts_url');
    }
    this._emit();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stop();
      this.activeSourceType = 'MUTED';
    }
    this._emit();
    return this.muted;
  }

  pause() {
    if (!this.speaking || this.paused) return;
    this.paused = true;
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
      } catch {
        // ignore
      }
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.pause();
      } catch {
        // ignore
      }
    }
    this._emit();
  }

  resume() {
    if (!this.speaking || !this.paused) return;
    this.paused = false;
    if (this.currentAudio) {
      this.currentAudio.play().catch(() => {});
    }
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.resume();
      } catch {
        // ignore
      }
    }
    this._emit();
  }

  togglePause() {
    if (!this.speaking) return;
    if (this.paused) this.resume();
    else this.pause();
  }

  toggleLine(lineId, customText = null, opts = {}) {
    if (this.speaking && this.currentLineId === lineId) {
      this.togglePause();
      return;
    }
    this.speakLine(lineId, customText, opts);
  }

  playOfficialSample() {
    return this.speakLine('t2_s1_award', null, { lang: 'zh-TW', showSubtitle: true });
  }

  stop(skipCancelIfIdle = false) {
    this.playToken += 1;
    clearTimeout(this._speakDelayTimer);
    clearInterval(this._progressTimer);
    clearInterval(this._fallbackTick);
    this._speakDelayTimer = null;
    this._progressTimer = null;
    this._fallbackTick = null;
    this._activeUtterance = null;

    if (this.currentAudio) {
      const oldAudio = this.currentAudio;
      this.currentAudio = null;
      try {
        oldAudio.onended = null;
        oldAudio.onerror = null;
        oldAudio.pause();
        oldAudio.removeAttribute('src');
        oldAudio.load();
      } catch {
        // ignore
      }
    }

    let didCancelSpeech = false;
    if ('speechSynthesis' in window) {
      try {
        const busy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
        if (!skipCancelIfIdle || busy) {
          if (busy) {
            window.speechSynthesis.cancel();
            didCancelSpeech = true;
          }
        }
      } catch {
        // ignore
      }
    }

    if (this._pendingResolve) {
      const r = this._pendingResolve;
      this._pendingResolve = null;
      r({ interrupted: true });
    }
    this.speaking = false;
    this.paused = false;
    this.progress = 0;
    this._emit();
    return didCancelSpeech;
  }

  replayLast() {
    if (!this.lastCall) return Promise.resolve();
    const { lineId, customText, lang } = this.lastCall;
    return this.speakLine(lineId, customText, { lang });
  }

  _pickBestVoice(lang) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (voices.length === 0) return null;

    if (lang === 'zh-TW' && this.preferredVoiceName) {
      const exact = voices.find((v) => v.name === this.preferredVoiceName);
      if (exact) return exact;
    }

    if (lang === 'zh-TW') {
      // Baritone Male-First Priority (avoiding female Meijia / Google female by default)
      const preferred = [
        (v) => /yunjhe|yunxi|yunyang|zhiwei|male|男/i.test(v.name) && /zh/i.test(v.lang),
        (v) => /^rocko\b/i.test(v.name) && /zh[-_]tw/i.test(v.lang),
        (v) => /^reed\b/i.test(v.name) && /zh[-_]tw/i.test(v.lang),
        (v) => /^eddy\b/i.test(v.name) && /zh[-_]tw/i.test(v.lang),
        (v) => /^grandpa\b/i.test(v.name) && /zh[-_]tw/i.test(v.lang),
        (v) => /^rocko|reed|eddy\b/i.test(v.name) && /zh/i.test(v.lang),
        (v) => /zh[-_]tw/i.test(v.lang),
        (v) => /zh/i.test(v.lang),
      ];
      for (const test of preferred) {
        const hit = voices.find(test);
        if (hit) return hit;
      }
    }
    const langPrefix = { en: 'en', ja: 'ja', ko: 'ko' }[lang] || 'zh';
    const maleHint = /daniel|alex|aaron|fred|arthur|rocko|reed|otoya|hattori|minsu|male/i;
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix) && maleHint.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ||
      null
    );
  }

  async _fetchOpenSourceTts(text) {
    const base = this.openTtsUrl;
    const eng = this.openTtsEngine;
    let res;
    if (eng === 'cosyvoice') {
      const form = new FormData();
      form.append('tts_text', text);
      form.append('prompt_text', '哇，這記作揖姿勢真標準，非常有禮貌喔！我們接著去敲敲看大成殿的編鐘吧！');
      res = await fetch(`${base}/inference_zero_shot`, { method: 'POST', body: form });
    } else if (eng === 'gptsovits') {
      const q = new URLSearchParams({
        text,
        text_lang: 'zh',
        prompt_lang: 'zh',
        prompt_text: '哇，這記作揖姿勢真標準，非常有禮貌喔！',
      });
      res = await fetch(`${base}/tts?${q.toString()}`);
    } else if (eng === 'fishspeech') {
      res = await fetch(`${base}/v1/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, format: 'mp3' }),
      });
    } else {
      res = await fetch(`${base}/v1/audio/speech`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'tts-1', voice: 'liho', input: text, response_format: 'mp3' }),
      });
    }
    if (!res || !res.ok) throw new Error('Open-source TTS HTTP error');
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  }

  speakLine(lineId, customText = null, { lang = 'zh-TW', showSubtitle = true } = {}) {
    const didCancel = this.stop(true);
    const token = this.playToken;

    const scriptEntry = lineId ? LIHO_SCRIPT[lineId] : null;
    const text = customText || (scriptEntry && (scriptEntry[lang] || scriptEntry['zh-TW'])) || '';
    if (!text) return Promise.resolve({ interrupted: false });

    this.lastCall = { lineId, customText: text, lang };
    this.currentLineId = lineId || 'custom_ai';
    this.currentText = showSubtitle ? text : '';
    this.paused = false;
    this.progress = 0;

    const fallbackMs = Math.max(2200, Math.min(8200, text.length * (lang === 'en' ? 62 : 185)));

    if (this.muted) {
      this.activeSourceType = 'MUTED';
      this.activeVoiceName = '靜音字幕模式';
      return this._runTimedSubtitleOnly(token, fallbackMs);
    }

    // Priority 1: Official Neo_子墨_穩健 MP3 or 1:1 MLX Cross-Lingual Cloned Neo_子墨_穩健 (zh-TW / en / ja / ko)
    const langFiles = this.manifestFilesByLang[lang] || (lang === 'zh-TW' ? this.manifestFiles : null);
    const langMeta = this.manifestMetaByLang[lang] || (lang === 'zh-TW' ? this.manifestMeta : null);
    const file = lineId && langFiles && langFiles[lineId];
    const metaType =
      (lineId && langMeta && langMeta[lineId]) ||
      (lang === 'zh-TW' && lineId === 't2_s1_award' ? 'OFFICIAL_MP3' : 'CLONED_NEO_ZIMO');
    const isPureStudioFile =
      file && ['OFFICIAL_MP3', 'CLONED_NEO_ZIMO', 'GEMINI_TTS', 'OPENSOURCE_TTS', 'EDGE_NEURAL_MP3'].includes(metaType);
    if (isPureStudioFile) {
      const langBadge = { 'zh-TW': '中文', en: 'EN', ja: '日本語', ko: '한국어' }[lang] || lang;
      this.activeVoiceName =
        metaType === 'OFFICIAL_MP3'
          ? 'Neo_子墨_穩健（原廠原音 MP3）'
          : metaType === 'CLONED_NEO_ZIMO'
            ? `Neo_子墨_穩健（${langBadge} 1:1 跨語系復刻原音）`
            : metaType === 'GEMINI_TTS'
              ? `Gemini 3.8 TTS（${this.geminiTtsVoice} 男中低音）`
              : '開源 AI 復刻男聲 MP3';
      return this._playAudioUrl(`./assets/audio/lines/${file}`, metaType, token, fallbackMs, null, false);
    }

    // Priority 2: Local M4 Pro Edge AI 1:1 Cloned Live TTS (for dynamic open-ended AI replies!)
    if (this.edgeAiReady) {
      const langBadge = { 'zh-TW': '中文', en: 'EN', ja: '日本語', ko: '한국어' }[lang] || lang;
      return new Promise((resolve) => {
        this._pendingResolve = resolve;
        this.activeSourceType = 'LOCAL_EDGE_TTS';
        this.activeVoiceName = `Neo_子墨_穩健（${langBadge} 即時邊緣 AI 復刻）`;
        this.speaking = true;
        this.paused = false;
        this.progress = 0;
        this._emit('state');
        this._fetchEdgeMlxTts(text, lang)
          .then((blobUrl) => {
            if (token !== this.playToken) return;
            this._playAudioUrl(blobUrl, 'LOCAL_EDGE_TTS', token, fallbackMs, null, false).then(resolve);
          })
          .catch(() => {
            if (token !== this.playToken) return;
            this._speakViaWebSpeech(text, lang, token, fallbackMs, false).then(resolve);
          });
      });
    }

    // Priority 3: Live Gemini 3.8 Flash TTS Studio Baritone (when Gemini API Key is set)
    if (this.geminiApiKey) {
      return new Promise((resolve) => {
        this._pendingResolve = resolve;
        this.activeSourceType = 'GEMINI_TTS';
        this.activeVoiceName = `Gemini 3.8 TTS（${this.geminiTtsVoice} 男子中低音）`;
        this.speaking = true;
        this._emit();
        this._fetchGeminiTts(text, lang)
          .then((blobUrl) => {
            if (token !== this.playToken) return;
            this._playAudioUrl(blobUrl, 'GEMINI_TTS', token, fallbackMs, null, false).then(resolve);
          })
          .catch(() => {
            if (token !== this.playToken) return;
            if (file) {
              this.activeVoiceName = this.baritoneWarmth
                ? '禮虎臺灣男聲（中低音暖聲母帶）'
                : '禮虎臺灣男聲（離線 M4A）';
              this._playAudioUrl(`./assets/audio/lines/${file}`, 'BARITONE_LOCAL_M4A', token, fallbackMs, null, true).then(resolve);
            } else {
              this._speakViaWebSpeech(text, lang, token, fallbackMs, false).then(resolve);
            }
          });
      });
    }

    // Priority 3: Configured GitHub Open-Source Local TTS Server (CosyVoice / GPT-SoVITS)
    if (this.openTtsUrl) {
      return new Promise((resolve) => {
        this._pendingResolve = resolve;
        this.activeSourceType = 'OPENSOURCE_TTS';
        this.activeVoiceName = `開源本地 ${this.openTtsEngine}（男中低音復刻）`;
        this.speaking = true;
        this._emit();
        this._fetchOpenSourceTts(text)
          .then((blobUrl) => {
            if (token !== this.playToken) {
              URL.revokeObjectURL(blobUrl);
              return;
            }
            this._playAudioUrl(blobUrl, 'OPENSOURCE_TTS', token, fallbackMs, () => URL.revokeObjectURL(blobUrl), false).then(
              resolve
            );
          })
          .catch(() => {
            if (token !== this.playToken) return;
            if (file) {
              this.activeVoiceName = this.baritoneWarmth
                ? '禮虎臺灣男聲（中低音暖聲母帶）'
                : '禮虎臺灣男聲（離線 M4A）';
              this._playAudioUrl(`./assets/audio/lines/${file}`, 'BARITONE_LOCAL_M4A', token, fallbackMs, null, true).then(resolve);
            } else {
              this._speakViaWebSpeech(text, lang, token, fallbackMs, false).then(resolve);
            }
          });
      });
    }

    // Priority 4: Local Pre-rendered Taiwanese Male .m4a + Web Audio Baritone Warm Mastering
    if (file) {
      this.activeVoiceName = this.baritoneWarmth
        ? '禮虎臺灣男聲（中低音暖聲母帶）'
        : '禮虎臺灣男聲（離線 M4A）';
      return this._playAudioUrl(`./assets/audio/lines/${file}`, 'BARITONE_LOCAL_M4A', token, fallbackMs, null, true);
    }

    // Priority 5: Male-First Web Speech Fallback (Lowered Baritone Pitch 0.80)
    return this._speakViaWebSpeech(text, lang, token, fallbackMs, didCancel);
  }

  _runTimedSubtitleOnly(token, totalMs) {
    return new Promise((resolve) => {
      this._pendingResolve = resolve;
      this.speaking = true;
      this.progress = 0;
      this._fallbackRemainingMs = totalMs;
      this._emit();

      clearInterval(this._fallbackTick);
      this._fallbackTick = setInterval(() => {
        if (token !== this.playToken) {
          clearInterval(this._fallbackTick);
          return;
        }
        if (this.paused) return;
        this._fallbackRemainingMs -= 120;
        this.progress = Math.min(100, Math.round(((totalMs - this._fallbackRemainingMs) / totalMs) * 100));
        this._emit('progress');
        if (this._fallbackRemainingMs <= 0) {
          clearInterval(this._fallbackTick);
          this.speaking = false;
          this.paused = false;
          this.progress = 100;
          this._pendingResolve = null;
          this._emit();
          resolve({ interrupted: false });
        }
      }, 120);
    });
  }

  _playAudioUrl(url, sourceType, token, fallbackMs, onCleanup = null, applyBaritoneEq = false) {
    return new Promise((resolve) => {
      this._pendingResolve = resolve;
      this.activeSourceType = sourceType;
      this.speaking = true;
      this.paused = false;
      this.progress = 0;
      this._emit();

      const audio = new Audio(url);
      audio.volume = 0.96;
      if (applyBaritoneEq) {
        this._attachBaritoneMaster(audio);
      }
      this.currentAudio = audio;
      let done = false;

      const finish = () => {
        if (done) return;
        done = true;
        clearInterval(this._progressTimer);
        if (onCleanup) onCleanup();
        if (token === this.playToken) {
          this.speaking = false;
          this.paused = false;
          this.progress = 100;
          this.currentAudio = null;
          this._pendingResolve = null;
          this._emit();
        }
        resolve({ interrupted: false });
      };

      this._progressTimer = setInterval(() => {
        if (token !== this.playToken || !this.currentAudio || this.paused) return;
        if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
          this.progress = Math.min(100, Math.round((audio.currentTime / audio.duration) * 100));
          this._emit('progress');
        }
      }, 150);

      audio.onended = finish;
      audio.onerror = () => {
        if (token !== this.playToken) return;
        clearInterval(this._progressTimer);
        if (onCleanup) onCleanup();
        this.currentAudio = null;
        this._runTimedSubtitleOnly(token, fallbackMs).then(resolve);
      };

      audio.play().catch(() => {
        clearInterval(this._progressTimer);
        if (token === this.playToken) {
          this.currentAudio = null;
          this._runTimedSubtitleOnly(token, fallbackMs).then(resolve);
        }
      });
    });
  }

  _speakViaWebSpeech(text, lang, token, fallbackMs, waitAfterCancel = false) {
    return new Promise((resolve) => {
      this._pendingResolve = resolve;
      this.activeSourceType = 'BROWSER_VOICE';
      this.speaking = true;
      this.paused = false;
      this.progress = 0;

      if (!('speechSynthesis' in window)) {
        this.activeVoiceName = '無瀏覽器語音（字幕保底）';
        this._runTimedSubtitleOnly(token, fallbackMs).then(resolve);
        return;
      }

      const voice = this._pickBestVoice(lang);
      this.activeVoiceName = voice ? voice.name : '系統預設語音';
      this._emit();

      let done = false;
      let elapsedMs = 0;

      const finish = () => {
        if (done) return;
        done = true;
        clearInterval(this._progressTimer);
        this._activeUtterance = null;
        if (token === this.playToken) {
          this.speaking = false;
          this.paused = false;
          this.progress = 100;
          this._pendingResolve = null;
          this._emit();
        }
        resolve({ interrupted: false });
      };

      this._progressTimer = setInterval(() => {
        if (token !== this.playToken || this.paused) return;
        elapsedMs += 150;
        this.progress = Math.min(96, Math.round((elapsedMs / fallbackMs) * 100));
        this._emit('progress');
      }, 150);

      const triggerSpeak = () => {
        if (token !== this.playToken) return;
        const startedAt = Date.now();
        try {
          // Crucial Chrome fix: resume any previously paused queue before speaking
          window.speechSynthesis.resume();
          const utter = new SpeechSynthesisUtterance(text);
          const langMap = { 'zh-TW': 'zh-TW', en: 'en-US', ja: 'ja-JP', ko: 'ko-KR' };
          utter.lang = langMap[lang] || 'zh-TW';
          if (voice) utter.voice = voice;
          // Tuned for warm, steady mid-low baritone male delivery (closer to Neo_子墨_穩健)
          utter.rate = lang === 'zh-TW' ? 0.92 : 0.95;
          utter.pitch = this.baritoneWarmth ? 0.78 : 0.92;
          utter.volume = 1.0;

          // Retain strong reference so browser GC never kills speech mid-sentence
          this._activeUtterance = utter;

          utter.onend = () => {
            if (token !== this.playToken) return;
            if (Date.now() - startedAt < 450) {
              clearInterval(this._progressTimer);
              this._activeUtterance = null;
              this._runTimedSubtitleOnly(token, fallbackMs).then(resolve);
            } else {
              finish();
            }
          };

          utter.onerror = () => {
            if (token !== this.playToken) return;
            clearInterval(this._progressTimer);
            this._activeUtterance = null;
            this._runTimedSubtitleOnly(token, fallbackMs).then(resolve);
          };

          window.speechSynthesis.speak(utter);
        } catch {
          clearInterval(this._progressTimer);
          this._runTimedSubtitleOnly(token, fallbackMs).then(resolve);
        }
      };

      if (waitAfterCancel) {
        this._speakDelayTimer = setTimeout(triggerSpeak, 65);
      } else {
        triggerSpeak();
      }
    });
  }
}

export const lihoVoice = new LihoVoiceEngine();
