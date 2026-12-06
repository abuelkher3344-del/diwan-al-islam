import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  FileText,
  FolderPlus,
  Play,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { importPersonalFile } from '../services/fileImporter';
import type { AudioTrack, PersonalBook, ReadingSettings } from '../types';

interface MyBooksViewProps {
  personalBooks: PersonalBook[];
  onAddBook: (book: PersonalBook) => void;
  onDeleteBook: (id: string) => void;
  settings: ReadingSettings;
  activeAudioItemId: string | null;
  onStartAudio: (track: AudioTrack) => void;
}

export const MyBooksView: React.FC<MyBooksViewProps> = ({
  personalBooks,
  onAddBook,
  onDeleteBook,
  settings,
  activeAudioItemId,
  onStartAudio,
}) => {
  const [activeBook, setActiveBook] = useState<PersonalBook | null>(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    setError('');
    try {
      const book = await importPersonalFile(file);
      onAddBook(book);
      setActiveBook(book);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر قراءة الملف المختار.');
    } finally {
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const playPersonalBook = (book: PersonalBook, startIndex = 0) => {
    onStartAudio({
      id: `personal-${book.id}`,
      title: book.title,
      subtitle: 'كتبي الخاصة — قارئ صوتي ذكي',
      mode: 'tts',
      bookId: book.id,
      currentIndex: startIndex,
      paragraphs: book.paragraphs.map((p) => ({ id: p.id, text: p.text })),
    });
  };

  if (activeBook) {
    return (
      <div className="w-full h-full flex flex-col overflow-hidden">
        <div
          className="px-4 md:px-6 py-3 border-b flex items-center justify-between gap-2 card-surface"
          style={{ borderColor: 'var(--border)' }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setActiveBook(null)}
              className="p-2 rounded-xl elevated-surface cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h2 className="font-bold text-sm md:text-base truncate" style={{ color: 'var(--accent)' }}>
                {activeBook.title}
              </h2>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                {activeBook.fileType.toUpperCase()} • {activeBook.paragraphs.length} فقرة محفوظة أوفلاين
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => playPersonalBook(activeBook, 0)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
          >
            <Volume2 className="w-4 h-4" />
            استماع للكتاب
          </button>
        </div>

        <div className="flex-1 scroll-area px-4 md:px-10 py-5">
          <div className="max-w-3xl mx-auto space-y-3">
            {activeBook.paragraphs.map((p, idx) => {
              const isSpeaking = activeAudioItemId === p.id;
              return (
                <div
                  key={p.id}
                  id={`readable-${p.id}`}
                  className={`p-4 sm:p-5 rounded-2xl card-surface space-y-2 ${isSpeaking ? 'active-speaking' : ''}`}
                >
                  {p.heading && (
                    <h3 className="text-xs font-bold" style={{ color: 'var(--gold)' }}>
                      {p.heading}
                    </h3>
                  )}
                  <p
                    className="font-book whitespace-pre-line"
                    style={{
                      fontSize: `${settings.fontSize}px`,
                      lineHeight: settings.lineHeight,
                      color: 'var(--text-main)',
                    }}
                  >
                    {p.text}
                  </p>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => playPersonalBook(activeBook, idx)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold elevated-surface inline-flex items-center gap-1 cursor-pointer"
                      style={{ color: 'var(--accent)' }}
                    >
                      <Play className="w-3 h-3" />
                      قراءة من هنا
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      <div className="px-4 md:px-6 py-4 border-b card-surface flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h1 className="text-lg md:text-xl font-extrabold" style={{ color: 'var(--accent)' }}>
            رف كتبي الخاصة (PDF / TXT)
          </h1>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            استورد كتبك ومذكراتك الخاصة من جهازك لحفظها أوفلاين وقراءتها أو الاستماع إليها بالقارئ الصوتي الذكي
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,text/plain,application/pdf"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={importing}
          className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
        >
          <Upload className="w-4 h-4" />
          {importing ? 'جاري استيراد الكتاب...' : 'استيراد كتاب (PDF / TXT)'}
        </button>
      </div>

      <div className="flex-1 scroll-area px-4 md:px-6 py-6">
        <div className="max-w-4xl mx-auto space-y-4">
          {error && (
            <div className="p-3.5 rounded-xl card-surface text-xs font-bold text-rose-600">{error}</div>
          )}

          {personalBooks.length === 0 ? (
            <div className="rounded-3xl p-8 sm:p-12 card-surface text-center space-y-3 border-2 border-dashed" style={{ borderColor: 'var(--border)' }}>
              <FolderPlus className="w-12 h-12 mx-auto" style={{ color: 'var(--gold)' }} />
              <h2 className="text-base font-extrabold" style={{ color: 'var(--text-main)' }}>
                مكتبتك الخاصة جاهزة لاستقبال كتبك
              </h2>
              <p className="text-xs max-w-md mx-auto leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                اضغط على زر الاستيراد لاختيار أي كتاب بصيغة PDF أو TXT من جهازك، وسيُحفظ محلياً داخل IndexedDB بخصوصية تامة 100% مع دعم القراءة الصوتية الهادئة.
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
              >
                <Upload className="w-4 h-4" />
                اختر ملفاً من جهازك
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {personalBooks.map((book) => (
                <div key={book.id} className="rounded-2xl p-4 card-surface flex flex-col justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-sm line-clamp-2" style={{ color: 'var(--text-main)' }}>
                        {book.title}
                      </h3>
                      <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {book.fileType.toUpperCase()} • {book.paragraphs.length} فقرة •{' '}
                        {Math.max(1, Math.round(book.fileSize / 1024))} KB
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                    <button
                      type="button"
                      onClick={() => setActiveBook(book)}
                      className="flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--accent)', color: '#FAF6EE' }}
                    >
                      فتح للقراءة
                    </button>
                    <button
                      type="button"
                      onClick={() => playPersonalBook(book, 0)}
                      className="p-2 rounded-xl elevated-surface cursor-pointer"
                      title="استماع"
                    >
                      <Volume2 className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBook(book.id)}
                      className="p-2 rounded-xl elevated-surface cursor-pointer text-rose-500"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
