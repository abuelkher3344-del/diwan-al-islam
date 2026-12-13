import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpenCheck,
  ChevronDown,
  ChevronLeft,
  Headphones,
  Highlighter,
  ListTree,
  Minus,
  Play,
  Plus,
  Share2,
  Volume2,
  X,
} from 'lucide-react';
import { flattenTocLeaves, getBookById, LIBRARY_BOOKS, SHELVES } from '../data/libraryCatalog';
import { fetchBookChapter } from '../services/islamicApi';
import { BookCover } from './BookCover';
import { IslamicDivider } from './IslamicIcons';
import type {
  AudioTrack,
  BookMeta,
  BookmarkItem,
  ChapterContent,
  HighlightColor,
  HighlightItem,
  ReadingSettings,
  ShelfId,
  TocNode,
} from '../types';

interface LibraryViewProps {
  initialBookId?: string | null;
  initialChapterId?: string | null;
  settings: ReadingSettings;
  onUpdateSettings: (patch: Partial<ReadingSettings>) => void;
  activeAudioItemId: string | null;
  onStartAudio: (track: AudioTrack) => void;
  highlights: HighlightItem[];
  onSaveHighlight: (item: HighlightItem) => void;
  onSaveBookmark: (item: BookmarkItem) => void;
  onShareQuote: (q: { text: string; source: string; subSource?: string; isQuran?: boolean }) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  initialBookId,
  initialChapterId,
  settings,
  onUpdateSettings,
  activeAudioItemId,
  onStartAudio,
  highlights,
  onSaveHighlight,
  onSaveBookmark,
  onShareQuote,
}) => {
  const [selectedShelf, setSelectedShelf] = useState<ShelfId | 'all'>('all');
  const [activeBook, setActiveBook] = useState<BookMeta | null>(
    initialBookId ? getBookById(initialBookId) || null : null
  );
  const [activeNode, setActiveNode] = useState<TocNode | null>(null);
  const [chapter, setChapter] = useState<ChapterContent | null>(null);
  const [fullChapters, setFullChapters] = useState<ChapterContent[]>([]);
  const [continuousMode, setContinuousMode] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const [showMobileToc, setShowMobileToc] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (initialBookId) {
      const found = getBookById(initialBookId);
      if (found) {
        setActiveBook(found);
        setContinuousMode(found.sourceType === 'curated');
        const leaves = flattenTocLeaves(found.toc);
        const target = initialChapterId
          ? leaves.find((l) => l.id === initialChapterId) || leaves[0]
          : leaves[0];
        setActiveNode(target || null);
      }
    }
  }, [initialBookId, initialChapterId]);

  const openBook = (book: BookMeta) => {
    setActiveBook(book);
    setContinuousMode(book.sourceType === 'curated');
    const firstGroup = book.toc[0];
    if (firstGroup) {
      setExpandedGroups({ [firstGroup.id]: true });
    }
    const leaves = flattenTocLeaves(book.toc);
    setActiveNode(leaves[0] || null);
  };

  useEffect(() => {
    if (!activeBook || !activeNode) return;
    let active = true;
    setLoading(true);
    setError('');

    const loadData = async () => {
      try {
        if (continuousMode && activeBook.sourceType === 'curated') {
          const leaves = flattenTocLeaves(activeBook.toc);
          const loaded = await Promise.all(
            leaves.map((leaf) =>
              fetchBookChapter(activeBook.id, leaf.id, leaf.title, {
                surahNumber: leaf.surahNumber,
                sectionNumber: leaf.sectionNumber,
              })
            )
          );
          if (!active) return;
          setFullChapters(loaded);
          const matched =
            loaded.find((c) => c.chapterId === activeNode.id) || loaded[0] || null;
          setChapter(matched);
        } else {
          const data = await fetchBookChapter(activeBook.id, activeNode.id, activeNode.title, {
            surahNumber: activeNode.surahNumber,
            sectionNumber: activeNode.sectionNumber,
          });
          if (!active) return;
          setChapter(data);
          setFullChapters([data]);
        }
        setLoading(false);
        onSaveBookmark({
          id: `last-read-${activeBook.id}`,
          type: 'book',
          bookId: activeBook.id,
          title: activeBook.title,
          subtitle: activeNode.title,
          chapterId: activeNode.id,
          updatedAt: Date.now(),
        });
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'تعذر تحميل محتوى الباب');
        setLoading(false);
      }
    };

    void loadData();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBook, activeNode?.id, continuousMode]);

  const highlightMap = useMemo(() => {
    const m = new Map<string, HighlightItem>();
    for (const h of highlights) {
      if (h.targetType === 'paragraph') m.set(h.itemId, h);
    }
    return m;
  }, [highlights]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const renderedChapters = useMemo(() => {
    if (continuousMode && fullChapters.length > 0) return fullChapters;
    return chapter ? [chapter] : [];
  }, [continuousMode, fullChapters, chapter]);

  const playFromParagraphId = (targetParagraphId?: string) => {
    if (!activeBook || renderedChapters.length === 0) return;
    const allItems = renderedChapters.flatMap((ch) =>
      ch.paragraphs.map((p, idx) => ({
        id: p.id,
        text: `${idx === 0 ? `${ch.title}. ` : ''}${p.heading ? `${p.heading}. ` : ''}${p.text}`,
        audioUrl: p.audioUrl,
      }))
    );
    const hasHuman = allItems.some((p) => Boolean(p.audioUrl));
    const startIdx = targetParagraphId
      ? Math.max(
          0,
          allItems.findIndex((p) => p.id === targetParagraphId)
        )
      : 0;

    onStartAudio({
      id: `book-${activeBook.id}-${continuousMode ? 'full' : chapter?.chapterId || 'ch'}`,
      title: activeBook.title,
      subtitle: continuousMode ? 'الكتاب كاملاً من البداية إلى النهاية' : chapter?.title || '',
      mode: hasHuman ? 'human' : 'tts',
      bookId: activeBook.id,
      currentIndex: startIdx,
      paragraphs: allItems,
    });
  };

  const handleSelectTocLeaf = (leaf: TocNode) => {
    setActiveNode(leaf);
    setShowMobileToc(false);
    if (continuousMode && activeBook?.sourceType === 'curated') {
      window.setTimeout(() => {
        document.getElementById(`chapter-sec-${leaf.id}`)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const handleHighlightParagraph = (pId: string, text: string, color: HighlightColor) => {
    if (!activeBook || !chapter) return;
    onSaveHighlight({
      id: pId,
      targetType: 'paragraph',
      bookId: activeBook.id,
      bookTitle: activeBook.title,
      chapterId: chapter.chapterId,
      chapterTitle: chapter.title,
      itemId: pId,
      text,
      color,
      createdAt: Date.now(),
    });
    showToast('تم تظليل الفقرة وحفظها في ملاحظاتك');
  };

  // === SHELVES CATALOG VIEW ===
  if (!activeBook) {
    const visibleShelves =
      selectedShelf === 'all' ? SHELVES : SHELVES.filter((s) => s.id === selectedShelf);

    return (
      <div className="w-full h-full flex flex-col overflow-hidden">
        <div className="px-4 md:px-6 py-3.5 border-b card-surface" style={{ borderColor: 'var(--border)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h1 className="text-lg md:text-xl font-extrabold" style={{ color: 'var(--accent)' }}>
                المكتبة الإسلامية الكبرى
              </h1>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                أمهات كتب التفسير، الصحاح، الفقه، السيرة النبوية، والتجويد — مقروءة ومسموعة أوفلاين
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedShelf('all')}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
              style={{
                backgroundColor: selectedShelf === 'all' ? 'var(--accent)' : 'var(--bg-elevated)',
                color: selectedShelf === 'all' ? '#FAF6EE' : 'var(--text-main)',
              }}
            >
              جميع الأرفف ({LIBRARY_BOOKS.length})
            </button>
            {SHELVES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedShelf(s.id)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                style={{
                  backgroundColor: selectedShelf === s.id ? 'var(--accent)' : 'var(--bg-elevated)',
                  color: selectedShelf === s.id ? '#FAF6EE' : 'var(--text-main)',
                }}
              >
                {s.title}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 scroll-area px-4 md:px-6 py-5 space-y-8">
          {visibleShelves.map((shelf) => {
            const books = LIBRARY_BOOKS.filter((b) => b.shelf === shelf.id);
            return (
              <section key={shelf.id} className="space-y-3">
                <div className="flex items-end justify-between border-b pb-2" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <h2 className="text-base md:text-lg font-extrabold" style={{ color: 'var(--text-main)' }}>
                      {shelf.title}
                    </h2>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {shelf.subtitle}
                    </p>
                  </div>
                  <span
                    className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
                  >
                    {books.length} كتب
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5">
                  {books.map((book) => (
                    <BookCover key={book.id} book={book} onClick={() => openBook(book)} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  // === BOOK READER WITH TREE TOC ===
  return (
    <div className="w-full h-full flex overflow-hidden relative">
      <aside
        className={`w-72 lg:w-80 shrink-0 h-full border-l flex flex-col nav-surface ${
          showMobileToc
            ? 'fixed inset-y-0 right-0 z-40 w-[86vw] max-w-xs flex'
            : 'hidden lg:flex'
        }`}
      >
        <div className="p-3 border-b flex items-center justify-between gap-2" style={{ borderColor: 'var(--border)' }}>
          <div className="min-w-0">
            <p className="text-xs font-bold flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <ListTree className="w-4 h-4 shrink-0" />
              فهرس الكتاب الشجري
            </p>
            <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
              {activeBook.title}
            </p>
          </div>
          {showMobileToc && (
            <button
              type="button"
              onClick={() => setShowMobileToc(false)}
              className="p-1.5 rounded-lg elevated-surface lg:hidden cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex-1 scroll-area p-2 space-y-1.5">
          {activeBook.toc.map((group) => {
            const isOpen = expandedGroups[group.id] ?? true;
            return (
              <div key={group.id} className="rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={() =>
                    setExpandedGroups((prev) => ({ ...prev, [group.id]: !isOpen }))
                  }
                  className="w-full flex items-center justify-between px-3 py-2.5 text-right text-xs font-bold elevated-surface cursor-pointer"
                >
                  <span className="line-clamp-1">{group.title}</span>
                  {isOpen ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronLeft className="w-4 h-4 shrink-0" />}
                </button>
                {isOpen && group.children && (
                  <div className="p-1 space-y-0.5 card-surface">
                    {group.children.map((leaf) => {
                      const active = activeNode?.id === leaf.id;
                      return (
                        <button
                          key={leaf.id}
                          type="button"
                          onClick={() => handleSelectTocLeaf(leaf)}
                          className="w-full text-right px-3 py-2 rounded-lg text-xs cursor-pointer transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                            color: active ? 'var(--accent)' : 'var(--text-main)',
                            fontWeight: active ? 700 : 500,
                          }}
                        >
                          <p className="line-clamp-2">{leaf.title}</p>
                          {leaf.subtitle && (
                            <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                              {leaf.subtitle}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Book Reading Column */}
      <div className="flex-1 h-full flex flex-col min-w-0 overflow-hidden">
        <div
          className="px-3 md:px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 card-surface"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setActiveBook(null);
                setChapter(null);
                setFullChapters([]);
              }}
              className="p-2 rounded-xl elevated-surface cursor-pointer"
              title="العودة للمكتبة"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowMobileToc(true)}
              className="lg:hidden px-2.5 py-1.5 rounded-xl elevated-surface flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            >
              <ListTree className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              الفهرس
            </button>
            <div className="min-w-0">
              <h1 className="font-bold text-sm md:text-base truncate" style={{ color: 'var(--accent)' }}>
                {activeBook.title}
              </h1>
              <p className="text-[11px] truncate" style={{ color: 'var(--text-muted)' }}>
                {continuousMode && activeBook.sourceType === 'curated'
                  ? `قراءة متتابعة كاملة (${renderedChapters.length} فصول)`
                  : activeNode?.title || activeBook.author}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {activeBook.sourceType === 'curated' && (
              <button
                type="button"
                onClick={() => setContinuousMode((v) => !v)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer border"
                style={{
                  backgroundColor: continuousMode ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                  color: continuousMode ? 'var(--accent)' : 'var(--text-main)',
                  borderColor: continuousMode ? 'var(--accent)' : 'var(--border)',
                }}
              >
                <BookOpenCheck className="w-3.5 h-3.5" />
                <span>{continuousMode ? 'الكتاب كاملاً متصل' : 'باب واحد'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => playFromParagraphId(renderedChapters[0]?.paragraphs[0]?.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {continuousMode && activeBook.sourceType === 'curated' ? 'استماع للكتاب كاملاً' : 'استماع للباب'}
            </button>

            <div className="flex items-center rounded-xl elevated-surface overflow-hidden">
              <button
                type="button"
                onClick={() => onUpdateSettings({ fontSize: Math.max(18, settings.fontSize - 2) })}
                className="p-1.5 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 text-[11px] font-bold">{settings.fontSize}</span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ fontSize: Math.min(34, settings.fontSize + 2) })}
                className="p-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {toast && (
          <div className="px-4 py-1.5 text-center text-xs font-bold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>
            ✓ {toast}
          </div>
        )}

        <div className="flex-1 scroll-area px-3 sm:px-6 md:px-10 py-5">
          <div className="w-full max-w-4xl mx-auto space-y-8">
            {loading && (
              <div className="py-16 text-center text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                جاري تحميل المحتوى وحفظه للقراءة أوفلاين...
              </div>
            )}

            {error && (
              <div className="p-5 rounded-2xl card-surface text-center space-y-2">
                <p className="text-sm font-bold text-rose-600">{error}</p>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  تأكد من الاتصال بالإنترنت عند التحميل الأول، وبعدها يُحفظ تلقائياً أوفلاين.
                </p>
              </div>
            )}

            {!loading &&
              !error &&
              renderedChapters.map((ch, chIdx) => (
                <article key={ch.chapterId} id={`chapter-sec-${ch.chapterId}`} className="space-y-4">
                  <header className="rounded-2xl p-5 card-surface text-center border-2" style={{ borderColor: 'var(--gold)' }}>
                    <p className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                      {activeBook.author} {renderedChapters.length > 1 ? `• الفصل ${chIdx + 1} من ${renderedChapters.length}` : ''}
                    </p>
                    <h2 className="font-book font-bold text-xl md:text-2xl mt-1" style={{ color: 'var(--accent)' }}>
                      {ch.title}
                    </h2>
                    {ch.subtitle && (
                      <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                        {ch.subtitle}
                      </p>
                    )}
                    <IslamicDivider className="w-44 mx-auto mt-3" />
                  </header>

                  {ch.paragraphs.map((p) => {
                    const isSpeaking = activeAudioItemId === p.id;
                    const hl = highlightMap.get(p.id);
                    return (
                      <div
                        key={p.id}
                        id={`readable-${p.id}`}
                        className={`rounded-2xl p-4 sm:p-6 card-surface space-y-3 transition-colors ${
                          isSpeaking ? 'active-speaking' : hl ? `hl-${hl.color}` : ''
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {p.heading && (
                            <h3 className="font-book font-bold text-base md:text-lg" style={{ color: 'var(--accent)' }}>
                              {p.heading}
                            </h3>
                          )}
                          <div className="flex items-center gap-1.5">
                            {p.hadithNumber && (
                              <span
                                className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: 'var(--gold-soft)', color: 'var(--gold)' }}
                              >
                                {p.hadithNumber}
                              </span>
                            )}
                            {p.grade && (
                              <span
                                className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                              >
                                {p.grade}
                              </span>
                            )}
                          </div>
                        </div>

                        <p
                          className="font-book whitespace-pre-line text-right"
                          style={{
                            fontSize: `${settings.fontSize}px`,
                            lineHeight: settings.lineHeight,
                            color: 'var(--text-main)',
                          }}
                        >
                          {p.text}
                        </p>

                        <div
                          className="pt-2.5 border-t flex flex-wrap items-center justify-between gap-2 text-xs"
                          style={{ borderColor: 'var(--border)' }}
                        >
                          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {p.source || activeBook.title}
                          </span>

                          <div className="flex items-center gap-1.5">
                            {p.audioUrl && (
                              <button
                                type="button"
                                onClick={() => playFromParagraphId(p.id)}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
                              >
                                <Headphones className="w-3 h-3" />
                                مثال صوتي
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => playFromParagraphId(p.id)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold elevated-surface flex items-center gap-1 cursor-pointer"
                            >
                              <Play className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                              اقرأ لي
                            </button>
                            <button
                              type="button"
                              onClick={() => handleHighlightParagraph(p.id, p.text, 'gold')}
                              className="p-1.5 rounded-lg elevated-surface cursor-pointer"
                              title="تظليل"
                            >
                              <Highlighter className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onSaveBookmark({
                                  id: `bm-${p.id}`,
                                  type: 'book',
                                  bookId: activeBook.id,
                                  title: `${activeBook.title} — ${ch.title}`,
                                  subtitle: p.text.slice(0, 75) + '...',
                                  chapterId: ch.chapterId,
                                  updatedAt: Date.now(),
                                });
                                showToast('تم حفظ العلامة المرجعية');
                              }}
                              className="p-1.5 rounded-lg elevated-surface cursor-pointer"
                              title="علامة مرجعية"
                            >
                              <Bookmark className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onShareQuote({
                                  text: p.text,
                                  source: activeBook.title,
                                  subSource: p.heading || ch.title,
                                })
                              }
                              className="p-1.5 rounded-lg elevated-surface cursor-pointer"
                              title="مشاركة كبطاقة اقتباس"
                            >
                              <Share2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </article>
              ))}
          </div>
        </div>
      </div>

      {showMobileToc && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setShowMobileToc(false)} />
      )}
    </div>
  );
};
