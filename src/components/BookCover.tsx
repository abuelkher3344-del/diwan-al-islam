import React from 'react';
import { Headphones } from 'lucide-react';
import type { BookMeta } from '../types';

const COVER_STYLES: Record<BookMeta['coverTheme'], { bg: string; border: string; accent: string }> = {
  emerald: { bg: 'linear-gradient(145deg, #065F46 0%, #022C22 100%)', border: '#D4AF37', accent: '#E8CC75' },
  gold: { bg: 'linear-gradient(145deg, #8C6423 0%, #4E340E 100%)', border: '#F2D68A', accent: '#FFF2CE' },
  burgundy: { bg: 'linear-gradient(145deg, #6B1D2F 0%, #380D17 100%)', border: '#D4AF37', accent: '#F2D68A' },
  navy: { bg: 'linear-gradient(145deg, #16304B 0%, #0A192A 100%)', border: '#C9A44C', accent: '#E8CC75' },
  teal: { bg: 'linear-gradient(145deg, #0F5C66 0%, #072E34 100%)', border: '#D4AF37', accent: '#F0D48A' },
  amber: { bg: 'linear-gradient(145deg, #7C4A15 0%, #3F2308 100%)', border: '#E5BE67', accent: '#FCE8B2' },
};

interface BookCoverProps {
  book: BookMeta;
  onClick: () => void;
  compact?: boolean;
}

export const BookCover: React.FC<BookCoverProps> = ({ book, onClick, compact = false }) => {
  const style = COVER_STYLES[book.coverTheme] || COVER_STYLES.emerald;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-right w-full flex flex-col rounded-2xl overflow-hidden card-surface transition-transform duration-150 active:scale-[0.98] hover:-translate-y-0.5 cursor-pointer"
    >
      {/* Ornate Islamic Hardcover */}
      <div
        className={`relative w-full ${compact ? 'h-32' : 'h-40'} p-3.5 flex flex-col justify-between overflow-hidden`}
        style={{ background: style.bg }}
      >
        {/* Spine ridge */}
        <div className="absolute inset-y-0 right-0 w-2.5 bg-black/25 border-l border-white/15" />

        {/* Inner gold frame */}
        <div
          className="absolute inset-2.5 right-4 rounded-lg pointer-events-none"
          style={{ border: `1px solid ${style.border}66` }}
        />

        {/* Top badge */}
        <div className="relative z-10 flex items-center justify-between pr-2">
          <span
            className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: 'rgba(0,0,0,0.28)', color: style.accent }}
          >
            {book.volumesCount > 1 ? `${book.volumesCount} مجلدات` : 'مجلد شامل'}
          </span>
          {book.hasHumanAudio && (
            <span
              className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full"
              style={{ backgroundColor: 'rgba(212,175,55,0.22)', color: '#FFF5D6' }}
            >
              <Headphones className="w-3 h-3" />
              مسموع
            </span>
          )}
        </div>

        {/* Center ornamental title */}
        <div className="relative z-10 pr-2 my-auto text-center">
          <h3 className="font-book font-bold text-base md:text-lg leading-snug text-[#FAF6EE] line-clamp-2">
            {book.title}
          </h3>
        </div>

        {/* Bottom author */}
        <div className="relative z-10 pr-2 text-center">
          <p className="text-[11px] truncate" style={{ color: style.accent }}>
            {book.author}
          </p>
        </div>
      </div>

      {/* Info Footer */}
      <div className="p-3 flex flex-col gap-1 flex-1">
        <p className="text-xs font-semibold line-clamp-1" style={{ color: 'var(--text-main)' }}>
          {book.subtitle}
        </p>
        <p className="text-[11px] line-clamp-2 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          {book.description}
        </p>
      </div>
    </button>
  );
};
