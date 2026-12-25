/* ==========================================================================
   Tainan Confucius Temple Cultural Content Model (Meta Link CMS JSON Schema)
   Standardized Historical Terms: 六佾舞, 雅樂十三音, PANTONE 179C
   ========================================================================== */

export const LANDMARKS = [
  {
    id: 9,
    x: 41,
    y: 42,
    featured: true,
    primaryPin: true,
    name: { 'zh-TW': '大成殿', en: 'Dacheng Hall', ja: '大成殿', ko: '대성전' },
    subtitle: {
      'zh-TW': '建築彩蛋解構・核心祭祀殿堂',
      en: 'Architecture Secrets · Main Sanctuary',
      ja: '建築の秘密・中心祭祀殿',
      ko: '건축 비밀 해부 · 핵심 제례 전당',
    },
    desc: {
      'zh-TW': '臺南孔廟核心建築，採重檐歇山式屋頂與無柱外廊，懸掛歷代清帝與總統御賜匾額，見證三百六十餘年儒學薪火。',
      en: 'The sacred centerpiece of Tainan Confucius Temple, housing Confucius’s spirit tablet beneath imperial plaques spanning over 360 years.',
      ja: '台南孔子廟の中心建築。歴代皇帝や総統の御賜扁額が掲げられ、360年以上の儒学の伝統を伝えています。',
      ko: '타이난 공묘의 핵심 전당으로 역대 황제와 총통의 어사 현판이 걸려 있으며 360여 년 유학의 맥을 잇고 있습니다.',
    },
    easterEggs: [
      {
        id: 'tongtian',
        label: { 'zh-TW': '✦ 通天筒（藏經筒）', en: '✦ Tongtian Columns', ja: '✦ 通天筒（蔵経筒）', ko: '✦ 통천통(장경통)' },
        detail: {
          'zh-TW': '矗立於屋脊兩端的圓筒，傳說源於秦火焚書時士人藏經於煙囪，亦有「才高八斗、通達天聽」之讚譽，為孔廟獨有建築彩蛋。',
          en: 'Twin cylinders rising from the roof ridge symbolizing towering scholarship and the ancient preservation of Confucian classics.',
          ja: '屋根の両端に立つ円筒。焚書坑儒の際に経典を隠した故事に由来し、「才高八斗」の学識を象徴します。',
          ko: '지붕 양끝에 솟은 원통으로 유가 경전을 지켜낸 고사와 하늘에 닿는 높은 학식을 상징합니다.',
        },
      },
      {
        id: 'chixiao',
        label: { 'zh-TW': '✦ 屋脊鴟鴞（有教無類）', en: '✦ Roof Owls (Chixiao)', ja: '✦ 屋根の鴟鴞（有教無類）', ko: '✦ 지붕 치효(유교무류)' },
        detail: {
          'zh-TW': '垂脊上排列著成群泥塑貓頭鷹（鴟鴞），古人視其為不祥惡鳥，卻能受夫子仁德感化棲息殿頂，象徵孔子「有教無類」的博大胸懷。',
          en: 'Rows of terracotta owls perched along the eaves—traditionally feared birds tamed by Confucius’s virtue, embodying "Education for All."',
          ja: '軒先に並ぶフクロウ（鴟鴞）の彫刻。孔子の徳に感化されたとされ、「有教無類（分け隔てなく教える）」の象徴です。',
          ko: '처마 위에 줄지어 앉은 올빼미(치효) 조각은 공자의 덕에 감화된 상징으로 ‘유교무류(차별 없는 교육)’를 뜻합니다.',
        },
      },
    ],
  },
  {
    id: 4,
    x: 73,
    y: 44,
    featured: false,
    primaryPin: true,
    name: { 'zh-TW': '明倫堂', en: 'Minglun Hall', ja: '明倫堂', ko: '명륜당' },
    subtitle: {
      'zh-TW': '古學堂講學中心・忠孝節義',
      en: 'Classical Lecture Hall',
      ja: '古典講学の中心',
      ko: '고전 강학의 중심',
    },
    desc: {
      'zh-TW': '昔日臺灣府學的講學大堂，堂內仿元代趙孟頫書「大學」巨幅壁書，展現「左學右廟」之傳統儒學空間格局。',
      en: 'The historic lecture hall of Taiwan’s first public academy, featuring a monumental calligraphy wall of the Great Learning.',
      ja: 'かつて台湾府学の講堂として使われ、堂内には「大学」の壮大な壁書が掲げられています。',
      ko: '대만 최초의 관학 강당으로, 내부에 장엄한 ‘대학(大學)’ 벽서가 모셔져 있습니다.',
    },
    easterEggs: [
      {
        id: 'daxue_wall',
        label: { 'zh-TW': '✦ 大學之道壁書', en: '✦ Great Learning Wall', ja: '✦ 大学之道の壁書', ko: '✦ 대학지도 벽서' },
        detail: {
          'zh-TW': '屏壁高懸朱紅「大學」全文，提醒學子「明明德、親民、止於至善」的修身次第。',
          en: 'The vermilion screen displays the full text of the Great Learning, guiding self-cultivation and moral clarity.',
          ja: '朱色の屏風に「大学」全文が書かれ、修身と至善の道を説いています。',
          ko: '주홍 병풍에 ‘대학’ 전문이 새겨져 수신과 지선의 가르침을 전합니다.',
        },
      },
    ],
  },
  {
    id: 13,
    x: 41,
    y: 15,
    featured: false,
    primaryPin: true,
    name: { 'zh-TW': '崇聖祠', en: 'Chongsheng Shrine', ja: '崇聖祠', ko: '숭성사' },
    subtitle: {
      'zh-TW': '追思孔子五代先祖',
      en: 'Shrine of Five Ancestral Generations',
      ja: '孔子五代の先祖を祀る祠',
      ko: '공자 5대 선조 사당',
    },
    desc: {
      'zh-TW': '位於大成殿後方，奉祀孔子五代先祖牌位，體現儒家「慎終追遠、飲水思源」的孝道根基。',
      en: 'Situated behind Dacheng Hall, honoring five generations of Confucius’s ancestors as a testament to filial piety.',
      ja: '大成殿の背後に位置し、孔子の五代にわたる先祖を祀り、孝道と感謝の精神を表しています。',
      ko: '대성전 뒤에 자리해 공자의 5대 선조 위패를 모시며 효도의 근본을 보여줍니다.',
    },
    easterEggs: [],
  },
  {
    id: 7,
    x: 41,
    y: 66,
    featured: false,
    primaryPin: true,
    name: { 'zh-TW': '大成門', en: 'Dacheng Gate', ja: '大成門', ko: '대성문' },
    subtitle: {
      'zh-TW': '門釘一百零八顆・無門神古制',
      en: '108 Door Studs · No Door Gods',
      ja: '門釘108個・門神なき古制',
      ko: '문못 108개 · 문신 없는 고제',
    },
    desc: {
      'zh-TW': '孔廟正門不繪門神而以 108 顆木質門釘莊嚴示禮，意謂「不敢在夫子門前賣文章」。',
      en: 'Unlike folk temples, Dacheng Gate bears 108 wooden studs instead of painted door gods, out of humility before Confucius.',
      ja: '門神を描かず108個の木製門釘を配する古制を守り、孔子への敬意と謙虚さを示します。',
      ko: '문신 대신 108개의 나무 문못으로 장엄함을 더해 공자 앞에서의 겸손을 표현합니다.',
    },
    easterEggs: [
      {
        id: 'door_studs',
        label: { 'zh-TW': '✦ 108 顆尊貴門釘', en: '✦ 108 Ceremonial Studs', ja: '✦ 108個の門釘', ko: '✦ 108개 예절 문못' },
        detail: {
          'zh-TW': '每扇門九九八十一或合數一百零八，象徵天子與聖賢等級的崇高禮遇。',
          en: 'The count of 108 studs signifies imperial-tier reverence reserved for the Sage.',
          ja: '108という数は聖賢に対する最高級の礼遇を象徴しています。',
          ko: '108개의 문못은 성현에게 올리는 최고 등급의 예우를 상징합니다.',
        },
      },
    ],
  },
  {
    id: 19,
    x: 41,
    y: 88,
    featured: false,
    primaryPin: true,
    name: { 'zh-TW': '泮池', en: 'Panchi Pond', ja: '泮池', ko: '반지' },
    subtitle: {
      'zh-TW': '半月形古池・入泮游芹',
      en: 'Crescent Pond of Scholars',
      ja: '半月形の古池・入泮の象徴',
      ko: '반달 연못 · 입반의 상징',
    },
    desc: {
      'zh-TW': '半圓形泮池象徵諸侯官學規制，古時學子考中秀才稱「入泮」，池畔古木映水、清幽雅致。',
      en: 'This crescent-shaped pond marks the status of an official Confucian academy; passing the scholar exam was called "entering the pond."',
      ja: '半月形の池は官学の格式を示し、かつて科挙の秀才合格を「入泮」と呼びました。',
      ko: '반달 모양의 연못은 관학의 격식을 상징하며 과거에 급제해 입학함을 ‘입반’이라 불렀습니다.',
    },
    easterEggs: [],
  },
  {
    id: 14,
    x: 61,
    y: 23,
    featured: false,
    primaryPin: false,
    name: { 'zh-TW': '以成書院', en: 'Yicheng Academy', ja: '以成書院', ko: '이성서원' },
    subtitle: {
      'zh-TW': '雅樂十三音與祭孔禮樂守護者',
      en: 'Guardians of 13-Tone Yayue Music',
      ja: '雅楽十三音と祭孔礼楽の継承機関',
      ko: '아악 13음과 제례 예악의 수호자',
    },
    desc: {
      'zh-TW': '清道光十五年（1835）創立，百年來致力保存並演奏釋奠典禮的「雅樂十三音」與古樂器「敔」（禮虎原型）。',
      en: 'Founded in 1835, Yicheng Academy preserves the authentic 13-Tone Yayue orchestra and the ancient wooden tiger instrument Yu—inspiration for Li-Ho.',
      ja: '1835年創立。釈奠大典の「雅楽十三音」と禮虎の原型となった古楽器「敔」を守り続けています。',
      ko: '1835년 설립되어 석전대제의 ‘아악 13음’과 리호의 원형 악기 ‘어(敔)’를 전승하고 있습니다.',
    },
    easterEggs: [],
  },
  {
    id: 20,
    x: 82,
    y: 18,
    featured: false,
    primaryPin: false,
    name: { 'zh-TW': '文昌閣', en: 'Wenchang Pavilion', ja: '文昌閣', ko: '문창각' },
    subtitle: {
      'zh-TW': '魁星樓・祈願金榜題名',
      en: 'Tower of Literary Fortune',
      ja: '魁星楼・学業成就の楼閣',
      ko: '괴성루 · 학업 성취 누각',
    },
    desc: {
      'zh-TW': '臺南孔廟內唯一樓閣式建築，一樓方、二樓圓、三樓八角，奉祀文昌帝君與魁星爺，為學子祈求功名勝地。',
      en: 'The temple’s only pagoda tower—square, circular, and octagonal tiers honoring the deities of literature and examinations.',
      ja: '孔廟唯一の楼閣建築。一階は四角、二階は円、三階は八角形で学業成就の祈願所です。',
      ko: '공묘 유일의 누각으로 1층 사각, 2층 원형, 3층 팔각 구조이며 학업과 시험 합격을 기원하는 곳입니다.',
    },
    easterEggs: [],
  },
  {
    id: 1,
    x: 78.6,
    y: 57.5,
    featured: false,
    primaryPin: false,
    name: { 'zh-TW': '東大成坊', en: 'East Dacheng Archway', ja: '東大成坊', ko: '동대성방' },
    subtitle: {
      'zh-TW': '全臺首學正門・下馬碑古禮',
      en: 'Main Entrance · First Academy of Taiwan',
      ja: '全臺首学の正門・下馬碑の古礼',
      ko: '전대수학 정문 · 하마비 고례',
    },
    desc: {
      'zh-TW': '臺南孔廟主要入口，牌坊高懸「全臺首學」金匾，旁立清代滿漢雙文「下馬碑」，象徵尊師重道的歷史起點。',
      en: 'The iconic main gateway crowned with the "First Academy of Taiwan" plaque beside the Qing-era Dismount Stele.',
      ja: '「全臺首学」の扁額を掲げる正門。傍らには満漢二言語の下馬碑が立ち、尊師重道の精神を伝えています。',
      ko: '‘전대수학’ 현판이 걸린 정문으로, 곁에 청대 하마비가 서 있어 스승을 공경하는 전통을 보여줍니다.',
    },
    easterEggs: [],
  },
  {
    id: 3,
    x: 83.2,
    y: 35.8,
    featured: false,
    primaryPin: false,
    name: { 'zh-TW': '入德之門', en: 'Gate of Entering Virtue', ja: '入徳之門', ko: '입덕지문' },
    subtitle: {
      'zh-TW': '明倫堂前門・修德進學之始',
      en: 'Gateway to Minglun Academy',
      ja: '明倫堂の正門・修徳の入口',
      ko: '명륜당 정문 · 수덕의 관문',
    },
    desc: {
      'zh-TW': '通往明倫堂古講堂的門戶，取「入德進學」之意，勉勵學子跨過門檻先修品德、再求學問。',
      en: 'The scholarly portal leading into Minglun Hall, reminding students that moral cultivation precedes all learning.',
      ja: '明倫堂へ通じる門。「徳に入り学に進む」の意を込め、学問の前に品格を養う教えを示しています。',
      ko: '명륜당으로 향하는 문으로, 학문을 닦기 전에 먼저 덕을 기르라는 유가의 가르침을 담고 있습니다.',
    },
    easterEggs: [],
  },
];

