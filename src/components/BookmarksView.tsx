import React, { useEffect, useState } from 'react';
import { Bookmark, Database, Highlighter, Share2, Trash2 } from 'lucide-react';
import { db } from '../db/indexedDb';
import type { BookmarkItem, HighlightItem } from '../types';

interface BookmarksViewProps {
  bookmarks: BookmarkItem[];
  highlights: HighlightItem[];
  onDeleteBookmark: (id: string) => void;
  onDeleteHighlight: (id: string) => void;
  onOpenQuran: (surah: number, ayah?: number) => void;
  onOpenBook: (bookId: string, chapterId?: string) => void;
  onShareQuote: (q: { text: string; source: string; subSource?: string; isQuran?: boolean }) => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({
  bookmarks,
  highlights,
  onDeleteBookmark,
  onDeleteHighlight,
  onOpenQuran,
  onOpenBook,
  onShareQuote,
}) => {
  const [stats, setStats] = useState({ surahsCount: 0, tafsirsCount: 0, chaptersCount: 0, personalCount: 0 });

  useEffect(() => {
    db.getStats().then(setStats);
  }, []);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="px-4 md:px-6 py-4 border-b card-surface" style={{ borderColor: 'var(--border)' }}>
        <h1 className="text-lg md:text-xl font-extrabold" style={{ color: 'var(--accent)' }}>
          العلامات المرجعية، التظليلات، وحالة الأوفلاين
        </h1>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          جميع علاماتك وملاحظاتك والكتب المحمّلة محفوظة محلياً على جهازك (IndexedDB) للعمل بدون إنترنت
        </p>
      </div>

      <div className="flex-1 scroll-area px-4 md:px-6 py-5">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Offline Storage Card */}
          <div className="rounded-2xl p-4 card-surface flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold" style={{ color: 'var(--text-main)' }}>
                  ذاكرة التخزين الذكي أوفلاين (IndexedDB)
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {stats.surahsCount} سور محمّلة • {stats.tafsirsCount} تفاسير • {stats.chaptersCount} أبواب كتب •{' '}
                  {stats.personalCount} كتب خاصة
                </p>
              </div>
            </div>
            <span
              className="text-xs font-bold px-3 py-1 rounded-full"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              جاهز أوفلاين 100%
            </span>
          </div>

          {/* Bookmarks */}
          <section className="space-y-2.5">
            <h2 className="text-sm font-extrabold flex items-center gap-1.5" style={{ color: 'var(--text-main)' }}>
              <Bookmark className="w-4 h-4" style={{ color: 'var(--gold)' }} />
              العلامات المرجعية وآخر موضع قراءة ({bookmarks.length})
            </h2>

            {bookmarks.length === 0 ? (
              <p className="text-xs p-4 rounded-2xl card-surface" style={{ color: 'var(--text-muted)' }}>
                لا توجد علامات مرجعية بعد. يتم حفظ آخر موضع قراءة تلقائياً أثناء التصفح.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {bookmarks.map((bm) => (
                  <div key={bm.id} className="p-3.5 rounded-2xl card-surface flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (bm.type === 'quran' && bm.surahNumber) {
                          onOpenQuran(bm.surahNumber, bm.ayahNumber);
                        } else {
                          onOpenBook(bm.bookId, bm.chapterId);
                        }
                      }}
                      className="text-right min-w-0 flex-1 cursor-pointer"
                    >
                      <p className="text-sm font-bold truncate" style={{ color: 'var(--accent)' }}>
                        {bm.title}
                      </p>
                      <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                        {bm.subtitle}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBookmark(bm.id)}
                      className="p-1.5 rounded-lg elevated-surface text-rose-500 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Highlights & Notes */}
          <section className="space-y-2.5">
            <h2 className="text-sm font-extrabold flex items-center gap-1.5" style={{ color: 'var(--text-main)' }}>
              <Highlighter className="w-4 h-4" style={{ color: 'var(--gold)' }} />
              التظليلات والملاحظات الشخصية ({highlights.length})
            </h2>

            {highlights.length === 0 ? (
              <p className="text-xs p-4 rounded-2xl card-surface" style={{ color: 'var(--text-muted)' }}>
                يمكنك تظليل أي آية أو فقرة من الكتب وإضافة ملاحظاتك الشخصية لتظهر هنا.
              </p>
            ) : (
              <div className="space-y-2.5">
                {highlights.map((hl) => (
                  <div key={hl.id} className={`p-4 rounded-2xl card-surface hl-${hl.color} space-y-2`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                        {hl.bookTitle} — {hl.chapterTitle}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onShareQuote({
                              text: hl.text,
                              source: hl.bookTitle,
                              subSource: hl.chapterTitle,
                              isQuran: hl.targetType === 'ayah',
                            })
                          }
                          className="p-1.5 rounded-lg card-surface cursor-pointer"
                          title="مشاركة كبطاقة"
                        >
                          <Share2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteHighlight(hl.id)}
                          className="p-1.5 rounded-lg card-surface text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="font-book text-base leading-relaxed" style={{ color: 'var(--text-main)' }}>
                      {hl.text}
                    </p>
                    {hl.note && (
                      <p className="text-xs px-3 py-1.5 rounded-xl card-surface" style={{ color: 'var(--accent)' }}>
                        ملاحظتي: {hl.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
