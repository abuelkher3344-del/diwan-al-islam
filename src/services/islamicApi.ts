import { db } from '../db/indexedDb';
import { CURATED_CHAPTERS } from '../data/curatedBooks';
import { SURAHS } from '../data/surahs';
import { getBookById } from '../data/libraryCatalog';
import { matchesArabic } from '../utils/arabic';
import type {
  CachedSurah,
  CachedTafsir,
  ChapterContent,
  ContentParagraph,
  SearchResultItem,
  TafsirEdition,
  TafsirEntry,
} from '../types';

const TAFSIR_CDN_SLUGS: Record<TafsirEdition, string> = {
  ibn_kathir: 'ar-tafsir-ibn-kathir',
  tabari: 'ar-tafsir-al-tabari',
  saadi: 'ar-tafseer-al-saddi',
  muyassar: 'ar-tafsir-muyassar',
  shaarawy: 'ar-tafseer-al-saddi', // Used as clean text companion paired with Sheikh Shaarawy audio reflections
};

// Curated Al-Fatihah offline fallback so first open is instant even without internet
const FATIHAH_FALLBACK: CachedSurah = {
  number: 1,
  name: 'سُورَةُ ٱلْفَاتِحَةِ',
  reciter: 'ar.alafasy',
  updatedAt: Date.now(),
  ayahs: [
    { number: 1, numberInSurah: 1, text: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', juz: 1, page: 1, audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3' },
    { number: 2, numberInSurah: 2, text: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', juz: 1, page: 1, audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/2.mp3' },
    { number: 3, numberInSurah: 3, text: 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', juz: 1, page: 1, audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/3.mp3' },
    { number: 4, numberInSurah: 4, text: 'مَٰلِكِ يَوْمِ ٱلدِّينِ', juz: 1, page: 1, audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/4.mp3' },
    { number: 5, numberInSurah: 5, text: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', juz: 1, page: 1, audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/5.mp3' },
    { number: 6, numberInSurah: 6, text: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', juz: 1, page: 1, audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/6.mp3' },
    { number: 7, numberInSurah: 7, text: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', juz: 1, page: 1, audioUrl: 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/7.mp3' },
  ],
};

export async function fetchSurah(surahNumber: number, reciter = 'ar.alafasy'): Promise<CachedSurah> {
  const cached = await db.getSurah(surahNumber);
  if (cached && cached.ayahs.length > 0 && cached.reciter === reciter) {
    return cached;
  }

  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,${reciter}`
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const uthmaniData = json?.data?.[0];
    const audioData = json?.data?.[1];

    if (!uthmaniData?.ayahs) throw new Error('Invalid Quran response');

    const ayahs = uthmaniData.ayahs.map((a: Record<string, unknown>, idx: number) => ({
      number: Number(a.number),
      numberInSurah: Number(a.numberInSurah),
      text: String(a.text || ''),
      juz: Number(a.juz || 1),
      page: Number(a.page || 1),
      audioUrl: audioData?.ayahs?.[idx]?.audio
        ? String(audioData.ayahs[idx].audio)
        : `https://cdn.islamic.network/quran/audio/128/${reciter}/${a.number}.mp3`,
    }));

    const surah: CachedSurah = {
      number: surahNumber,
      name: String(uthmaniData.name || SURAHS[surahNumber - 1]?.name || ''),
      ayahs,
      reciter,
      updatedAt: Date.now(),
    };

    await db.saveSurah(surah);
    return surah;
  } catch {
    if (cached && cached.ayahs.length > 0) return cached;
    if (surahNumber === 1) return FATIHAH_FALLBACK;
    throw new Error('تعذر تحميل السورة، يرجى التحقق من الاتصال بالإنترنت.');
  }
}

export async function fetchSurahTafsir(
  edition: TafsirEdition,
  surahNumber: number
): Promise<CachedTafsir> {
  const key = `${edition}:${surahNumber}`;
  const cached = await db.getTafsir(key);
  if (cached && cached.entries.length > 0) {
    return cached;
  }

  let entries: TafsirEntry[] = [];

  try {
    if (edition === 'muyassar') {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/ar.muyassar`);
      if (res.ok) {
        const json = await res.json();
        entries = (json?.data?.ayahs || []).map((a: Record<string, unknown>) => ({
          ayah: Number(a.numberInSurah),
          text: String(a.text || ''),
        }));
      }
    } else {
      const slug = TAFSIR_CDN_SLUGS[edition];
      const res = await fetch(
        `https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${slug}/${surahNumber}.json`
      );
      if (res.ok) {
        const json = await res.json();
        const rawAyahs = Array.isArray(json?.ayahs) ? json.ayahs : [];
        entries = rawAyahs
          .map((item: Record<string, unknown>) => ({
            ayah: Number(item.ayah),
            text: String(item.text || '').trim(),
          }))
          .filter((e: TafsirEntry) => e.text.length > 0)
          .sort((a: TafsirEntry, b: TafsirEntry) => a.ayah - b.ayah);
      }
    }
  } catch {
    // Fallback below
  }

  // Fallback to alquran.cloud ar.muyassar if CDN failed
  if (entries.length === 0) {
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/ar.muyassar`);
      if (res.ok) {
        const json = await res.json();
        entries = (json?.data?.ayahs || []).map((a: Record<string, unknown>) => ({
          ayah: Number(a.numberInSurah),
          text: String(a.text || ''),
        }));
      }
    } catch {
      // Ignore
    }
  }

  if (entries.length === 0) {
    throw new Error('تعذر تحميل التفسير حالياً، يرجى التأكد من الاتصال بالإنترنت.');
  }

  const result: CachedTafsir = {
    key,
    edition,
    surahNumber,
    entries,
    updatedAt: Date.now(),
  };

  await db.saveTafsir(result);
  return result;
}