export const IMPERIAL_PLAQUES = [
  {
    id: 'kangxi',
    isStele: false,
    calligraphy: '萬世師表',
    emperorSeal: { 'zh-TW': '康熙御筆', en: 'Emperor Kangxi', ja: '康熙帝御筆', ko: '강희제 어필' },
    year: '1684 · 清康熙二十三年',
    title: {
      'zh-TW': '康熙御賜・萬世師表',
      en: 'Emperor Kangxi · Model Teacher for Ten Thousand Ages',
      ja: '康熙帝御賜・萬世師表',
      ko: '강희제 어사 · 만세사표',
    },
    desc: {
      'zh-TW': '清康熙二十三年（1684 年）御筆頒賜，為臺灣孔廟最早的皇帝御匾，讚譽孔子德業與教化垂範萬世、永為後世師法典範。',
      en: 'Bestowed in 1684 by Emperor Kangxi, the oldest imperial plaque in Taiwan’s Confucius Temple, honoring Confucius as the eternal exemplar for educators.',
      ja: '1684年に康熙帝より賜った台湾最古の御賜扁額。孔子の徳と教えが万世の模範であることを讃えています。',
      ko: '1684년 강희제가 하사한 대만 공묘 최초의 어사 현판으로, 만세에 걸쳐 스승의 표상이 되는 공자의 덕을 기립니다.',
    },
  },
  {
    id: 'yongzheng',
    isStele: false,
    calligraphy: '生民未有',
    emperorSeal: { 'zh-TW': '雍正御筆', en: 'Emperor Yongzheng', ja: '雍正帝御筆', ko: '옹정제 어필' },
    year: '1725 · 清雍正三年',
    title: {
      'zh-TW': '雍正御賜・生民未有',
      en: 'Emperor Yongzheng · Unparalleled Since Humankind Began',
      ja: '雍正帝御賜・生民未有',
      ko: '옹정제 어사 · 생민미유',
    },
    desc: {
      'zh-TW': '清雍正三年（1725 年）御賜，典出《孟子》「自有生民以來，未有盛於孔子也」，推崇孔子乃人類歷史上空前絕後的至聖先師。',
      en: 'Bestowed in 1725 by Emperor Yongzheng, quoting Mencius to proclaim that since the dawn of humanity, no sage has surpassed Confucius.',
      ja: '1725年に雍正帝が賜った扁額。『孟子』の言葉に基づき、人類史上孔子を超える聖人はいないと讃えています。',
      ko: '1725년 옹정제가 하사했으며 『맹자』에서 유래해 인류 역사상 공자보다 위대한 성인이 없었음을 찬미합니다.',
    },
  },
  {
    id: 'qianlong',
    isStele: false,
    calligraphy: '與天地參',
    emperorSeal: { 'zh-TW': '乾隆御筆', en: 'Emperor Qianlong', ja: '乾隆帝御筆', ko: '건륭제 어필' },
    year: '1738 · 清乾隆三年',
    title: {
      'zh-TW': '乾隆御賜・與天地參',
      en: 'Emperor Qianlong · Equal with Heaven and Earth',
      ja: '乾隆帝御賜・與天地參',
      ko: '건륭제 어사 · 여천지참',
    },
    desc: {
      'zh-TW': '清乾隆三年（1738 年）御賜，語出《中庸》「可以與天地參矣」，意謂孔子修身弘道之功德，足以與天覆地載並列三才。',
      en: 'Bestowed in 1738 by Emperor Qianlong, drawn from the Doctrine of the Mean, praising Confucius’s moral radiance as standing alongside Heaven and Earth.',
      ja: '1738年に乾隆帝が下賜。『中庸』の語に由来し、孔子の功徳が天地と並び立つことを表します。',
      ko: '1738년 건륭제가 하사했으며 『중용』에서 유래해 공자의 덕화가 천지와 나란히 섬을 뜻합니다.',
    },
  },
  {
    id: 'stele',
    isStele: true,
    calligraphy: '文武官員軍民人等至此下馬',
    emperorSeal: { 'zh-TW': '康熙立碑', en: '1687 Stone Stele', ja: '康熙立碑', ko: '강희 입비' },
    year: '1687 · 清康熙二十六年',
    title: {
      'zh-TW': '古蹟立碑・下馬碑',
      en: 'Historic Monument · Dismounting Stele',
      ja: '古跡石碑・下馬碑',
      ko: '유적 비석 · 하마비',
    },
    desc: {
      'zh-TW': '立於東大成坊外，以滿漢雙文鐫刻「文武官員軍民人等至此下馬」，凡經聖廟者不論官階皆須下馬步行，彰顯尊師重道精神。',
      en: 'Inscribed in Manchu and Han Chinese: "All civil and military officials, soldiers, and citizens must dismount here"—honoring teachers above rank.',
      ja: '満州文字と漢字で「文武官員軍民人等至此下馬」と刻まれ、身分を問わず馬を降りて敬意を表す尊師重道の象徴です。',
      ko: '만주어와 한자로 ‘문무관원 군민인등 지차하마’라 새겨 신분 고하를 막론하고 말에서 내려 스승을 공경하게 했습니다.',
    },
  },
];

