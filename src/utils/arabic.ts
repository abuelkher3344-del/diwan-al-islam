const ARABIC_DIACRITICS_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

export function stripTashkeel(input: string): string {
  return input
    .replace(ARABIC_DIACRITICS_RE, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .trim()
    .toLowerCase();
}

export function normalizeQuery(query: string): string {
  return stripTashkeel(query).replace(/\s+/g, ' ');
}

export function matchesArabic(text: string, query: string): boolean {
  const q = normalizeQuery(query);
  if (!q) return false;
  return stripTashkeel(text).includes(q);
}

const EASTERN_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicDigits(num: number | string): string {
  return String(num).replace(/\d/g, (d) => EASTERN_DIGITS[Number(d)] ?? d);
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export async function generateQuoteCardDataUrl(params: {
  text: string;
  source: string;
  subSource?: string;
  theme?: 'emerald' | 'sepia' | 'night';
  isQuran?: boolean;
}): Promise<string> {
  const { text, source, subSource = '', theme = 'emerald', isQuran = false } = params;
  const width = 1080;
  const height = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const palettes = {
    emerald: {
      bg1: '#064E3B',
      bg2: '#022C22',
      border: '#D4AF37',
      text: '#FAF6EE',
      accent: '#E7C873',
      muted: '#A7F3D0',
    },
    sepia: {
      bg1: '#FAF6EE',
      bg2: '#EFE6D5',
      border: '#B48A3E',
      text: '#1F2937',
      accent: '#065F46',
      muted: '#6B5E4A',
    },
    night: {
      bg1: '#0B131E',
      bg2: '#132030',
      border: '#B48A3E',
      text: '#F1F5F9',
      accent: '#D4AF37',
      muted: '#94A3B8',
    },
  };

  const p = palettes[theme];

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, p.bg1);
  grad.addColorStop(1, p.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric corner accents
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 3;
  ctx.strokeRect(44, 44, width - 88, height - 88);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(58, 58, width - 116, height - 116);

  // Corner diamonds
  const corners = [
    [44, 44],
    [width - 44, 44],
    [44, height - 44],
    [width - 44, height - 44],
  ];
  ctx.fillStyle = p.border;
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 12);
    ctx.lineTo(cx - 12, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Top ornamental header
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.fillStyle = p.accent;
  ctx.font = '700 32px Cairo, sans-serif';
  ctx.fillText('✦  ديوان الإسلام برو  ✦', width / 2, 130);

  // Decorative divider
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 160, 158);
  ctx.lineTo(width / 2 + 160, 158);
  ctx.stroke();

  // Main quote text with smart word wrap
  const trimmed = text.length > 420 ? text.slice(0, 417) + '...' : text;
  const displayQuote = isQuran ? `﴿ ${trimmed} ﴾` : `« ${trimmed} »`;

  const fontSize = trimmed.length > 260 ? 34 : trimmed.length > 140 ? 40 : 48;
  const fontFamily = isQuran ? '"Amiri Quran", "Amiri", serif' : '"Amiri", serif';
  ctx.font = `${isQuran ? '400' : '700'} ${fontSize}px ${fontFamily}`;
  ctx.fillStyle = p.text;

  const maxLineWidth = width - 190;
  const words = displayQuote.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxLineWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineHeight = fontSize * 1.75;
  const totalHeight = lines.length * lineHeight;
  let startY = Math.max(250, (height - 160 - totalHeight) / 2 + 60);

  for (const line of lines.slice(0, 10)) {
    ctx.fillText(line, width / 2, startY);
    startY += lineHeight;
  }

  // Source footer
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 200, height - 210);
  ctx.lineTo(width / 2 + 200, height - 210);
  ctx.stroke();

  ctx.fillStyle = p.accent;
  ctx.font = '700 30px Cairo, sans-serif';
  ctx.fillText(source, width / 2, height - 155);

  if (subSource) {
    ctx.fillStyle = p.muted;
    ctx.font = '500 24px Cairo, sans-serif';
    ctx.fillText(subSource, width / 2, height - 110);
  }

  return canvas.toDataURL('image/png');
}
