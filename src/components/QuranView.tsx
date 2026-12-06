import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  ChevronRight,
  Headphones,
  Highlighter,
  List,
  Minus,
  Play,
  Plus,
  Search,
  Share2,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { RECITERS, SURAHS, TAFSIR_EDITIONS } from '../data/surahs';
import { fetchSurah, fetchSurahTafsir } from '../services/islamicApi';
import { matchesArabic, toArabicDigits } from '../utils/arabic';
import { IslamicDivider, QuranFrameBadge } from './IslamicIcons';
import type {
  AudioTrack,
  BookmarkItem,
  CachedSurah,
  HighlightColor,
  HighlightItem,
  QuranAyah,
  ReadingSettings,
  TafsirEdition,
} from '../types';

interface QuranViewProps {
  initialSurah?: number;
  initialAyah?: number;
  settings: ReadingSettings;
  onUpdateSettings: (patch: Partial<ReadingSettings>) => void;
  activeAudioItemId: string | null;
  onStartAudio: (track: AudioTrack) => void;
  highlights: HighlightItem[];
  onSaveHighlight: (item: HighlightItem) => void;
  onSaveBookmark: (item: BookmarkItem) => void;
  onShareQuote: (q: { text: string; source: string; subSource?: string; isQuran?: boolean }) => void;
}

