import React, { useState } from 'react';
import {
  BookOpen,
  FolderOpen,
  Headphones,
  Library,
  Search,
  Share2,
  Sparkles,
} from 'lucide-react';
import { LIBRARY_BOOKS } from '../data/libraryCatalog';
import { BookCover } from './BookCover';
import { DiwanLogoIcon, IslamicDivider } from './IslamicIcons';
import type { BookmarkItem, TabId } from '../types';

interface HomeViewProps {
  lastBookmark?: BookmarkItem;
  onNavigateTab: (tab: TabId) => void;
  onOpenQuran: (surah: number, ayah?: number) => void;
  onOpenBook: (bookId: string, chapterId?: string) => void;
  onSearchSubmit: (q: string) => void;
  onShareQuote: (q: { text: string; source: string; subSource?: string; isQuran?: boolean }) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  lastBookmark,
  onNavigateTab,
  onOpenQuran,
  onOpenBook,
  onSearchSubmit,
  onShareQuote,
}) => {
  const [quickQuery, setQuickQuery] = useState('');

  const featuredBooks = [
    LIBRARY_BOOKS.find((b) => b.id === 'tafsir-ibn-kathir'),
    LIBRARY_BOOKS.find((b) => b.id === 'tafsir-shaarawy'),
    LIBRARY_BOOKS.find((b) => b.id === 'sahih-bukhari'),
    LIBRARY_BOOKS.find((b) => b.id === 'zad-al-maad'),
    LIBRARY_BOOKS.find((b) => b.id === 'tajweed-muyassar'),
  ].filter((b): b is NonNullable<typeof b> => Boolean(b));

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickQuery.trim()) {
      onSearchSubmit(quickQuery.trim());
    }
  };

  return (
    <div className="w-full h-full scroll-area px-4 md:px-7 py-5 space-y-6">
      {/* Hero Banner */}
      <section
        className="rounded-3xl p-5 md:p-7 relative overflow-hidden border"
        style={{
          background: 'linear-gradient(135deg, #065F46 0%, #033A2B 100%)',
          borderColor: '#B48A3E',
          color: '#FAF6EE',
        }}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <DiwanLogoIcon className="w-12 h-12 shrink-0" />
              <div>
                <p className="text-xs font-bold tracking-wide text-[#E8CC75]">
                  المكتبة الإسلامية الكبرى المقروءة والمسموعة
                </p>
                <h1 className="text-xl md:text-2xl font-extrabold text-[#FAF6EE]">
                  ديوان الإسلام برو — Diwan Al-Islam Pro
                </h1>
              </div>
            </div>
            <p className="text-xs md:text-sm text-[#D9EFE6] leading-relaxed">
              القرآن الكريم كاملاً بالرسم العثماني مع أمهات التفاسير (ابن كثير، الطبري، الشعراوي، السعدي)، الصحاح الستة والفقه والسيرة والتجويد — بواجهة هادئة فائقة السرعة تعمل أوفلاين بذكاء.
            </p>

            {/* Quick Search */}
            <form onSubmit={handleQuickSearch} className="pt-1 flex items-center gap-2 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute right-3.5 top-3 text-[#065F46]" />
                <input
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="ابحث في القرآن، التفاسير، البخاري، مسلم، أو الفقه..."
                  className="w-full pr-10 pl-3 py-2.5 rounded-xl text-xs md:text-sm bg-[#FAF6EE] text-[#1F2421] outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold shrink-0 cursor-pointer"
                style={{ backgroundColor: '#B48A3E', color: '#FFFFFF' }}
              >
                بحث
              </button>
            </form>
          </div>

          {/* Continue Reading Pill */}
          <div className="lg:w-72 shrink-0 rounded-2xl p-4 bg-black/20 border border-[#D4AF37]/40 space-y-2.5">
            <p className="text-[11px] font-bold text-[#E8CC75] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              واصل القراءة من حيث توقفت
            </p>
            {lastBookmark ? (
              <>
                <p className="text-sm font-bold text-[#FAF6EE] line-clamp-1">{lastBookmark.title}</p>
                <p className="text-[11px] text-[#CBE7DC] line-clamp-1">{lastBookmark.subtitle}</p>
                <button
                  type="button"
                  onClick={() => {
                    if (lastBookmark.type === 'quran' && lastBookmark.surahNumber) {
                      onOpenQuran(lastBookmark.surahNumber, lastBookmark.ayahNumber);
                    } else {
                      onOpenBook(lastBookmark.bookId, lastBookmark.chapterId);
                    }
                  }}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-[#FAF6EE] text-[#065F46] cursor-pointer"
                >
                  متابعة القراءة الآن
                </button>
              </>
            ) : (
              <>
                <p className="text-sm font-bold text-[#FAF6EE]">المصحف الشريف — سورة الفاتحة</p>
                <p className="text-[11px] text-[#CBE7DC]">ابدأ رحلتك مع التلاوة والتفسير الفوري</p>
                <button
                  type="button"
                  onClick={() => onOpenQuran(1, 1)}
                  className="w-full py-2 rounded-xl text-xs font-bold bg-[#FAF6EE] text-[#065F46] cursor-pointer"
                >
                  افتح المصحف الشريف
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Quick 4 Main Portals */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            title: 'القرآن الكريم العثماني',
            sub: '114 سورة • 5 تفاسير فورية',
            icon: BookOpen,
            onClick: () => onNavigateTab('quran'),
          },
          {
            title: 'أمهات الكتب والصحاح',
            sub: 'التفسير، البخاري، مسلم، الفقه',
            icon: Library,
            onClick: () => onNavigateTab('library'),
          },
          {
            title: 'أحكام التجويد الصوتية',
            sub: 'أمثلة قرآنية تطبيقية مسموعة',
            icon: Headphones,
            onClick: () => onOpenBook('tajweed-muyassar', 'tj-noon'),
          },
          {
            title: 'رف كتبي الخاصة',
            sub: 'استيراد PDF و TXT وقراءتها صوتياً',
            icon: FolderOpen,
            onClick: () => onNavigateTab('mybooks'),
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.title}
              type="button"
              onClick={item.onClick}
              className="p-4 rounded-2xl card-surface text-right flex items-center gap-3 hover:-translate-y-0.5 transition-transform cursor-pointer"
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs md:text-sm font-extrabold truncate" style={{ color: 'var(--text-main)' }}>
                  {item.title}
                </p>
                <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                  {item.sub}
                </p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Daily Verse / Wisdom Card */}
      <section className="rounded-2xl p-5 card-surface border-2" style={{ borderColor: 'var(--gold)' }}>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span
            className="text-xs font-bold px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
          >
            ✦ آية وتدبّر اليوم
          </span>
          <button
            type="button"
            onClick={() =>
              onShareQuote({
                text: 'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ',
                source: 'سورة الرعد — الآية ٢٨',
                subSource: 'القرآن الكريم',
                isQuran: true,
              })
            }
            className="px-3 py-1 rounded-xl text-xs font-bold elevated-surface inline-flex items-center gap-1.5 cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            <Share2 className="w-3.5 h-3.5" />
            مشاركة كبطاقة
          </button>
        </div>
        <p className="font-quran-amiri text-xl md:text-2xl text-center py-2" style={{ color: 'var(--text-main)' }}>
          ﴿ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ ﴾
        </p>
        <IslamicDivider className="w-40 mx-auto my-1" />
        <p className="text-xs text-center" style={{ color: 'var(--text-muted)' }}>
          سورة الرعد: الآية 28 — «حقيقٌ بالقلب أن لا يطمئن لشيء سوى ذكر الله، فإنه لا شيء ألذ للقلوب ولا أشهى من محبة خالقها والأنس به» (تفسير السعدي).
        </p>
      </section>

      {/* Featured Books Shelf */}
      <section className="space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base md:text-lg font-extrabold" style={{ color: 'var(--text-main)' }}>
              مختارات من أمهات المكتبة
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              أبرز كتب التفسير والحديث والفقه والتجويد الجاهزة للقراءة والاستماع
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('library')}
            className="text-xs font-bold px-3 py-1.5 rounded-xl elevated-surface cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            عرض المكتبة كاملة
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {featuredBooks.map((book) => (
            <BookCover key={book.id} book={book} compact onClick={() => onOpenBook(book.id)} />
          ))}
        </div>
      </section>
    </div>
  );
};