export const LIUYI_DATA = {
  props: [
    {
      id: 'yu',
      name: { 'zh-TW': '籥（Yu）', en: 'Yu (Bamboo Flute)', ja: '籥（やく）', ko: '약(籥)' },
      desc: {
        'zh-TW': '竹製三孔古笛，左手持籥，象徵「文德」與內在修養之和諧。',
        en: 'Three-holed bamboo flute held in the left hand, symbolizing literary virtue and inner harmony.',
        ja: '左手に持つ竹製の古笛。「文徳」と内面の調和を象徴します。',
        ko: '왼손에 쥐는 대나무 피리로 ‘문덕’과 내면의 조화를 상징합니다.',
      },
    },
    {
      id: 'di',
      name: { 'zh-TW': '翟（Di）', en: 'Di (Pheasant Plume)', ja: '翟（てき）', ko: '적(翟)' },
      desc: {
        'zh-TW': '龍首雉尾舞具，右手秉翟，象徵「文采」與禮儀威儀之綻放。',
        en: 'Dragon-headed pheasant feather wand held in the right hand, representing elegance and ceremonial grace.',
        ja: '右手に執る雉尾の舞具。「文采」と礼儀の華やぎを象徴します。',
        ko: '오른손에 드는 꿩 깃 무구로 ‘문채’와 예의의 품격을 뜻합니다.',
      },
    },
  ],
  ritualSteps: [
    {
      num: '1',
      img: './assets/liho/dance-1.png',
      title: { 'zh-TW': '初獻・迎神', en: '1st Offering · Welcoming Spirits', ja: '初献・迎神', ko: '초헌 · 영신' },
      desc: {
        'zh-TW': '左手持籥、右手秉翟，伴隨編鐘雅樂緩步起勢，恭迎至聖先師降臨。',
        en: 'Holding Yu left and Di right, dancers begin serene ceremonial movements to welcome the Sage.',
        ja: '左手に籥、右手に翟を掲げ、編鐘の音色に合わせ先師をお迎えします。',
        ko: '왼손에 약, 오른손에 적을 들고 편종 아악에 맞춰 성현을 맞이합니다.',
      },
    },
    {
      num: '2',
      img: './assets/liho/dance-2.png',
      title: { 'zh-TW': '亞獻・獻爵', en: '2nd Offering · Presenting Goblet', ja: '亜献・献爵', ko: '아헌 · 헌작' },
      desc: {
        'zh-TW': '身軀微躬、平穩出步，六行六列三十六人整齊劃一，展現謙沖自律。',
        en: 'Gentle bows and poised steps across 6×6 rows express humility and disciplined grace.',
        ja: '身を軽く屈め穏やかに歩み、6列×6名の整然たる隊形で謙虚さを表します。',
        ko: '몸을 공손히 굽히고 6행 6열 36명이 질서정연하게 절제된 예를 바칩니다.',
      },
    },
    {
      num: '3',
      img: './assets/liho/dance-4.png',
      title: { 'zh-TW': '終獻・送神', en: '3rd Offering · Farewell Ritual', ja: '終献・送神', ko: '종헌 · 송신' },
      desc: {
        'zh-TW': '雙手合抱籥翟、禮畢還原，擊敔（禮虎原型）止樂，餘韻綿長。',
        en: 'Clasping Yu and Di together in closure as the wooden tiger Yu strikes the serene finale.',
        ja: '両手で籥と翟を納め、禮虎の原型「敔」を鳴らして厳かに礼を結びます。',
        ko: '두 손으로 무구를 모으고 리호의 원형 악기 ‘어(敔)’를 울리며 장엄히 마무리합니다.',
      },
    },
  ],
};

