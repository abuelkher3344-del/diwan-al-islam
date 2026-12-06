export type ThemeMode = 'sepia' | 'light' | 'dark';

export type TabId = 'home' | 'quran' | 'library' | 'search' | 'bookmarks' | 'mybooks';

export type ShelfId = 'tafsir' | 'hadith' | 'fiqh_seerah' | 'tajweed' | 'personal';

export type TafsirEdition = 'ibn_kathir' | 'tabari' | 'shaarawy' | 'saadi' | 'muyassar';

export interface SurahMeta {
  number: number;
  name: string;
  cleanName: string;
  englishName: string;
  ayahsCount: number;
  revelationType: 'مكية' | 'مدنية';
  juz: number;
}

export interface QuranAyah {
  number: number;
  numberInSurah: number;
  text: string;
  juz: number;
  page: number;
  audioUrl?: string;
}

export interface CachedSurah {
  number: number;
  name: string;
  ayahs: QuranAyah[];
  reciter: string;
  updatedAt: number;
}

export interface TafsirEntry {
  ayah: number;
  text: string;
}

export interface CachedTafsir {
  key: string; // `${edition}:${surahNumber}`
  edition: TafsirEdition;
  surahNumber: number;
  entries: TafsirEntry[];
  updatedAt: number;
}

export interface TocNode {
  id: string;
  title: string;
  subtitle?: string;
  sectionNumber?: number;
  surahNumber?: number;
  audioUrl?: string;
  children?: TocNode[];
}

export interface BookMeta {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  shelf: ShelfId;
  volumesCount: number;
  coverTheme: 'emerald' | 'gold' | 'burgundy' | 'navy' | 'teal' | 'amber';
  hasHumanAudio: boolean;
  sourceType: 'tafsir-api' | 'hadith-api' | 'curated' | 'personal';
  tafsirEdition?: TafsirEdition;
  hadithSlug?: 'ara-bukhari' | 'ara-muslim' | 'ara-nawawi';
  description: string;
  toc: TocNode[];
}

export interface ContentParagraph {
  id: string;
  heading?: string;
  text: string;
  source?: string;
  hadithNumber?: string;
  grade?: string;
  audioUrl?: string;
  ayahRef?: string;
}

export interface ChapterContent {
  key: string; // `${bookId}:${chapterId}`
  bookId: string;
  chapterId: string;
  title: string;
  subtitle?: string;
  audioUrl?: string;
  paragraphs: ContentParagraph[];
  updatedAt: number;
}

export interface PersonalBook {
  id: string;
  title: string;
  fileType: 'pdf' | 'txt';
  fileSize: number;
  addedAt: number;
  paragraphs: ContentParagraph[];
}

export type HighlightColor = 'gold' | 'emerald' | 'rose' | 'sky';

export interface HighlightItem {
  id: string;
  targetType: 'ayah' | 'paragraph';
  bookId: string;
  bookTitle: string;
  chapterId: string;
  chapterTitle: string;
  itemId: string;
  text: string;
  color: HighlightColor;
  note?: string;
  createdAt: number;
}

export interface BookmarkItem {
  id: string;
  type: 'quran' | 'book';
  bookId: string;
  title: string;
  subtitle: string;
  surahNumber?: number;
  ayahNumber?: number;
  chapterId?: string;
  paragraphIndex?: number;
  updatedAt: number;
}

export interface ReadingSettings {
  theme: ThemeMode;
  fontSize: number; // 18..34
  lineHeight: number; // 1.7..2.6
  quranFont: 'amiri-quran' | 'scheherazade';
  reciter: string;
  speechRate: number; // 0.75..2
  defaultTafsir: TafsirEdition;
}

export interface AudioTrack {
  id: string;
  title: string;
  subtitle: string;
  mode: 'human' | 'tts';
  audioUrl?: string;
  paragraphs?: { id: string; text: string; audioUrl?: string }[];
  currentIndex: number;
  bookId?: string;
  surahNumber?: number;
}

export interface SearchResultItem {
  id: string;
  category: 'quran' | 'tafsir' | 'hadith_books';
  title: string;
  subtitle: string;
  snippet: string;
  surahNumber?: number;
  ayahNumber?: number;
  bookId?: string;
  chapterId?: string;
  tafsirEdition?: TafsirEdition;
}
