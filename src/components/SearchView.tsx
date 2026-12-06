import React, { useEffect, useState } from 'react';
import { BookOpen, Library, Search, Sparkles } from 'lucide-react';
import { unifiedSearch } from '../services/islamicApi';
import type { SearchResultItem } from '../types';

const SUGGESTIONS = ['الفاتحة', 'الإخلاص', 'الصبر', 'الوضوء', 'الزكاة', 'المد', 'الهجرة', 'بر الوالدين'];

interface SearchViewProps {
  initialQuery?: string;
  onOpenQuran: (surah: number, ayah?: number) => void;
  onOpenBook: (bookId: string, chapterId?: string) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  initialQuery = '',
  onOpenQuran,
  onOpenBook,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<'quran' | 'tafsir' | 'hadith_books'>('quran');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const timer = window.setTimeout(() => {
      setLoading(true);
      unifiedSearch(q)
        .then((res) => {
          setResults(res);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }, 260);
    return () => window.clearTimeout(timer);
  }, [query]);

  const quranResults = results.filter((r) => r.category === 'quran');
  const tafsirResults = results.filter((r) => r.category === 'tafsir');
  const bookResults = results.filter((r) => r.category === 'hadith_books');

  const visibleList =
    activeTab === 'quran' ? quranResults : activeTab === 'tafsir' ? tafsirResults : bookResults;

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      {/* Search Bar Header */}
      <div className="px-4 md:px-6 py-4 border-b card-surface space-y-3" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h1 className="text-lg md:text-xl font-extrabold" style={{ color: 'var(--accent)' }}>
            محرك البحث الموسّع والفهرس الذكي
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            ابحث بمرونة (مع أو بدون تشكيل) في القرآن الكريم، أمهات التفاسير، الصحاح، والفقه والسيرة
          </p>
        </div>

        <div className="relative max-w-3xl">
          <Search className="w-5 h-5 absolute right-3.5 top-3" style={{ color: 'var(--accent)' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="اكتب كلمة أو آية أو حديثاً أو مسألة فقهية..."
            className="w-full pr-11 pl-4 py-2.5 rounded-2xl text-sm elevated-surface outline-none"
            style={{ color: 'var(--text-main)' }}
          />
        </div>

        {/* Suggestions */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <span className="text-[11px] font-bold shrink-0" style={{ color: 'var(--text-muted)' }}>
            مقترحات:
          </span>
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setQuery(s)}
              className="px-2.5 py-1 rounded-xl text-xs font-semibold elevated-surface shrink-0 cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        {/* 3 Result Category Tabs */}
        <div className="grid grid-cols-3 gap-2 max-w-3xl">
          <button
            type="button"
            onClick={() => setActiveTab('quran')}
            className="py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: activeTab === 'quran' ? 'var(--accent)' : 'var(--bg-elevated)',
              color: activeTab === 'quran' ? '#FAF6EE' : 'var(--text-main)',
            }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>القرآن ({quranResults.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tafsir')}
            className="py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: activeTab === 'tafsir' ? 'var(--accent)' : 'var(--bg-elevated)',
              color: activeTab === 'tafsir' ? '#FAF6EE' : 'var(--text-main)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>التفسير ({tafsirResults.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('hadith_books')}
            className="py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: activeTab === 'hadith_books' ? 'var(--accent)' : 'var(--bg-elevated)',
              color: activeTab === 'hadith_books' ? '#FAF6EE' : 'var(--text-main)',
            }}
          >
            <Library className="w-3.5 h-3.5" />
            <span>الأحاديث والكتب ({bookResults.length})</span>
          </button>
        </div>
      </div>

      {/* Results List */}
      <div className="flex-1 scroll-area px-4 md:px-6 py-5">
        <div className="max-w-3xl mx-auto space-y-2.5">
          {query.trim().length < 2 && (
            <div className="py-16 text-center space-y-2">
              <Search className="w-10 h-10 mx-auto" style={{ color: 'var(--gold)' }} />
              <p className="text-sm font-bold" style={{ color: 'var(--text-main)' }}>
                ابدأ بكتابة كلمتين أو أكثر للبحث الفوري
              </p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                يدعم البحث المرن بدون تشكيل ويعرض النتائج مقسّمة بين القرآن والتفسير والأحاديث والكتب
              </p>
            </div>
          )}

          {loading && (
            <p className="text-center text-xs py-8" style={{ color: 'var(--text-muted)' }}>
              جاري البحث في القرآن والمكتبة...
            </p>
          )}

          {!loading && query.trim().length >= 2 && visibleList.length === 0 && (
            <div className="p-6 rounded-2xl card-surface text-center">
              <p className="text-sm font-bold" style={{ color: 'var(--text-main)' }}>
                لا توجد نتائج في هذا التبويب لـ «{query}»
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                جرّب التبويبات الأخرى أو اكتب كلمة مفتاحية أقصر.
              </p>
            </div>
          )}

          {visibleList.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.surahNumber) {
                  onOpenQuran(item.surahNumber, item.ayahNumber);
                } else if (item.bookId) {
                  onOpenBook(item.bookId, item.chapterId);
                }
              }}
              className="w-full text-right p-4 rounded-2xl card-surface hover:-translate-y-0.5 transition-transform cursor-pointer space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
                  {item.title}
                </h3>
                <span
                  className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
                >
                  {item.category === 'quran'
                    ? 'القرآن الكريم'
                    : item.category === 'tafsir'
                    ? 'التفسير'
                    : 'الحديث والكتب'}
                </span>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {item.subtitle}
              </p>
              <p className="font-book text-base leading-relaxed" style={{ color: 'var(--text-main)' }}>
                {item.snippet}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