export const STAGE1_QUIZ_OPTIONS = [
  {
    id: 'tianyi',
    correct: true,
    title: { 'zh-TW': '天揖（雙手高過額）', en: 'Tianyi · Sky Bow (Above Forehead)', ja: '天揖（両手を額の上へ）', ko: '천읍 (두 손을 이마 위로)' },
    sub: { 'zh-TW': '適用於敬拜先賢、師長與長輩', en: 'For honoring sages, teachers, and elders', ja: '先賢・師長・目上の方への敬礼', ko: '성현과 스승, 어른께 올리는 예' },
  },
  {
    id: 'shiyi',
    correct: false,
    title: { 'zh-TW': '時揖（雙手平於胸）', en: 'Shiyi · Level Bow (Chest Height)', ja: '時揖（両手を胸の高さに）', ko: '시읍 (두 손을 가슴 높이로)' },
    sub: { 'zh-TW': '適用於同輩或平輩朋友相見', en: 'For greeting peers and friends', ja: '同輩や友人同士の挨拶', ko: '동년배나 친구 사이의 인사' },
  },
  {
    id: 'tuyi',
    correct: false,
    title: { 'zh-TW': '土揖（雙手推向下）', en: 'Tuyi · Ground Bow (Pushed Down)', ja: '土揖（両手を下へ推す）', ko: '토읍 (두 손을 아래로 내림)' },
    sub: { 'zh-TW': '適用於對晚輩勉勵或回禮', en: 'For juniors or returning a bow', ja: '後輩への労いや返礼', ko: '아랫사람에 대한 답례나 격려' },
  },
];