export async function fetchBookChapter(
  bookId: string,
  chapterId: string,
  chapterTitle: string,
  options?: { surahNumber?: number; sectionNumber?: number }
): Promise<ChapterContent> {
  const key = `${bookId}:${chapterId}`;

  // 1. Check Curated offline chapters first
  if (CURATED_CHAPTERS[chapterId]) {
    const cur = CURATED_CHAPTERS[chapterId];
    return {
      key,
      bookId,
      chapterId,
      title: cur.title,
      subtitle: cur.subtitle,
      audioUrl: cur.audioUrl,
      paragraphs: cur.paragraphs,
      updatedAt: Date.now(),
    };
  }

  // 2. Check IndexedDB cache
  const cached = await db.getChapter(key);
  if (cached && cached.paragraphs.length > 0) {
    return cached;
  }

  const book = getBookById(bookId);
  if (!book) {
    throw new Error('الكتاب غير موجود في الفهرس.');
  }

  // 3. Tafsir Book -> fetch Surah Uthmani + Tafsir edition
  if (book.sourceType === 'tafsir-api' && book.tafsirEdition && options?.surahNumber) {
    const surahNum = options.surahNumber;
    const [surahData, tafsirData] = await Promise.all([
      fetchSurah(surahNum),
      fetchSurahTafsir(book.tafsirEdition, surahNum),
    ]);

    const tafsirMap = new Map<number, string>();
    for (const entry of tafsirData.entries) {
      tafsirMap.set(entry.ayah, entry.text);
    }

    const paragraphs: ContentParagraph[] = surahData.ayahs.map((ayah) => ({
      id: `${key}-a-${ayah.numberInSurah}`,
      heading: `﴿ ${ayah.text} ﴾ [${ayah.numberInSurah}]`,
      text: tafsirMap.get(ayah.numberInSurah) || 'تفسير الآية مضمّن مع الآيات السابقة.',
      source: `${book.title} — سورة ${SURAHS[surahNum - 1]?.name || ''} (${ayah.numberInSurah})`,
      audioUrl: ayah.audioUrl,
    }));

    const chapter: ChapterContent = {
      key,
      bookId,
      chapterId,
      title: `${book.title} — ${chapterTitle}`,
      subtitle: book.author,
      paragraphs,
      updatedAt: Date.now(),
    };
    await db.saveChapter(chapter);
    return chapter;
  }

  // 4. Hadith Book (Bukhari / Muslim) -> fetch from fawazahmed0/hadith-api
  if (book.sourceType === 'hadith-api' && book.hadithSlug && options?.sectionNumber) {
    const section = options.sectionNumber;
    const url = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${book.hadithSlug}/sections/${section}.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const hadithsRaw = Array.isArray(json?.hadiths) ? json.hadiths : [];

    const paragraphs: ContentParagraph[] = hadithsRaw
      .slice(0, 120)
      .filter((h: Record<string, unknown>) => String(h.text || '').trim().length > 0)
      .map((h: Record<string, unknown>, idx: number) => ({
        id: `${key}-h-${h.hadithnumber ?? idx}`,
        heading: `الحديث رقم ${h.hadithnumber ?? idx + 1}`,
        hadithNumber: `حديث ${h.hadithnumber ?? idx + 1}`,
        grade: bookId === 'sahih-bukhari' ? 'صحيح البخاري' : 'صحيح مسلم',
        text: String(h.text || '').trim(),
        source: `${book.title} — ${chapterTitle}`,
      }));

    const chapter: ChapterContent = {
      key,
      bookId,
      chapterId,
      title: `${book.title} — ${chapterTitle}`,
      subtitle: `${paragraphs.length} حديثاً محمّلاً ومفهرساً`,
      paragraphs,
      updatedAt: Date.now(),
    };
    await db.saveChapter(chapter);
    return chapter;
  }

  throw new Error('تعذر تحميل محتوى هذا الباب حالياً.');
}

