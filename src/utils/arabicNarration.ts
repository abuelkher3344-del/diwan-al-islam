export interface ArabicVoiceOption {
  id: string;
  label: string;
  description: string;
  pitch: number;
  rateFactor: number;
  preferredLangs: string[];
  systemVoiceName?: string;
}

export const CURATED_ARABIC_VOICES: ArabicVoiceOption[] = [
  {
    id: 'classic',
    label: 'الراوي الفصيح',
    description: 'نبرة عربية فصيحة رصينة للتفسير والسيرة والحديث',
    pitch: 0.96,
    rateFactor: 1.0,
    preferredLangs: ['ar-sa', 'ar-001', 'ar-ae', 'ar'],
  },
  {
    id: 'epic',
    label: 'الراوي الوقور',
    description: 'صوت عميق متزن للمتون والخطب والسير الكبرى',
    pitch: 0.85,
    rateFactor: 0.94,
    preferredLangs: ['ar-sa', 'ar-sy', 'ar-jo', 'ar'],
  },
  {
    id: 'calm',
    label: 'الراوي الهادئ',
    description: 'سرد تأملي مريح للأذكار والقراءة الطويلة',
    pitch: 1.06,
    rateFactor: 0.90,
    preferredLangs: ['ar-eg', 'ar-lb', 'ar-sa', 'ar'],
  },
  {
    id: 'vivid',
    label: 'الراوي المعبّر',
    description: 'أداء حيوي واضح لإبراز المعاني والتنقلات',
    pitch: 1.12,
    rateFactor: 1.05,
    preferredLangs: ['ar-eg', 'ar-sa', 'ar-ae', 'ar'],
  },
];

const VOICE_KEY = 'diwan_al_islam_voice_v1';

export function loadSavedVoiceId(): string {
  try {
    return localStorage.getItem(VOICE_KEY) || 'classic';
  } catch {
    return 'classic';
  }
}

export function saveVoiceId(id: string): void {
  try {
    localStorage.setItem(VOICE_KEY, id);
  } catch {
    // ignore storage errors
  }
}

export function sanitizeArabicNarrationText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\([^)]*[A-Za-z][^)]*\)/g, ' ')
    .replace(/\[[^\]]*[A-Za-z][^\]]*\]/g, ' ')
    .replace(/[A-Za-z]+/g, ' ')
    .replace(/ﷺ/g, ' صلى الله عليه وسلم ')
    .replace(/ق\s*\.\s*م/g, ' قبل الميلاد ')
    .replace(/(\d+)\s*هـ/g, '$1 للهجرة ')
    .replace(/(\d+)\s*م(?=\s|$|[،.])/g, '$1 ميلادية ')
    .replace(/[﴿﴾«»""]/g, ' ')
    .replace(/[•|✓—–]/g, '، ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function chunkArabicText(raw: string, maxChars = 170): string[] {
  const clean = sanitizeArabicNarrationText(raw);
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const sentenceParts = clean
    .split(/(?<=[.!؟؛\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = '';

  const pushPiece = (piece: string) => {
    if (piece.length <= maxChars) {
      if (buffer && buffer.length + 1 + piece.length <= maxChars) {
        buffer = `${buffer} ${piece}`;
      } else {
        if (buffer) chunks.push(buffer);
        buffer = piece;
      }
      return;
    }

    const subParts = piece
      .split(/(?<=[،:])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const sub of subParts) {
      if (sub.length <= maxChars) {
        if (buffer && buffer.length + 1 + sub.length <= maxChars) {
          buffer = `${buffer} ${sub}`;
        } else {
          if (buffer) chunks.push(buffer);
          buffer = sub;
        }
      } else {
        const words = sub.split(/\s+/);
        for (const w of words) {
          if (!buffer) {
            buffer = w;
          } else if (buffer.length + 1 + w.length <= maxChars) {
            buffer = `${buffer} ${w}`;
          } else {
            chunks.push(buffer);
            buffer = w;
          }
        }
      }
    }
  };

  for (const part of sentenceParts) {
    pushPiece(part);
  }
  if (buffer) chunks.push(buffer);

  return chunks.length > 0 ? chunks : [clean];
}

export function getStrictArabicBrowserVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis
    .getVoices()
    .filter((v) => /^ar([-_]|$)/i.test(v.lang) || /arabic|عرب/i.test(v.name));
}

export function buildVoiceOptions(
  systemVoices: { name: string; lang: string }[]
): ArabicVoiceOption[] {
  const curated = CURATED_ARABIC_VOICES.map((preset, idx) => {
    if (systemVoices.length >= 1) {
      const alt = systemVoices[idx % systemVoices.length];
      return {
        ...preset,
        systemVoiceName: alt?.name,
      };
    }
    return preset;
  });

  const extraSystem: ArabicVoiceOption[] = systemVoices.map((sv, i) => ({
    id: `sys:${sv.name}`,
    label: `صوت الجهاز ${i + 1} (${sv.lang})`,
    description: sv.name,
    pitch: 1.0,
    rateFactor: 1.0,
    preferredLangs: [sv.lang.toLowerCase(), 'ar-sa', 'ar'],
    systemVoiceName: sv.name,
  }));

  return [...curated, ...extraSystem];
}

export function resolveBrowserArabicVoice(
  option: ArabicVoiceOption,
  arabicVoices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  if (!arabicVoices.length) return null;
  if (option.systemVoiceName) {
    const exact = arabicVoices.find((v) => v.name === option.systemVoiceName);
    if (exact) return exact;
  }
  for (const pref of option.preferredLangs) {
    const match = arabicVoices.find((v) => v.lang.toLowerCase().startsWith(pref));
    if (match) return match;
  }
  return arabicVoices[0];
}
