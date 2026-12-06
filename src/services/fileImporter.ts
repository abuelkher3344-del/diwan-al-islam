import type { ContentParagraph, PersonalBook } from '../types';

function splitTextToParagraphs(rawText: string, bookId: string): ContentParagraph[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  const blocks = cleaned
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  if (blocks.length === 0) {
    return [{ id: `${bookId}-p-0`, text: 'لم يتم العثور على نص مقروء داخل الملف.' }];
  }

  const result: ContentParagraph[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.length > 900) {
      // Chunk very long paragraphs for smooth follow-along TTS
      const sentences = block.match(/[^.!؟\n]+[.!؟\n]*/g) || [block];
      let chunk = '';
      for (const s of sentences) {
        if ((chunk + s).length > 650 && chunk) {
          result.push({ id: `${bookId}-p-${result.length}`, text: chunk.trim() });
          chunk = s;
        } else {
          chunk += s;
        }
      }
      if (chunk.trim()) {
        result.push({ id: `${bookId}-p-${result.length}`, text: chunk.trim() });
      }
    } else {
      result.push({ id: `${bookId}-p-${result.length}`, text: block });
    }
  }
  return result;
}

export async function importPersonalFile(file: File): Promise<PersonalBook> {
  const id = `personal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const ext = file.name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'txt';
  const title = file.name.replace(/\.(pdf|txt)$/i, '');

  if (ext === 'txt') {
    const text = await file.text();
    return {
      id,
      title,
      fileType: 'txt',
      fileSize: file.size,
      addedAt: Date.now(),
      paragraphs: splitTextToParagraphs(text, id),
    };
  }

  // PDF text extraction using pdfjs-dist (lazy loaded to keep initial bundle ultra-light!)
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
  const paragraphs: ContentParagraph[] = [];

  const maxPages = Math.min(pdf.numPages, 200);
  for (let pageNum = 1; pageNum <= maxPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    const pageText = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (pageText) {
      paragraphs.push({
        id: `${id}-page-${pageNum}`,
        heading: `الصفحة ${pageNum}`,
        text: pageText,
      });
    }
  }

  return {
    id,
    title,
    fileType: 'pdf',
    fileSize: file.size,
    addedAt: Date.now(),
    paragraphs:
      paragraphs.length > 0
        ? paragraphs
        : [
            {
              id: `${id}-empty`,
              text: 'تم استيراد ملف PDF بنجاح، ولكن يبدو أنه ملف مصوّر (Scanned) لا يحتوي على طبقة نصية قابلة للاستخراج.',
            },
          ],
  };
}