export const QuranView: React.FC<QuranViewProps> = ({
  initialSurah = 1,
  initialAyah,
  settings,
  onUpdateSettings,
  activeAudioItemId,
  onStartAudio,
  highlights,
  onSaveHighlight,
  onSaveBookmark,
  onShareQuote,
}) => {
  const [selectedSurahNum, setSelectedSurahNum] = useState(initialSurah);
  const [surahData, setSurahData] = useState<CachedSurah | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [surahFilter, setSurahFilter] = useState('');
  const [juzFilter, setJuzFilter] = useState<number | null>(null);
  const [showMobileIndex, setShowMobileIndex] = useState(false);

  // Selected Ayah for Tafsir & Tools Drawer
  const [selectedAyah, setSelectedAyah] = useState<QuranAyah | null>(null);
  const [tafsirEdition, setTafsirEdition] = useState<TafsirEdition>(settings.defaultTafsir);
  const [tafsirText, setTafsirText] = useState('');
  const [tafsirLoading, setTafsirLoading] = useState(false);
  const [noteInput, setNoteInput] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    if (initialSurah) setSelectedSurahNum(initialSurah);
  }, [initialSurah]);

  const surahMeta = SURAHS[selectedSurahNum - 1] || SURAHS[0];

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetchSurah(selectedSurahNum, settings.reciter)
      .then((data) => {
        if (!active) return;
        setSurahData(data);
        setLoading(false);
        // Save automatic last-read bookmark
        onSaveBookmark({
          id: 'last-read-quran',
          type: 'quran',
          bookId: 'quran',
          title: `سورة ${SURAHS[selectedSurahNum - 1]?.name || ''}`,
          subtitle: `آخر موضع قراءة في المصحف الشريف`,
          surahNumber: selectedSurahNum,
          ayahNumber: initialAyah || 1,
          updatedAt: Date.now(),
        });
        if (initialAyah) {
          setTimeout(() => {
            const el = document.getElementById(`readable-quran-${selectedSurahNum}-${initialAyah}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }, 150);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'تعذر تحميل السورة');
        setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSurahNum, settings.reciter]);

  // Fetch Tafsir whenever an Ayah or Tafsir edition changes
  useEffect(() => {
    if (!selectedAyah) return;
    let active = true;
    setTafsirLoading(true);
    setTafsirText('');
    fetchSurahTafsir(tafsirEdition, selectedSurahNum)
      .then((res) => {
        if (!active) return;
        const found = res.entries.find((e) => e.ayah === selectedAyah.numberInSurah);
        setTafsirText(found?.text || 'التفسير مدمج مع الآية السابقة في هذا المصدر.');
        setTafsirLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setTafsirText('تعذر تحميل التفسير حالياً، يرجى التأكد من الاتصال بالإنترنت.');
        setTafsirLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedAyah, tafsirEdition, selectedSurahNum]);

  const filteredSurahs = useMemo(() => {
    return SURAHS.filter((s) => {
      if (juzFilter && s.juz !== juzFilter) return false;
      if (surahFilter.trim()) {
        return (
          matchesArabic(s.name, surahFilter) ||
          matchesArabic(s.cleanName, surahFilter) ||
          String(s.number) === surahFilter.trim()
        );
      }
      return true;
    });
  }, [surahFilter, juzFilter]);

  const highlightMap = useMemo(() => {
    const map = new Map<string, HighlightItem>();
    for (const h of highlights) {
      if (h.targetType === 'ayah') map.set(h.itemId, h);
    }
    return map;
  }, [highlights]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2200);
  };

  const playSurahFrom = (startIndex = 0) => {
    if (!surahData) return;
    const reciterName = RECITERS.find((r) => r.id === settings.reciter)?.name || 'القارئ';
    onStartAudio({
      id: `quran-${selectedSurahNum}`,
      title: `سورة ${surahMeta.name}`,
      subtitle: `تلاوة ${reciterName}`,
      mode: 'human',
      surahNumber: selectedSurahNum,
      currentIndex: startIndex,
      paragraphs: surahData.ayahs.map((a) => ({
        id: `quran-${selectedSurahNum}-${a.numberInSurah}`,
        text: a.text,
        audioUrl: a.audioUrl,
      })),
    });
  };

  const handleHighlightAyah = (color: HighlightColor) => {
    if (!selectedAyah) return;
    const itemId = `quran-${selectedSurahNum}-${selectedAyah.numberInSurah}`;
    onSaveHighlight({
      id: itemId,
      targetType: 'ayah',
      bookId: 'quran',
      bookTitle: 'القرآن الكريم',
      chapterId: String(selectedSurahNum),
      chapterTitle: `سورة ${surahMeta.name} — آية ${selectedAyah.numberInSurah}`,
      itemId,
      text: selectedAyah.text,
      color,
      note: noteInput.trim() || undefined,
      createdAt: Date.now(),
    });
    showToast('تم حفظ التظليل والملاحظة بنجاح');
  };

  const handleBookmarkAyah = () => {
    if (!selectedAyah) return;
    onSaveBookmark({
      id: `bm-quran-${selectedSurahNum}-${selectedAyah.numberInSurah}`,
      type: 'quran',
      bookId: 'quran',
      title: `سورة ${surahMeta.name} — آية ${selectedAyah.numberInSurah}`,
      subtitle: selectedAyah.text.slice(0, 80) + '...',
      surahNumber: selectedSurahNum,
      ayahNumber: selectedAyah.numberInSurah,
      updatedAt: Date.now(),
    });
    showToast('تمت إضافة الآية للعلامات المرجعية');
  };

  const quranFontClass =
    settings.quranFont === 'amiri-quran' ? 'font-quran-amiri' : 'font-quran-scheherazade';

  return (
    <div className="w-full h-full flex overflow-hidden relative">
      {/* Desktop / Tablet Surah Index Sidebar */}
      <aside
        className={`w-72 lg:w-80 shrink-0 h-full border-l flex flex-col nav-surface ${
          showMobileIndex
            ? 'fixed inset-y-0 right-0 z-40 w-[85vw] max-w-xs flex'
            : 'hidden lg:flex'
        }`}
      >
        <div className="p-3 border-b flex flex-col gap-2" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <BookOpen className="w-4 h-4" />
              فهرس السور (114 سورة)
            </h2>
            {showMobileIndex && (
              <button
                type="button"
                onClick={() => setShowMobileIndex(false)}
                className="p-1.5 rounded-lg elevated-surface lg:hidden cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute right-3 top-2.5" style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={surahFilter}
              onChange={(e) => setSurahFilter(e.target.value)}
              placeholder="ابحث باسم السورة أو رقمها..."
              className="w-full pr-9 pl-3 py-2 rounded-xl text-xs elevated-surface outline-none"
              style={{ color: 'var(--text-main)' }}
            />
          </div>

          {/* Quick Juz Filter */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setJuzFilter(null)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 cursor-pointer"
              style={{
                backgroundColor: juzFilter === null ? 'var(--accent)' : 'var(--bg-elevated)',
                color: juzFilter === null ? '#FAF6EE' : 'var(--text-muted)',
              }}
            >
              الكل
            </button>
            {Array.from({ length: 30 }, (_, i) => i + 1).map((j) => (
              <button
                key={j}
                type="button"
                onClick={() => setJuzFilter(j === juzFilter ? null : j)}
                className="px-2 py-1 rounded-lg text-[11px] font-semibold shrink-0 cursor-pointer"
                style={{
                  backgroundColor: juzFilter === j ? 'var(--accent)' : 'var(--bg-elevated)',
                  color: juzFilter === j ? '#FAF6EE' : 'var(--text-muted)',
                }}
              >
                ج {j}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 scroll-area p-2 space-y-1">
          {filteredSurahs.map((s) => {
            const active = s.number === selectedSurahNum;
            return (
              <button
                key={s.number}
                type="button"
                onClick={() => {
                  setSelectedSurahNum(s.number);
                  setSelectedAyah(null);
                  setShowMobileIndex(false);
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-right cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  border: active ? '1px solid var(--accent)' : '1px solid transparent',
                }}
              >
                <QuranFrameBadge number={s.number} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold truncate" style={{ color: 'var(--text-main)' }}>
                    سورة {s.name}
                  </p>
                  <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {s.revelationType} • {s.ayahsCount} آية • الجزء {s.juz}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Mushaf Reading Area */}
      <div className="flex-1 h-full flex flex-col min-w-0 overflow-hidden">
        {/* Top Mushaf Controls Bar */}
        <div
          className="px-3 md:px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 card-surface"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowMobileIndex(true)}
              className="lg:hidden px-2.5 py-1.5 rounded-xl elevated-surface flex items-center gap-1.5 text-xs font-bold cursor-pointer"
            >
              <List className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              السور
            </button>
            <div className="min-w-0">
              <h1 className="font-book font-bold text-base md:text-lg truncate" style={{ color: 'var(--accent)' }}>
                سورة {surahMeta.name}
              </h1>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {surahMeta.revelationType} • {surahMeta.ayahsCount} آية • الجزء {surahMeta.juz}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Reciter Selector */}
            <select
              aria-label="اختيار القارئ"
              value={settings.reciter}
              onChange={(e) => onUpdateSettings({ reciter: e.target.value })}
              className="text-xs font-semibold px-2.5 py-1.5 rounded-xl elevated-surface outline-none cursor-pointer"
              style={{ color: 'var(--text-main)' }}
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>

            {/* Play Surah Button */}
            <button
              type="button"
              onClick={() => playSurahFrom(0)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
            >
              <Play className="w-3.5 h-3.5" />
              تلاوة السورة
            </button>

            {/* Font size */}
            <div className="flex items-center rounded-xl elevated-surface overflow-hidden">
              <button
                type="button"
                onClick={() => onUpdateSettings({ fontSize: Math.max(18, settings.fontSize - 2) })}
                aria-label="تصغير الخط"
                className="p-1.5 cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-1.5 text-[11px] font-bold">{settings.fontSize}</span>
              <button
                type="button"
                onClick={() => onUpdateSettings({ fontSize: Math.min(36, settings.fontSize + 2) })}
                aria-label="تكبير الخط"
                className="p-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quran Font Switch */}
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  quranFont: settings.quranFont === 'amiri-quran' ? 'scheherazade' : 'amiri-quran',
                })
              }
              className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl text-[11px] font-bold elevated-surface cursor-pointer"
            >
              {settings.quranFont === 'amiri-quran' ? 'خط أميري قرآن' : 'خط شهرزاد'}
            </button>
          </div>
        </div>

        {/* Mushaf Content */}
        <div className="flex-1 scroll-area px-3 sm:px-6 md:px-10 py-5">
          <div className="w-full max-w-4xl mx-auto">
            {/* Ornamental Surah Header Banner */}
            <div
              className="rounded-2xl p-4 md:p-5 mb-5 text-center border-2"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--gold)',
              }}
            >
              <p className="text-xs font-semibold mb-1" style={{ color: 'var(--gold)' }}>
                ✦ سورة رقم {toArabicDigits(surahMeta.number)} • الجزء {toArabicDigits(surahMeta.juz)} ✦
              </p>
              <h2 className="font-quran-amiri text-2xl md:text-3xl font-bold" style={{ color: 'var(--accent)' }}>
                سُورَةُ {surahMeta.name}
              </h2>
              <IslamicDivider className="w-48 mx-auto my-2" />
              {selectedSurahNum !== 1 && selectedSurahNum !== 9 && (
                <p
                  className={`${quranFontClass} text-xl md:text-2xl mt-2`}
                  style={{ color: 'var(--text-main)' }}
                >
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </p>
              )}
              <p className="text-[11px] mt-2" style={{ color: 'var(--text-muted)' }}>
                اضغط على أي آية لعرض تفسيرها الفوري من (ابن كثير، الطبري، الشعراوي، السعدي، الميسر) أو تلاوتها
              </p>
            </div>

            {loading && (
              <div className="py-16 text-center text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                جاري تحميل السورة بالرسم العثماني وحفظها أوفلاين...
              </div>
            )}

            {error && (
              <div className="p-4 rounded-2xl card-surface text-center text-sm text-rose-600">{error}</div>
            )}

            {!loading && !error && surahData && (
              <div className="rounded-2xl p-4 sm:p-6 md:p-8 card-surface space-y-3">
                {surahData.ayahs.map((ayah, idx) => {
                  const itemId = `quran-${selectedSurahNum}-${ayah.numberInSurah}`;
                  const isSpeaking = activeAudioItemId === itemId;
                  const hl = highlightMap.get(itemId);
                  const isSelected = selectedAyah?.numberInSurah === ayah.numberInSurah;

                  return (
                    <div
                      key={ayah.number}
                      id={`readable-${itemId}`}
                      onClick={() => {
                        setSelectedAyah(ayah);
                        setNoteInput(hl?.note || '');
                      }}
                      className={`p-3 sm:p-4 rounded-xl cursor-pointer transition-colors border ${
                        isSpeaking ? 'active-speaking' : hl ? `hl-${hl.color}` : ''
                      }`}
                      style={{
                        borderColor: isSelected ? 'var(--gold)' : 'transparent',
                        backgroundColor: isSelected && !isSpeaking ? 'var(--gold-soft)' : undefined,
                      }}
                    >
                      <p
                        className={`${quranFontClass} text-right`}
                        style={{
                          fontSize: `${settings.fontSize + 4}px`,
                          lineHeight: settings.lineHeight + 0.35,
                          color: 'var(--text-main)',
                        }}
                      >
                        {ayah.text}
                        <span className="ayah-end-badge">{toArabicDigits(ayah.numberInSurah)}</span>
                      </p>

                      {hl?.note && (
                        <p
                          className="mt-2 text-xs px-3 py-1.5 rounded-lg inline-block"
                          style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--accent)' }}
                        >
                          ملاحظتي: {hl.note}
                        </p>
                      )}

                      <div className="mt-2 flex items-center justify-between text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        <span>صفحة {toArabicDigits(ayah.page)} • الجزء {toArabicDigits(ayah.juz)}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              playSurahFrom(idx);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg elevated-surface cursor-pointer"
                            style={{ color: 'var(--accent)' }}
                          >
                            <Headphones className="w-3 h-3" />
                            استماع
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAyah(ayah);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg elevated-surface cursor-pointer"
                            style={{ color: 'var(--gold)' }}
                          >
                            <Sparkles className="w-3 h-3" />
                            التفسير
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Prev / Next Surah Navigation */}
                <div className="pt-4 flex items-center justify-between gap-3 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button
                    type="button"
                    disabled={selectedSurahNum <= 1}
                    onClick={() => setSelectedSurahNum((n) => Math.max(1, n - 1))}
                    className="px-4 py-2 rounded-xl text-xs font-bold elevated-surface disabled:opacity-40 cursor-pointer"
                  >
                    السورة السابقة
                  </button>
                  <button
                    type="button"
                    disabled={selectedSurahNum >= 114}
                    onClick={() => setSelectedSurahNum((n) => Math.min(114, n + 1))}
                    className="px-4 py-2 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-40"
                    style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
                  >
                    السورة التالية
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Ayah Tafsir & Reader Tools Modal/Drawer */}
      {selectedAyah && (
        <div className="fixed inset-0 z-40 bg-black/50 flex items-end md:items-center justify-center p-0 md:p-4">
          <div className="w-full md:max-w-2xl max-h-[88dvh] rounded-t-3xl md:rounded-2xl card-surface flex flex-col overflow-hidden">
            {/* Header */}
            <div
              className="px-4 py-3 border-b flex items-center justify-between gap-2"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="px-2.5 py-1 rounded-lg text-xs font-bold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  سورة {surahMeta.name} — آية {toArabicDigits(selectedAyah.numberInSurah)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAyah(null)}
                className="p-1.5 rounded-lg elevated-surface cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 scroll-area space-y-4">
              {/* Ayah Text */}
              <div className="p-3.5 rounded-xl elevated-surface">
                <p className={`${quranFontClass} text-xl leading-loose text-center`} style={{ color: 'var(--text-main)' }}>
                  ﴿ {selectedAyah.text} ﴾
                </p>
              </div>

              {/* Action Row */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    playSurahFrom(
                      Math.max(0, (surahData?.ayahs.findIndex((a) => a.number === selectedAyah.number) ?? 0))
                    )
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
                >
                  <Headphones className="w-3.5 h-3.5" />
                  تلاوة الآية
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onStartAudio({
                      id: `tafsir-tts-${selectedSurahNum}-${selectedAyah.numberInSurah}`,
                      title: `تفسير ${TAFSIR_EDITIONS.find((e) => e.id === tafsirEdition)?.shortName}`,
                      subtitle: `سورة ${surahMeta.name} — آية ${selectedAyah.numberInSurah}`,
                      mode: 'tts',
                      currentIndex: 0,
                      paragraphs: [{ id: 'tafsir-single', text: tafsirText || selectedAyah.text }],
                    })
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 elevated-surface cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  استماع للتفسير
                </button>
                <button
                  type="button"
                  onClick={handleBookmarkAyah}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 elevated-surface cursor-pointer"
                >
                  <Bookmark className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                  علامة مرجعية
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onShareQuote({
                      text: selectedAyah.text,
                      source: `سورة ${surahMeta.name} — الآية ${toArabicDigits(selectedAyah.numberInSurah)}`,
                      subSource: 'القرآن الكريم',
                      isQuran: true,
                    })
                  }
                  className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 elevated-surface cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  بطاقة اقتباس
                </button>
              </div>

              {/* 5 Tafsir Selector Pills */}
              <div>
                <p className="text-xs font-bold mb-2" style={{ color: 'var(--text-muted)' }}>
                  اختر كتاب التفسير:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TAFSIR_EDITIONS.map((ed) => (
                    <button
                      key={ed.id}
                      type="button"
                      onClick={() => setTafsirEdition(ed.id)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border"
                      style={{
                        backgroundColor: tafsirEdition === ed.id ? 'var(--accent)' : 'var(--bg-elevated)',
                        color: tafsirEdition === ed.id ? '#FAF6EE' : 'var(--text-main)',
                        borderColor: tafsirEdition === ed.id ? 'var(--gold)' : 'var(--border)',
                      }}
                    >
                      {ed.shortName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tafsir Body */}
              <div className="p-4 rounded-2xl border" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-app)' }}>
                <p className="text-xs font-bold mb-2" style={{ color: 'var(--gold)' }}>
                  {TAFSIR_EDITIONS.find((e) => e.id === tafsirEdition)?.name}
                </p>
                {tafsirLoading ? (
                  <p className="text-xs py-6 text-center" style={{ color: 'var(--text-muted)' }}>
                    جاري جلب التفسير وحفظه أوفلاين...
                  </p>
                ) : (
                  <p
                    className="font-book leading-loose whitespace-pre-line"
                    style={{ fontSize: `${settings.fontSize}px`, color: 'var(--text-main)' }}
                  >
                    {tafsirText}
                  </p>
                )}
              </div>

              {/* Highlighter + Note */}
              <div className="p-3.5 rounded-2xl elevated-surface space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Highlighter className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                    تظليل وإضافة ملاحظة شخصية
                  </span>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        { id: 'gold', bg: '#D4AF37' },
                        { id: 'emerald', bg: '#10B981' },
                        { id: 'rose', bg: '#F43F5E' },
                        { id: 'sky', bg: '#0EA5E9' },
                      ] as const
                    ).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleHighlightAyah(c.id)}
                        className="w-6 h-6 rounded-full border-2 border-white cursor-pointer"
                        style={{ backgroundColor: c.bg }}
                        title="حفظ التظليل"
                      />
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="اكتب خاطرة أو فائدة علمية ثم اختر لون التظليل..."
                  className="w-full px-3 py-2 rounded-xl text-xs card-surface outline-none"
                  style={{ color: 'var(--text-main)' }}
                />
              </div>

              {toastMsg && (
                <p className="text-xs font-bold text-center" style={{ color: 'var(--accent)' }}>
                  ✓ {toastMsg}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile index backdrop */}
      {showMobileIndex && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setShowMobileIndex(false)}
        />
      )}
    </div>
  );
};