export async function unifiedSearch(query: string): Promise<SearchResultItem[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const results: SearchResultItem[] = [];

  // 1. Search Surahs by name immediately
  for (const s of SURAHS) {
    if (matchesArabic(s.name, q) || matchesArabic(s.cleanName, q) || String(s.number) === q) {
      results.push({
        id: `surah-meta-${s.number}`,
        category: 'quran',
        title: `سورة ${s.name}`,
        subtitle: `الجزء ${s.juz} • ${s.ayahsCount} آية • ${s.revelationType}`,
        snippet: `الانتقال مباشرة لقراءة سورة ${s.name} بالرسم العثماني مع التفسير والتلاوة.`,
        surahNumber: s.number,
        ayahNumber: 1,
      });
    }
  }

  // 2. Search Curated Chapters (Hadith, Fiqh, Seerah, Tajweed, Adhkar)
  for (const [chapId, chap] of Object.entries(CURATED_CHAPTERS)) {
    for (const p of chap.paragraphs) {
      if (matchesArabic(p.text, q) || (p.heading && matchesArabic(p.heading, q))) {
        let matchedBookId = 'riyad-salihin';
        if (chapId.startsWith('nw-')) matchedBookId = 'nawawi-40';
        else if (chapId.startsWith('zm-')) matchedBookId = 'zad-al-maad';
        else if (chapId.startsWith('fm-')) matchedBookId = 'fiqh-muyassar';
        else if (chapId.startsWith('rm-')) matchedBookId = 'raheeq-makhtum';
        else if (chapId.startsWith('hm-')) matchedBookId = 'hisn-muslim';
        else if (chapId.startsWith('tj-')) matchedBookId = 'tajweed-muyassar';

        results.push({
          id: `cur-${chapId}-${p.id}`,
          category: 'hadith_books',
          title: p.heading || chap.title,
          subtitle: chap.subtitle || chap.title,
          snippet: p.text.slice(0, 170) + (p.text.length > 170 ? '...' : ''),
          bookId: matchedBookId,
          chapterId: chapId,
        });
      }
    }
  }

  // 3. Search locally cached Tafsirs & Chapters in IndexedDB
  const [cachedTafsirs, cachedChapters] = await Promise.all([
    db.getAllTafsirs(),
    db.getAllChapters(),
  ]);

  for (const t of cachedTafsirs) {
    for (const entry of t.entries) {
      if (matchesArabic(entry.text, q)) {
        const s = SURAHS[t.surahNumber - 1];
        results.push({
          id: `taf-${t.key}-${entry.ayah}`,
          category: 'tafsir',
          title: `تفسير سورة ${s?.name || t.surahNumber} — آية ${entry.ayah}`,
          subtitle: `من التفسير المحفوظ أوفلاين (${t.edition})`,
          snippet: entry.text.slice(0, 170) + (entry.text.length > 170 ? '...' : ''),
          surahNumber: t.surahNumber,
          ayahNumber: entry.ayah,
          tafsirEdition: t.edition,
        });
        if (results.length > 45) break;
      }
    }
  }

  for (const c of cachedChapters) {
    for (const p of c.paragraphs) {
      if (matchesArabic(p.text, q)) {
        results.push({
          id: `ch-${c.key}-${p.id}`,
          category: c.bookId.startsWith('tafsir') ? 'tafsir' : 'hadith_books',
          title: p.heading || c.title,
          subtitle: c.title,
          snippet: p.text.slice(0, 170) + (p.text.length > 170 ? '...' : ''),
          bookId: c.bookId,
          chapterId: c.chapterId,
        });
        if (results.length > 60) break;
      }
    }
  }

  // 4. Online Quran text search (AlQuran Cloud)
  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/quran-simple-clean`
    );
    if (res.ok) {
      const json = await res.json();
      const matches = Array.isArray(json?.data?.matches) ? json.data.matches : [];
      for (const m of matches.slice(0, 25)) {
        const sNum = Number(m?.surah?.number || 1);
        const aNum = Number(m?.numberInSurah || 1);
        const sMeta = SURAHS[sNum - 1];
        results.push({
          id: `q-api-${sNum}-${aNum}`,
          category: 'quran',
          title: `سورة ${sMeta?.name || m?.surah?.name} — آية ${aNum}`,
          subtitle: `القرآن الكريم • الجزء ${sMeta?.juz || 1}`,
          snippet: String(m.text || ''),
          surahNumber: sNum,
          ayahNumber: aNum,
        });
        // Also provide instant jump to Tafsir for top Quran matches
        if (results.filter((r) => r.category === 'tafsir').length < 12) {
          results.push({
            id: `t-api-${sNum}-${aNum}`,
            category: 'tafsir',
            title: `تفسير آية ${aNum} من سورة ${sMeta?.name || ''}`,
            subtitle: 'ابن كثير • الطبري • الشعراوي • السعدي • الميسر',
            snippet: `﴿ ${String(m.text || '')} ﴾ — اضغط لعرض التفسير الكامل من أمهات الكتب.`,
            surahNumber: sNum,
            ayahNumber: aNum,
            tafsirEdition: 'ibn_kathir',
          });
        }
      }
    }
  } catch {
    // Offline gracefully handled by cached results
  }

  return results;
}
