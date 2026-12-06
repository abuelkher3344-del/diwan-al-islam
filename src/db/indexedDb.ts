import type {
  BookmarkItem,
  CachedSurah,
  CachedTafsir,
  ChapterContent,
  HighlightItem,
  PersonalBook,
} from '../types';

const DB_NAME = 'diwan_al_islam_pro_db';
const DB_VERSION = 1;

const STORES = {
  QURAN: 'quran_surahs',
  TAFSIR: 'tafsir_cache',
  CHAPTERS: 'book_chapters',
  PERSONAL: 'personal_books',
  BOOKMARKS: 'bookmarks',
  HIGHLIGHTS: 'highlights',
} as const;

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.QURAN)) {
        db.createObjectStore(STORES.QURAN, { keyPath: 'number' });
      }
      if (!db.objectStoreNames.contains(STORES.TAFSIR)) {
        db.createObjectStore(STORES.TAFSIR, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORES.CHAPTERS)) {
        db.createObjectStore(STORES.CHAPTERS, { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains(STORES.PERSONAL)) {
        db.createObjectStore(STORES.PERSONAL, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.BOOKMARKS)) {
        db.createObjectStore(STORES.BOOKMARKS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORES.HIGHLIGHTS)) {
        db.createObjectStore(STORES.HIGHLIGHTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function getItem<T>(storeName: string, key: IDBValidKey): Promise<T | undefined> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result as T | undefined);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return undefined;
  }
}

async function putItem<T>(storeName: string, value: T): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put(value);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore quota errors gracefully
  }
}

async function deleteItem(storeName: string, key: IDBValidKey): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore
  }
}

async function getAllItems<T>(storeName: string): Promise<T[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export const db = {
  // Quran
  getSurah: (number: number) => getItem<CachedSurah>(STORES.QURAN, number),
  saveSurah: (surah: CachedSurah) => putItem(STORES.QURAN, surah),
  getAllSurahs: () => getAllItems<CachedSurah>(STORES.QURAN),

  // Tafsir
  getTafsir: (key: string) => getItem<CachedTafsir>(STORES.TAFSIR, key),
  saveTafsir: (tafsir: CachedTafsir) => putItem(STORES.TAFSIR, tafsir),
  getAllTafsirs: () => getAllItems<CachedTafsir>(STORES.TAFSIR),

  // Book Chapters
  getChapter: (key: string) => getItem<ChapterContent>(STORES.CHAPTERS, key),
  saveChapter: (chapter: ChapterContent) => putItem(STORES.CHAPTERS, chapter),
  getAllChapters: () => getAllItems<ChapterContent>(STORES.CHAPTERS),

  // Personal Books (PDF/TXT)
  getPersonalBooks: () => getAllItems<PersonalBook>(STORES.PERSONAL),
  savePersonalBook: (book: PersonalBook) => putItem(STORES.PERSONAL, book),
  deletePersonalBook: (id: string) => deleteItem(STORES.PERSONAL, id),

  // Bookmarks
  getBookmarks: () => getAllItems<BookmarkItem>(STORES.BOOKMARKS),
  saveBookmark: (item: BookmarkItem) => putItem(STORES.BOOKMARKS, item),
  deleteBookmark: (id: string) => deleteItem(STORES.BOOKMARKS, id),

  // Highlights & Notes
  getHighlights: () => getAllItems<HighlightItem>(STORES.HIGHLIGHTS),
  saveHighlight: (item: HighlightItem) => putItem(STORES.HIGHLIGHTS, item),
  deleteHighlight: (id: string) => deleteItem(STORES.HIGHLIGHTS, id),

  async getStats() {
    const [surahs, tafsirs, chapters, personal] = await Promise.all([
      getAllItems<CachedSurah>(STORES.QURAN),
      getAllItems<CachedTafsir>(STORES.TAFSIR),
      getAllItems<ChapterContent>(STORES.CHAPTERS),
      getAllItems<PersonalBook>(STORES.PERSONAL),
    ]);
    return {
      surahsCount: surahs.length,
      tafsirsCount: tafsirs.length,
      chaptersCount: chapters.length,
      personalCount: personal.length,
    };
  },
};