// Authentic Qing-Era Tainan Confucius Temple 16 Ceremonial Bronze Bells (十二律 ＋ 四清聲)
// Upper Tier: 8 Bells (夷則 -> 應鐘 + 四清聲) | Lower Tier: 8 Bells (黃鐘 -> 林鐘)
export const BIANZHONG_BELLS = [
  // Upper Tier (8 bells, high register & 4 Qing-Sheng)
  { id: 0, tier: 'top', name: '夷則', note: 'G#4', freq: 415.30 },
  { id: 1, tier: 'top', name: '南呂', note: 'A4',  freq: 440.00 },
  { id: 2, tier: 'top', name: '無射', note: 'A#4', freq: 466.16 },
  { id: 3, tier: 'top', name: '應鐘', note: 'B4',  freq: 493.88 },
  { id: 4, tier: 'top', name: '清黃鐘', note: 'C5', freq: 523.25 },
  { id: 5, tier: 'top', name: '清大呂', note: 'C#5', freq: 554.37 },
  { id: 6, tier: 'top', name: '清太簇', note: 'D5', freq: 587.33 },
  { id: 7, tier: 'top', name: '清夾鐘', note: 'D#5', freq: 622.25 },
  // Lower Tier (8 bells, foundational 8 Lu)
  { id: 8,  tier: 'bottom', name: '黃鐘', note: 'C4',  freq: 261.63 },
  { id: 9,  tier: 'bottom', name: '大呂', note: 'C#4', freq: 277.18 },
  { id: 10, tier: 'bottom', name: '太簇', note: 'D4',  freq: 293.66 },
  { id: 11, tier: 'bottom', name: '夾鐘', note: 'D#4', freq: 311.13 },
  { id: 12, tier: 'bottom', name: '姑洗', note: 'E4',  freq: 329.63 },
  { id: 13, tier: 'bottom', name: '仲呂', note: 'F4',  freq: 349.23 },
  { id: 14, tier: 'bottom', name: '蕤賓', note: 'F#4', freq: 369.99 },
  { id: 15, tier: 'bottom', name: '林鐘', note: 'G4',  freq: 392.00 },
];

// Elegant ancient pentatonic ceremonial phrase spanning lower & upper tiers (8 strikes):
// 黃鐘(C4) -> 太簇(D4) -> 姑洗(E4) -> 林鐘(G4) -> 南呂(A4) -> 林鐘(G4) -> 姑洗(E4) -> 清黃鐘(C5)
export const BIANZHONG_MELODY = [8, 10, 12, 15, 1, 15, 12, 4];

export const ANALECTS_BANK = [
  {
    id: 'xue_er_bu_si',
    prompt: {
      'zh-TW': '學而不思則罔，',
      en: '“Learning without thought is labor lost;”',
      ja: '「学びて思わざれば則ち罔し、」',
      ko: '「배우기만 하고 생각하지 않으면 어둡고,」',
    },
    answer: {
      'zh-TW': '思而不學則殆。',
      en: '“Thought without learning is perilous.”',
      ja: '「思いて学ばざれば則ち殆し。」',
      ko: '「생각만 하고 배우지 않으면 위태롭다.」',
    },
    keywords: ['思而不學則殆', '思而不學', '則殆', 'thought without learning', '思いて学ばざれば', '생각만 하고'],
    choices: [
      {
        correct: true,
        label: {
          'zh-TW': 'A. 思而不學則殆',
          en: 'A. Thought without learning is perilous',
          ja: 'A. 思いて学ばざれば則ち殆し',
          ko: 'A. 생각만 하고 배우지 않으면 위태롭다',
        },
      },
      {
        correct: false,
        label: {
          'zh-TW': 'B. 溫故而知新',
          en: 'B. Reviewing the old to know the new',
          ja: 'B. 故きを温ねて新しきを知る',
          ko: 'B. 옛것을 익혀 새것을 안다',
        },
      },
      {
        correct: false,
        label: {
          'zh-TW': 'C. 三人行必有我師',
          en: 'C. Among three walkers, one is my teacher',
          ja: 'C. 三人行えば必ず我が師有り',
          ko: 'C. 세 사람이 가면 반드시 스승이 있다',
        },
      },
    ],
    wisdom: {
      'zh-TW': '只讀書不思考容易迷惘；只空想不學習則會陷入危險。學思並重，方能在現代資訊洪流中明辨事理。',
      en: 'Reading without reflection brings confusion; speculation without study brings peril. Balance inquiry with deep learning.',
      ja: '学ぶだけで考えなければ迷い、考えるだけで学ばなければ危うい。学びと思索の両輪が現代の知恵を育みます。',
      ko: '배우기만 하고 사유하지 않으면 혼란스럽고, 공상만 하고 배우지 않으면 위태롭습니다. 배움과 사유의 조화가 지혜의 근본입니다.',
    },
    omamoriLines: ['學而不思則罔', '思而不學則殆'],
  },
];

