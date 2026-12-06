import React, { useEffect, useState } from 'react';
import { Download, Share2, X } from 'lucide-react';
import { generateQuoteCardDataUrl } from '../utils/arabic';

interface QuoteCardModalProps {
  quote: {
    text: string;
    source: string;
    subSource?: string;
    isQuran?: boolean;
  } | null;
  onClose: () => void;
}

export const QuoteCardModal: React.FC<QuoteCardModalProps> = ({ quote, onClose }) => {
  const [cardTheme, setCardTheme] = useState<'emerald' | 'sepia' | 'night'>('emerald');
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!quote) return;
    let active = true;
    generateQuoteCardDataUrl({
      text: quote.text,
      source: quote.source,
      subSource: quote.subSource,
      theme: cardTheme,
      isQuran: quote.isQuran,
    }).then((url) => {
      if (active) setDataUrl(url);
    });
    return () => {
      active = false;
    };
  }, [quote, cardTheme]);

  if (!quote) return null;

  const handleDownload = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `diwan-al-islam-quote-${Date.now()}.png`;
    a.click();
  };

  const handleShare = async () => {
    if (!dataUrl) return;
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], 'diwan-quote.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: 'بطاقة اقتباس — ديوان الإسلام برو',
          text: `${quote.text}\n— ${quote.source}`,
          files: [file],
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: quote.source,
          text: `${quote.text}\n— ${quote.source} (ديوان الإسلام برو)`,
        });
        return;
      }
    } catch {
      // Fall back to download
    }
    handleDownload();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl card-surface overflow-hidden flex flex-col max-h-[92dvh]">
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold text-sm" style={{ color: 'var(--text-main)' }}>
            مشاركة كبطاقة اقتباس فخمة
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg elevated-surface cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 scroll-area flex flex-col gap-3">
          {/* Theme Switcher */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'emerald', label: 'الزمردي الفاخر' },
                { id: 'sepia', label: 'ورق الكتاب' },
                { id: 'night', label: 'الليلي العميق' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setCardTheme(t.id)}
                className="py-2 px-2 rounded-xl text-xs font-bold border cursor-pointer"
                style={{
                  backgroundColor: cardTheme === t.id ? 'var(--accent)' : 'var(--bg-elevated)',
                  color: cardTheme === t.id ? '#FAF6EE' : 'var(--text-main)',
                  borderColor: cardTheme === t.id ? 'var(--gold)' : 'var(--border)',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Preview */}
          <div className="w-full aspect-square rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
            {dataUrl ? (
              <img src={dataUrl} alt="معاينة بطاقة الاقتباس" className="w-full h-full object-contain" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs" style={{ color: 'var(--text-muted)' }}>
                جاري تصميم البطاقة...
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleShare}
              className="py-2.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
            >
              <Share2 className="w-4 h-4" />
              مشاركة فورية
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="py-2.5 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 elevated-surface cursor-pointer"
            >
              <Download className="w-4 h-4" />
              حفظ الصورة PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
