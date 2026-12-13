import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  FolderOpen,
  Home,
  Library,
  Moon,
  Search,
  ScrollText,
  Sun,
} from 'lucide-react';
import { db } from './db/indexedDb';
import { useAudioEngine } from './hooks/useAudioEngine';
import { DiwanLogoIcon } from './components/IslamicIcons';
import { HomeView } from './components/HomeView';
import { QuranView } from './components/QuranView';
import { LibraryView } from './components/LibraryView';
import { SearchView } from './components/SearchView';
import { MyBooksView } from './components/MyBooksView';
import { BookmarksView } from './components/BookmarksView';
import { MiniAudioPlayer } from './components/MiniAudioPlayer';
import { QuoteCardModal } from './components/QuoteCardModal';
import type {
  BookmarkItem,
  HighlightItem,
  PersonalBook,
  ReadingSettings,
  TabId,
  ThemeMode,
} from './types';

const SETTINGS_KEY = 'diwan_al_islam_settings_v1';

const DEFAULT_SETTINGS: ReadingSettings = {
  theme: 'sepia',
  fontSize: 22,
  lineHeight: 2.05,
  quranFont: 'amiri-quran',
  reciter: 'ar.alafasy',
  speechRate: 1,
  defaultTafsir: 'ibn_kathir',
};

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'quran', label: 'القرآن الكريم', icon: BookOpen },
  { id: 'library', label: 'المكتبة', icon: Library },
  { id: 'search', label: 'البحث', icon: Search },
  { id: 'mybooks', label: 'كتبي', icon: FolderOpen },
  { id: 'bookmarks', label: 'المفضلة', icon: Bookmark },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    const p = new URLSearchParams(window.location.search).get('tab');
    if (p && ['home', 'quran', 'library', 'search', 'bookmarks', 'mybooks'].includes(p)) {
      return p as TabId;
    }
    return 'home';
  });
  const [settings, setSettings] = useState<ReadingSettings>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Deep navigation state
  const [quranTarget, setQuranTarget] = useState<{ surah: number; ayah?: number }>({ surah: 1 });
  const [bookTarget, setBookTarget] = useState<{ bookId: string | null; chapterId?: string | null }>({
    bookId: null,
  });
  const [searchQuery, setSearchQuery] = useState('');

  // Persisted IndexedDB user state
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [highlights, setHighlights] = useState<HighlightItem[]>([]);
  const [personalBooks, setPersonalBooks] = useState<PersonalBook[]>([]);
  const [quoteModal, setQuoteModal] = useState<{
    text: string;
    source: string;
    subSource?: string;
    isQuran?: boolean;
  } | null>(null);

  const audio = useAudioEngine(settings.speechRate);

  // Sync theme to document root & meta theme-color
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        settings.theme === 'dark' ? '#0B131E' : settings.theme === 'light' ? '#065F46' : '#065F46'
      );
    }
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage error
    }
  }, [settings]);

  // Load persisted data from IndexedDB on startup
  useEffect(() => {
    Promise.all([db.getBookmarks(), db.getHighlights(), db.getPersonalBooks()]).then(
      ([bms, hls, pbs]) => {
        setBookmarks(bms.sort((a, b) => b.updatedAt - a.updatedAt));
        setHighlights(hls.sort((a, b) => b.createdAt - a.createdAt));
        setPersonalBooks(pbs.sort((a, b) => b.addedAt - a.addedAt));
      }
    );
  }, []);

  const updateSettings = (patch: Partial<ReadingSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const cycleTheme = () => {
    const order: ThemeMode[] = ['sepia', 'light', 'dark'];
    const next = order[(order.indexOf(settings.theme) + 1) % order.length];
    updateSettings({ theme: next });
  };

  const handleSaveBookmark = (item: BookmarkItem) => {
    db.saveBookmark(item);
    setBookmarks((prev) => {
      const filtered = prev.filter((b) => b.id !== item.id);
      return [item, ...filtered];
    });
  };

  const handleDeleteBookmark = (id: string) => {
    db.deleteBookmark(id);
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
  };

  const handleSaveHighlight = (item: HighlightItem) => {
    db.saveHighlight(item);
    setHighlights((prev) => {
      const filtered = prev.filter((h) => h.id !== item.id);
      return [item, ...filtered];
    });
  };

  const handleDeleteHighlight = (id: string) => {
    db.deleteHighlight(id);
    setHighlights((prev) => prev.filter((h) => h.id !== id));
  };

  const handleAddPersonalBook = (book: PersonalBook) => {
    db.savePersonalBook(book);
    setPersonalBooks((prev) => [book, ...prev]);
  };

  const handleDeletePersonalBook = (id: string) => {
    db.deletePersonalBook(id);
    setPersonalBooks((prev) => prev.filter((b) => b.id !== id));
  };

  const openQuran = (surah: number, ayah?: number) => {
    setQuranTarget({ surah, ayah });
    setActiveTab('quran');
  };

  const openBook = (bookId: string, chapterId?: string) => {
    setBookTarget({ bookId, chapterId: chapterId || null });
    setActiveTab('library');
  };

  const openSearchWithQuery = (q: string) => {
    setSearchQuery(q);
    setActiveTab('search');
  };

  const themeLabel =
    settings.theme === 'sepia'
      ? 'ورق الكتاب'
      : settings.theme === 'light'
      ? 'نهاري مشرق'
      : 'ليلي عميق';

  return (
    <div className="w-full h-[100dvh] flex flex-col md:flex-row overflow-hidden app-surface">
      {/* Desktop / Tablet Right-Side Navigation Sidebar */}
      <aside className="hidden md:flex w-60 lg:w-64 shrink-0 h-full border-l flex-col justify-between nav-surface">
        <div className="p-4 space-y-5">
          {/* Brand */}
          <div className="flex items-center gap-2.5 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <DiwanLogoIcon className="w-10 h-10 shrink-0" />
            <div className="min-w-0">
              <p className="font-extrabold text-sm truncate" style={{ color: 'var(--accent)' }}>
                ديوان الإسلام برو
              </p>
              <p className="text-[11px] truncate" style={{ color: 'var(--gold)' }}>
                Diwan Al-Islam Pro
              </p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'library') setBookTarget({ bookId: null });
                    setActiveTab(item.id);
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'transparent',
                    color: active ? '#FAF6EE' : 'var(--text-main)',
                  }}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom 3-Theme Switcher */}
        <div className="p-4 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
          <p className="text-[11px] font-bold" style={{ color: 'var(--text-muted)' }}>
            وضع القراءة المريح للعين
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'sepia', label: 'ورقي', icon: ScrollText },
                { id: 'light', label: 'نهاري', icon: Sun },
                { id: 'dark', label: 'ليلي', icon: Moon },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              const active = settings.theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => updateSettings({ theme: t.id })}
                  className="py-2 px-1 rounded-xl text-[11px] font-bold flex flex-col items-center gap-1 cursor-pointer border"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                    color: active ? 'var(--accent)' : 'var(--text-muted)',
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
        {/* Mobile Top Compact Bar */}
        <header
          className="md:hidden px-3.5 py-2 border-b flex items-center justify-between gap-2 nav-surface shrink-0"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <DiwanLogoIcon className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <p className="font-extrabold text-sm truncate" style={{ color: 'var(--accent)' }}>
                ديوان الإسلام برو
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={cycleTheme}
            className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold elevated-surface flex items-center gap-1.5 cursor-pointer"
            style={{ color: 'var(--accent)' }}
          >
            {settings.theme === 'sepia' ? (
              <ScrollText className="w-3.5 h-3.5" />
            ) : settings.theme === 'light' ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
            <span>{themeLabel}</span>
          </button>
        </header>

        {/* Active View Area */}
        <main className="flex-1 min-h-0 overflow-hidden">
          {activeTab === 'home' && (
            <HomeView
              lastBookmark={bookmarks[0]}
              onNavigateTab={setActiveTab}
              onOpenQuran={openQuran}
              onOpenBook={openBook}
              onSearchSubmit={openSearchWithQuery}
              onShareQuote={setQuoteModal}
            />
          )}

          {activeTab === 'quran' && (
            <QuranView
              initialSurah={quranTarget.surah}
              initialAyah={quranTarget.ayah}
              settings={settings}
              onUpdateSettings={updateSettings}
              activeAudioItemId={audio.activeItemId}
              onStartAudio={audio.startTrack}
              highlights={highlights}
              onSaveHighlight={handleSaveHighlight}
              onSaveBookmark={handleSaveBookmark}
              onShareQuote={setQuoteModal}
            />
          )}

          {activeTab === 'library' && (
            <LibraryView
              initialBookId={bookTarget.bookId}
              initialChapterId={bookTarget.chapterId}
              settings={settings}
              onUpdateSettings={updateSettings}
              activeAudioItemId={audio.activeItemId}
              onStartAudio={audio.startTrack}
              highlights={highlights}
              onSaveHighlight={handleSaveHighlight}
              onSaveBookmark={handleSaveBookmark}
              onShareQuote={setQuoteModal}
            />
          )}

          {activeTab === 'search' && (
            <SearchView
              initialQuery={searchQuery}
              onOpenQuran={openQuran}
              onOpenBook={openBook}
            />
          )}

          {activeTab === 'mybooks' && (
            <MyBooksView
              personalBooks={personalBooks}
              onAddBook={handleAddPersonalBook}
              onDeleteBook={handleDeletePersonalBook}
              settings={settings}
              activeAudioItemId={audio.activeItemId}
              onStartAudio={audio.startTrack}
            />
          )}

          {activeTab === 'bookmarks' && (
            <BookmarksView
              bookmarks={bookmarks}
              highlights={highlights}
              onDeleteBookmark={handleDeleteBookmark}
              onDeleteHighlight={handleDeleteHighlight}
              onOpenQuran={openQuran}
              onOpenBook={openBook}
              onShareQuote={setQuoteModal}
            />
          )}
        </main>

        {/* Persistent Mini Audio Player */}
        <MiniAudioPlayer
          track={audio.track}
          isPlaying={audio.isPlaying}
          rate={audio.rate}
          setRate={(r) => {
            audio.setRate(r);
            updateSettings({ speechRate: r });
          }}
          sleepMinutes={audio.sleepMinutes}
          sleepRemainingSec={audio.sleepRemainingSec}
          setSleepTimer={audio.setSleepTimer}
          voiceOptions={audio.voiceOptions}
          selectedVoiceId={audio.selectedVoiceId}
          onSelectVoice={audio.setSelectedVoiceId}
          voiceNotice={audio.voiceNotice}
          onTogglePlay={audio.togglePlayPause}
          onRestart={audio.restartTrack}
          onNext={audio.nextItem}
          onPrev={audio.prevItem}
          onClose={audio.closePlayer}
        />

        {/* Mobile Bottom Navigation Bar */}
        <nav
          className="md:hidden grid grid-cols-6 border-t nav-surface shrink-0 pb-[env(safe-area-inset-bottom)]"
          style={{ borderColor: 'var(--border)' }}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'library') setBookTarget({ bookId: null });
                  setActiveTab(item.id);
                }}
                className="py-2 flex flex-col items-center justify-center gap-0.5 cursor-pointer"
                style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }}
              >
                <Icon className="w-5 h-5" />
                <span className={`text-[10px] ${active ? 'font-extrabold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Luxury Quote Card Export Modal */}
      <QuoteCardModal quote={quoteModal} onClose={() => setQuoteModal(null)} />
    </div>
  );
}