// ==========================================================================
// v5.0 Dedicated Building Showcase Data (Modular & Extensible for Any Hall)
// Exact (x%, y%) coordinates aligned to 1000x680 Transparent OLED SVGs
// ==========================================================================
export const BUILDING_SHOWCASES = {
  dacheng: {
    id: 'dacheng',
    landmarkId: 9,
    image: './assets/track1/building-dacheng.svg',
    introVoiceId: 'bldg_dacheng_intro',
    otherBuildingId: 'minglun',
    hasDachengExtensions: true,
    name: {
      'zh-TW': '大成殿',
      en: 'Dacheng Hall',
      ja: '大成殿',
      ko: '대성전',
    },
    tagline: {
      'zh-TW': '#9 核心祭祀殿堂・五大建築彩蛋解構',
      en: '#9 Main Sanctuary · Five Architectural Secrets',
      ja: '#9 中心祭祀殿・五大建築の見どころ',
      ko: '#9 핵심 제례 전당 · 다섯 가지 건축 비밀',
    },
    features: [
      {
        id: 'tongtian',
        num: '1',
        x: 28.4,
        y: 22.4,
        voiceId: 'bldg_dacheng_tongtian',
        lihoPose: './assets/liho/point-left.png',
        photo: './assets/track1/features/dacheng_tongtian.jpg',
        shortLabel: {
          'zh-TW': '通天筒（藏經筒）',
          en: 'Tongtian Columns',
          ja: '通天筒（蔵経筒）',
          ko: '통천통(장경통)',
        },
        title: {
          'zh-TW': '通天筒（藏經筒）— 才高八斗・通達天聽',
          en: 'Tongtian Columns — Towering Scholarship',
          ja: '通天筒（蔵経筒）— 天に通じる学識',
          ko: '통천통(장경통) — 하늘에 닿는 학식',
        },
        desc: {
          'zh-TW': '矗立於正脊兩側的一對圓筒，傳說源於秦火焚書時士人藏經護典的智慧，同時讚頌孔子德行與學識「才高八斗、通達天聽」，為孔廟獨有建築彩蛋。',
          en: 'Twin cylindrical columns rising from the roof ridge—celebrating the ancient preservation of Confucian classics and scholarship reaching the heavens.',
          ja: '大屋根の両端に立つ円筒。焚書坑儒の際に経典を守った故事に由来し、「才高八斗」の深い学識を象徴します。',
          ko: '지붕 양끝에 우뚝 선 한 쌍의 원통으로, 고대 유가 경전을 지켜낸 지혜와 하늘에 닿는 공자의 높은 학식을 상징합니다.',
        },
      },
      {
        id: 'pagoda',
        num: '2',
        x: 50.0,
        y: 19.5,
        voiceId: 'bldg_dacheng_pagoda',
        lihoPose: './assets/liho/scholar-teach.png',
        photo: './assets/track1/features/dacheng_pagoda.jpg',
        shortLabel: {
          'zh-TW': '雙龍護塔（九層寶塔）',
          en: 'Twin Dragons & Pagoda',
          ja: '双龍護塔（九重宝塔）',
          ko: '쌍룡호탑(구층보탑)',
        },
        title: {
          'zh-TW': '雙龍護塔（九層寶塔）— 鎮殿辟邪・文運昌隆',
          en: 'Twin Dragons & Nine-Tier Pagoda — Literary Fortune',
          ja: '双龍護塔（九重宝塔）— 文運隆盛の象徴',
          ko: '쌍룡호탑(구층보탑) — 문운 융성의 상징',
        },
        desc: {
          'zh-TW': '正脊中央矗立精緻多層寶塔，左右雙龍昂首護持，兼具鎮殿辟邪、祈願文風鼎盛之寓意，更象徵至聖先師德澤高如寶塔。',
          en: 'At the crest of the main ridge stands a miniature multi-tier pagoda guarded by twin dragons—warding off misfortune and celebrating flourishing scholarship.',
          ja: '大屋根中央にそびえる宝塔と二頭の龍は、厄除けと文運隆盛を祈り、孔子の崇高な徳を表しています。',
          ko: '지붕 정중앙의 다층 보탑과 좌우 쌍룡은 액운을 막고 학문의 융성함과 공자의 드높은 덕을 기립니다.',
        },
      },
      {
        id: 'chixiao',
        num: '3',
        x: 82.0,
        y: 37.5,
        voiceId: 'bldg_dacheng_chixiao',
        lihoPose: './assets/liho/scholar-idea.png',
        photo: './assets/track1/features/dacheng_chixiao.jpg',
        shortLabel: {
          'zh-TW': '屋脊鴟鴞（有教無類）',
          en: 'Roof Owls (Chixiao)',
          ja: '屋根の鴟鴞（有教無類）',
          ko: '지붕 치효(유교무류)',
        },
        title: {
          'zh-TW': '屋脊鴟鴞 — 夫子感化・有教無類',
          en: 'Terracotta Roof Owls (Chixiao) — Education for All',
          ja: '屋根の鴟鴞 — 孔子の徳と「有教無類」',
          ko: '지붕 치효 — 공자의 인덕과 유교무류',
        },
        desc: {
          'zh-TW': '垂脊翼角上排列著成群泥塑貓頭鷹（鴟鴞）。古人原視其為不祥惡鳥，卻因受孔子仁德感化而安棲殿頂，象徵夫子「有教無類」的包容胸懷。',
          en: 'Rows of terracotta owls perched along the sloping eaves—once feared birds tamed by Confucius’s benevolence, embodying "Education for All."',
          ja: '軒先に並ぶフクロウ（鴟鴞）の彫刻。孔子の徳に感化されたとされ、「有教無類（分け隔てなく教える）」の象徴です。',
          ko: '추녀 끝에 줄지어 앉은 올빼미(치효) 조각은 공자의 덕에 감화된 상징으로, 차별 없는 교육 ‘유교무류’를 뜻합니다.',
        },
      },
      {
        id: 'plaque',
        num: '4',
        x: 50.0,
        y: 48.0,
        voiceId: 'bldg_dacheng_plaque',
        lihoPose: './assets/liho/plaque-1.png',
        photo: './assets/track1/features/dacheng_plaque.jpg',
        shortLabel: {
          'zh-TW': '重檐歇山與御賜匾額',
          en: 'Double Eaves & Plaques',
          ja: '重檐歇山と御賜扁額',
          ko: '중첨 지붕과 어사 현판',
        },
        title: {
          'zh-TW': '重檐歇山與御賜匾額 — 三百六十年尊師榮耀',
          en: 'Double-Eave Roof & Imperial Plaques — 360 Years of Honor',
          ja: '重檐歇山造りと歴代御賜扁額',
          ko: '중첨 팔작지붕과 역대 어사 현판',
        },
        desc: {
          'zh-TW': '尊貴的重檐歇山式屋頂配以無柱外廊，殿內完整懸掛清代康熙「萬世師表」至當代總統御賜匾額，見證臺灣三百六十餘年儒學薪火。',
          en: 'Beneath the dignified double-eave roof hang imperial plaques bestowed since Emperor Kangxi’s 1684 "Model Teacher for Ten Thousand Ages."',
          ja: '重檐歇山造りの荘厳な屋根の下には、1684年康熙帝「萬世師表」から現代総統までの御賜扁額が並びます。',
          ko: '격조 높은 중첨 팔작지붕 아래에는 1684년 강희제 ‘만세사표’부터 역대 어사 현판이 고스란히 보존되어 있습니다.',
        },
      },
      {
        id: 'terrace',
        num: '5',
        x: 50.0,
        y: 82.5,
        voiceId: 'bldg_dacheng_terrace',
        lihoPose: './assets/liho/dance-1.png',
        photo: './assets/track1/features/dacheng_terrace.jpg',
        shortLabel: {
          'zh-TW': '露臺丹墀（六佾舞台）',
          en: 'Ceremonial Terrace',
          ja: '露台丹墀（六佾の舞台）',
          ko: '노대 단지(육일무 무대)',
        },
        title: {
          'zh-TW': '露臺丹墀 — 祭孔六佾舞與雅樂十三音舞台',
          en: 'Ceremonial Terrace — Stage of the Six-Row Dance',
          ja: '露台丹墀 — 祭孔六佾の舞と雅楽十三音の舞台',
          ko: '노대 단지 — 제례 육일무와 아악 13음 무대',
        },
        desc: {
          'zh-TW': '殿前寬廣的白石高台稱為「露臺」又稱「丹墀」。每年春秋釋奠典禮，36 位佾生手持籥翟，於此伴隨雅樂十三音獻演莊嚴「六佾舞」。',
          en: 'This broad sandstone terrace hosts the annual Confucius Memorial Ceremony, where 36 dancers perform the Six-Row Dance to 13-Tone Yayue music.',
          ja: '殿前の広い石造り舞台「露台（丹墀）」。毎年釈奠大典で36名の佾生が雅楽十三音に合わせ「六佾の舞」を奉納します。',
          ko: '전각 앞 넓은 흰 돌무대인 노대에서는 해마다 석전대제 때 36명의 일생이 아악 13음에 맞춰 ‘육일무’를 봉납합니다.',
        },
      },
    ],
  },

  minglun: {
    id: 'minglun',
    landmarkId: 4,
    image: './assets/track1/building-minglun.svg',
    introVoiceId: 'bldg_minglun_intro',
    otherBuildingId: 'dacheng',
    hasDachengExtensions: false,
    name: {
      'zh-TW': '明倫堂',
      en: 'Minglun Hall',
      ja: '明倫堂',
      ko: '명륜당',
    },
    tagline: {
      'zh-TW': '#4 全臺首學古講堂・五大書院特色解構',
      en: '#4 Historic Confucian Lecture Hall · Five Highlights',
      ja: '#4 全臺首学の古講堂・五つの見どころ',
      ko: '#4 전대수학 옛 강당 · 다섯 가지 서원 특징',
    },
    features: [
      {
        id: 'plaque',
        num: '1',
        x: 50.0,
        y: 38.8,
        voiceId: 'bldg_minglun_plaque',
        lihoPose: './assets/liho/plaque-2.png',
        photo: './assets/track1/features/minglun_plaque.jpg',
        shortLabel: {
          'zh-TW': '明倫堂古匾與左學右廟',
          en: 'Hall Plaque & Layout',
          ja: '明倫堂の扁額と左学右廟',
          ko: '명륜당 현판과 좌학우묘',
        },
        title: {
          'zh-TW': '明倫堂古匾 — 闡明人倫・左學右廟古制',
          en: 'Minglun Hall Plaque — Illuminating Human Ethics',
          ja: '明倫堂の扁額 — 人倫を説く「左学右廟」の古制',
          ko: '명륜당 현판 — 인륜을 밝히는 좌학우묘 고제',
        },
        desc: {
          'zh-TW': '1665 年由鄭經與陳永華興建，為臺灣最早官辦儒學講堂。「明倫」意即闡明人倫大道，與右側大成殿共同構成傳統「左學右廟」空間格局。',
          en: 'Founded in 1665 as Taiwan’s first public academy lecture hall. "Minglun" means illuminating human ethics, pairing with Dacheng Hall in the classical Left-Academy, Right-Temple plan.',
          ja: '1665年創立の台湾最古の官学講堂。「明倫」は人倫の道を説く意で、大成殿と共に「左学右廟」の伝統的配置を成しています。',
          ko: '1665년 창건된 대만 최초의 관학 강당입니다. ‘명륜’은 인륜의 도리를 밝힌다는 뜻으로, 오른쪽 대성전과 ‘좌학우묘’ 배치를 이룹니다.',
        },
      },
      {
        id: 'daxue',
        num: '2',
        x: 50.0,
        y: 61.0,
        voiceId: 'bldg_minglun_daxue',
        lihoPose: './assets/liho/scholar-book.png',
        photo: './assets/track1/features/minglun_daxue.jpg',
        shortLabel: {
          'zh-TW': '巨幅「大學」壁書',
          en: 'Great Learning Wall',
          ja: '巨幅「大学」壁書',
          ko: '거폭 「대학」 벽서',
        },
        title: {
          'zh-TW': '巨幅「大學」壁書 — 格物致知・修身齊家',
          en: 'Monumental Great Learning Wall — Self-Cultivation',
          ja: '巨幅「大学」壁書 — 格物致知・修身斉家',
          ko: '거폭 「대학」 벽서 — 격물치지 · 수신제가',
        },
        desc: {
          'zh-TW': '堂內正中朱紅隔屏高懸仿元代書法大家趙孟頫筆意之《大學》全文壁書，氣韻端莊流暢，勉勵學子「明明德、親民、止於至善」。',
          en: 'The grand vermilion interior screen displays the complete text of The Great Learning in Zhao Mengfu’s calligraphy—guiding scholars from inner clarity to social harmony.',
          ja: '堂内中央の朱色屏風に元代の書家・趙孟頫の書風に倣った『大学』全文が記され、修身と至善の道を伝えています。',
          ko: '당내 중앙 주홍 병풍에 원대 명필 조맹부의 서풍을 본뜬 『대학』 전문이 펼쳐져 수신과 지선의 가르침을 전합니다.',
        },
      },
      {
        id: 'virtues',
        num: '3',
        x: 29.8,
        y: 50.2,
        voiceId: 'bldg_minglun_virtues',
        lihoPose: './assets/liho/scholar-teach.png',
        photo: './assets/track1/features/minglun_virtues.jpg',
        shortLabel: {
          'zh-TW': '忠孝節義四字古匾',
          en: 'Four Virtues Plaques',
          ja: '忠孝節義の古扁額',
          ko: '충효절의 네 글자 현판',
        },
        title: {
          'zh-TW': '忠孝節義四字古匾 — 儒學立身根本準則',
          en: 'Loyalty, Filial Piety, Integrity & Righteousness',
          ja: '忠・孝・節・義 — 儒学立身の四本柱',
          ko: '충·효·절·의 현판 — 유학 입신의 근본 덕목',
        },
        desc: {
          'zh-TW': '堂內高懸「忠、孝、節、義」四大古匾，凝聚儒家處世核心品格，提醒古今學子求學不為功名利祿，首重涵養德行與社會擔當。',
          en: 'Four classic moral plaques—Loyalty, Filial Piety, Integrity, and Righteousness—remind scholars that true education begins with noble character.',
          ja: '堂内に掲げられた「忠・孝・節・義」の四字は、学問は単なる立身出世のためではなく人格陶冶にあることを教えています。',
          ko: '당내에 걸린 ‘충·효·절·의’ 현판은 배움의 목적이 출세가 아니라 바른 품성과 사회적 책임을 기르는 데 있음을 일깨웁니다.',
        },
      },
      {
        id: 'timber',
        num: '4',
        x: 72.4,
        y: 50.8,
        voiceId: 'bldg_minglun_timber',
        lihoPose: './assets/liho/point-right.png',
        photo: './assets/track1/features/minglun_timber.jpg',
        shortLabel: {
          'zh-TW': '傳統木構與採光講堂',
          en: 'Timber Truss Lecture Hall',
          ja: '伝統木造架構と採光空間',
          ko: '전통 목조 가구와 채광 강당',
        },
        title: {
          'zh-TW': '抬樑式大木結構 — 敞朗通透的書院氣韻',
          en: 'Traditional Timber Trusses — Open Scholarly Architecture',
          ja: '伝統の抬梁式木造架構 — 光あふれる書院空間',
          ko: '전통 대목 구조 — 자연광이 스며드는 서원 공간',
        },
        desc: {
          'zh-TW': '採閩南傳統抬樑式大木棟架與三開間敞開軒廊，導入庭院自然天光與微風，展現清代臺灣府學寧靜清雅的讀書講學氛圍。',
          en: 'Built with classical Minnan beam-frame timber trusses and airy open veranda bays that invite courtyard sunlight and breeze into the lecture hall.',
          ja: '伝統的な抬梁式の木造架構と開放的な軒廊が自然光と風を招き入れ、静謐で端正な講学の空間を今に伝えます。',
          ko: '전통 목조 들보 구조와 탁 트인 처마가 마당의 햇살과 바람을 끌어들여 옛 서원의 고요하고 단아한 정취를 전합니다.',
        },
      },
      {
        id: 'gate',
        num: '5',
        x: 78.5,
        y: 82.0,
        voiceId: 'bldg_minglun_gate',
        lihoPose: './assets/liho/welcome-arms.png',
        photo: './assets/track1/features/minglun_gate.jpg',
        shortLabel: {
          'zh-TW': '入德之門與進學動線',
          en: 'Gate of Entering Virtue',
          ja: '入徳之門と進学の動線',
          ko: '입덕지문과 입학 동선',
        },
        title: {
          'zh-TW': '入德之門與進學動線 — 先入德、後明倫',
          en: 'Gate of Entering Virtue — First Virtue, Then Learning',
          ja: '入徳之門と進学の道 — まず徳を修め、倫を明かす',
          ko: '입덕지문과 진학 동선 — 먼저 덕을 쌓고 인륜을 밝히다',
        },
        desc: {
          'zh-TW': '古時儒生必先由東大成坊步入「入德之門」，再沿石階踏進明倫堂聽講，深寓求學須先「入德」涵養心性、方能「明倫」成才之禮序。',
          en: 'Scholars traditionally passed through the Gate of Entering Virtue before stepping into Minglun Hall—symbolizing that moral cultivation precedes wisdom.',
          ja: 'かつての学徒は「入徳之門」をくぐってから明倫堂へと進みました。まず徳を修めてこそ真の学問に通じるという教えです。',
          ko: '옛 유생들은 ‘입덕지문’을 지나 명륜당에 올랐으며, 먼저 덕을 닦아야 참된 학문과 인륜에 이른다는 깊은 뜻을 담고 있습니다.',
        },
      },
    ],
  },
};
