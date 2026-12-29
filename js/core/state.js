/* ==========================================================================
   Central Reactive State Machine & Zero-Storage Lifecycle Manager
   ========================================================================== */

export const SCREENS = {
  S0_IDLE: 'S0_IDLE',
  S1_CALLIGRAPHY: 'S1_CALLIGRAPHY',
  S2_LIHO_WELCOME: 'S2_LIHO_WELCOME',
  S3_LANG_SELECT: 'S3_LANG_SELECT',
  S4_TRACK_HUB: 'S4_TRACK_HUB',
  T1_MAP: 'T1_MAP',
  T1_BUILDING_DETAIL: 'T1_BUILDING_DETAIL',
  T1_PLAQUES: 'T1_PLAQUES',
  T1_LIUYI: 'T1_LIUYI',
  T2_S1_ETIQUETTE: 'T2_S1_ETIQUETTE',
  T2_S2_BIANCHONG: 'T2_S2_BIANCHONG',
  T2_S3_ANALECTS: 'T2_S3_ANALECTS',
  T2_S4_OMAMORI: 'T2_S4_OMAMORI',
};

const listeners = new Set();

export const appState = {
  screen: SCREENS.S0_IDLE,
  prevScreen: null,
  lang: 'zh-TW',
  bgMode: 'pure', // 'pure' (default real Transparent OLED) | 'dacheng' (optional presentation preview)
  showErgoOverlay: false,
  simHighNoise: false,

  // Track 1
  selectedLandmarkId: 9,
  selectedEggId: null,
  activeBuildingId: 'dacheng', // 'dacheng' | 'minglun'
  activeFeatureId: null, // null = Act 1 (3D Building Overview); featureId = Act 2 (Full Real Photo + PiP)
  t1ReturnScreen: 'T1_MAP',
  yayueBarOpen: false,
  plaqueIndex: 0,
  plaqueDirection: 'init',
  ichTab: 'props', // 'props' | 'ritual'

  // Track 2
  score: 0,
  seals: {
    etiquette: false, // 知禮印
    music: false,     // 識樂印
    wisdom: false,    // 明思印
  },
  stage1Step: 'quiz', // 'quiz' | 'pose' | 'award'
  stage3PromptIndex: 0,
  stage4Step: 'confirm', // 'confirm' | 'result'
  selectedPhotoSource: 'stage1', // 'stage1' | 'retake'
  stageBriefed: {
    s1: false,
    s2: false,
    s3: false,
    s4: false,
  },

  // Zero-Storage RAM Buffer (Never written to disk)
  ramBuffer: {
    stage1PhotoUrl: null,
    retakePhotoUrl: null,
    omamoriDataUrl: null,
    expiresAt: null, // Epoch ms (5 minutes TTL)
    lastWipedAt: null,
  },

  // Idle Watchdog (45s total; warning at last 10s)
  idleSeconds: 0,
  idleLimit: 45,
  idleWarningShown: false,
};

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify(eventType = 'update', payload = null) {
  for (const fn of listeners) {
    fn(appState, eventType, payload);
  }
}

export function touchActivity() {
  if (appState.idleSeconds > 0 || appState.idleWarningShown) {
    appState.idleSeconds = 0;
    appState.idleWarningShown = false;
    notify('idle-reset');
  }
}

export function setState(patch, eventType = 'update') {
  Object.assign(appState, patch);
  notify(eventType, patch);
}

export function navigate(nextScreen, extraPatch = {}) {
  appState.prevScreen = appState.screen;
  appState.screen = nextScreen;
  Object.assign(appState, extraPatch);
  touchActivity();
  notify('navigate', { from: appState.prevScreen, to: nextScreen });
}

const HTML_LANG_MAP = {
  'zh-TW': 'zh-Hant',
  en: 'en',
  ja: 'ja',
  ko: 'ko',
};

function syncDocumentLang(lang) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.lang = HTML_LANG_MAP[lang] || 'zh-Hant';
  document.documentElement.dataset.lang = lang;
}

syncDocumentLang(appState.lang);

export function setLanguage(lang) {
  if (appState.lang === lang) return;
  appState.lang = lang;
  syncDocumentLang(lang);
  touchActivity();
  notify('lang-change', { lang });
}

export function storeRamPhoto(slot, dataUrl) {
  if (slot === 'stage1') {
    appState.ramBuffer.stage1PhotoUrl = dataUrl;
  } else if (slot === 'retake') {
    appState.ramBuffer.retakePhotoUrl = dataUrl;
    appState.selectedPhotoSource = 'retake';
  } else if (slot === 'omamori') {
    appState.ramBuffer.omamoriDataUrl = dataUrl;
    appState.ramBuffer.expiresAt = Date.now() + 5 * 60 * 1000;
  }
  notify('ram-update');
}

export function getActiveVisitorPhoto() {
  if (appState.selectedPhotoSource === 'retake' && appState.ramBuffer.retakePhotoUrl) {
    return appState.ramBuffer.retakePhotoUrl;
  }
  return appState.ramBuffer.stage1PhotoUrl || appState.ramBuffer.retakePhotoUrl || null;
}

export function wipeRamBuffer(reason = 'manual') {
  appState.ramBuffer.stage1PhotoUrl = null;
  appState.ramBuffer.retakePhotoUrl = null;
  appState.ramBuffer.omamoriDataUrl = null;
  appState.ramBuffer.expiresAt = null;
  appState.ramBuffer.lastWipedAt = new Date().toLocaleTimeString();
  notify('ram-wiped', { reason });
}

export function resetTrack2Progress() {
  appState.score = 0;
  appState.seals = { etiquette: false, music: false, wisdom: false };
  appState.stage1Step = 'quiz';
  appState.stage4Step = 'confirm';
  appState.selectedPhotoSource = 'stage1';
  appState.stageBriefed = { s1: false, s2: false, s3: false, s4: false };
  wipeRamBuffer('track2-reset');
}

export function fullIdleReset() {
  resetTrack2Progress();
  appState.yayueBarOpen = false;
  appState.selectedLandmarkId = 9;
  appState.selectedEggId = null;
  appState.activeBuildingId = 'dacheng';
  appState.activeFeatureId = 'tongtian';
  appState.t1ReturnScreen = SCREENS.T1_MAP;
  appState.idleSeconds = 0;
  appState.idleWarningShown = false;
  navigate(SCREENS.S0_IDLE);
}

export function getBackTarget(screen) {
  switch (screen) {
    case SCREENS.S4_TRACK_HUB:
      return SCREENS.S3_LANG_SELECT;
    case SCREENS.T1_MAP:
      return SCREENS.S4_TRACK_HUB;
    case SCREENS.T1_BUILDING_DETAIL:
      return SCREENS.T1_MAP;
    case SCREENS.T1_PLAQUES:
    case SCREENS.T1_LIUYI:
      return appState.t1ReturnScreen || SCREENS.T1_MAP;
    case SCREENS.T2_S1_ETIQUETTE:
    case SCREENS.T2_S2_BIANCHONG:
    case SCREENS.T2_S3_ANALECTS:
    case SCREENS.T2_S4_OMAMORI:
      return SCREENS.S4_TRACK_HUB;
    default:
      return SCREENS.S4_TRACK_HUB;
  }
}

export function getTrack2ProgressPercent() {
  let done = 0;
  if (appState.seals.etiquette) done += 1;
  if (appState.seals.music) done += 1;
  if (appState.seals.wisdom) done += 1;
  if (appState.screen === SCREENS.T2_S4_OMAMORI && appState.stage4Step === 'result') done += 1;
  return Math.min(100, Math.round((done / 4) * 100));
}
