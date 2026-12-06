import type { BookMeta, ShelfId, TocNode } from '../types';
import { SURAHS } from './surahs';

function buildQuranTafsirToc(prefix: string): TocNode[] {
  const groups: { id: string; title: string; range: [number, number] }[] = [
    { id: 'vol-1', title: 'المجلد الأول: الفاتحة — آل عمران', range: [1, 3] },
    { id: 'vol-2', title: 'المجلد الثاني: النساء — التوبة', range: [4, 9] },
    { id: 'vol-3', title: 'المجلد الثالث: يونس — الإسراء', range: [10, 17] },
    { id: 'vol-4', title: 'المجلد الرابع: الكهف — العنكبوت', range: [18, 29] },
    { id: 'vol-5', title: 'المجلد الخامس: الروم — الحديد', range: [30, 57] },
    { id: 'vol-6', title: 'المجلد السادس: المجادلة — الناس (جزء قد سمع وتبارك وعمّ)', range: [58, 114] },
  ];

  return groups.map((g) => ({
    id: `${prefix}-${g.id}`,
    title: g.title,
    children: SURAHS.filter((s) => s.number >= g.range[0] && s.number <= g.range[1]).map((s) => ({
      id: `${prefix}-s-${s.number}`,
      title: `سورة ${s.name}`,
      subtitle: `${s.ayahsCount} آية • ${s.revelationType}`,
      surahNumber: s.number,
    })),
  }));
}

const BUKHARI_TOC: TocNode[] = [
  {
    id: 'bukhari-vol-1',
    title: 'المجلد الأول: الوحي والإيمان والعلم والطهارة',
    children: [
      { id: 'bukhari-sec-1', title: 'كتاب بدء الوحي', sectionNumber: 1 },
      { id: 'bukhari-sec-2', title: 'كتاب الإيمان', sectionNumber: 2 },
      { id: 'bukhari-sec-3', title: 'كتاب العلم', sectionNumber: 3 },
      { id: 'bukhari-sec-4', title: 'كتاب الوضوء', sectionNumber: 4 },
      { id: 'bukhari-sec-5', title: 'كتاب الغسل', sectionNumber: 5 },
      { id: 'bukhari-sec-7', title: 'كتاب التيمم', sectionNumber: 7 },
    ],
  },
  {
    id: 'bukhari-vol-2',
    title: 'المجلد الثاني: الصلاة والزكاة والصيام والحج',
    children: [
      { id: 'bukhari-sec-8', title: 'كتاب الصلاة', sectionNumber: 8 },
      { id: 'bukhari-sec-10', title: 'كتاب الأذان', sectionNumber: 10 },
      { id: 'bukhari-sec-11', title: 'كتاب الجمعة', sectionNumber: 11 },
      { id: 'bukhari-sec-24', title: 'كتاب الزكاة', sectionNumber: 24 },
      { id: 'bukhari-sec-25', title: 'كتاب الحج', sectionNumber: 25 },
      { id: 'bukhari-sec-30', title: 'كتاب الصوم', sectionNumber: 30 },
    ],
  },
  {
    id: 'bukhari-vol-3',
    title: 'المجلد الثالث: المعاملات والمغازي والتفسير',
    children: [
      { id: 'bukhari-sec-34', title: 'كتاب البيوع', sectionNumber: 34 },
      { id: 'bukhari-sec-56', title: 'كتاب الجهاد والسير', sectionNumber: 56 },
      { id: 'bukhari-sec-59', title: 'كتاب بدء الخلق', sectionNumber: 59 },
      { id: 'bukhari-sec-60', title: 'كتاب أحاديث الأنبياء', sectionNumber: 60 },
      { id: 'bukhari-sec-64', title: 'كتاب المغازي', sectionNumber: 64 },
      { id: 'bukhari-sec-65', title: 'كتاب التفسير', sectionNumber: 65 },
    ],
  },
  {
    id: 'bukhari-vol-4',
    title: 'المجلد الرابع: الآداب والرقاق والدعوات والتوحيد',
    children: [
      { id: 'bukhari-sec-67', title: 'كتاب النكاح', sectionNumber: 67 },
      { id: 'bukhari-sec-78', title: 'كتاب الأدب', sectionNumber: 78 },
      { id: 'bukhari-sec-80', title: 'كتاب الدعوات', sectionNumber: 80 },
      { id: 'bukhari-sec-81', title: 'كتاب الرقاق', sectionNumber: 81 },
      { id: 'bukhari-sec-97', title: 'كتاب التوحيد', sectionNumber: 97 },
    ],
  },
];

const MUSLIM_TOC: TocNode[] = [
  {
    id: 'muslim-vol-1',
    title: 'المجلد الأول: الإيمان والطهارة والصلاة',
    children: [
      { id: 'muslim-sec-1', title: 'كتاب الإيمان', sectionNumber: 1 },
      { id: 'muslim-sec-2', title: 'كتاب الطهارة', sectionNumber: 2 },
      { id: 'muslim-sec-4', title: 'كتاب الصلاة', sectionNumber: 4 },
      { id: 'muslim-sec-5', title: 'كتاب المساجد ومواضع الصلاة', sectionNumber: 5 },
      { id: 'muslim-sec-7', title: 'كتاب الجمعة', sectionNumber: 7 },
    ],
  },
  {
    id: 'muslim-vol-2',
    title: 'المجلد الثاني: الزكاة والصيام والحج والبيوع',
    children: [
      { id: 'muslim-sec-12', title: 'كتاب الزكاة', sectionNumber: 12 },
      { id: 'muslim-sec-13', title: 'كتاب الصيام', sectionNumber: 13 },
      { id: 'muslim-sec-15', title: 'كتاب الحج', sectionNumber: 15 },
      { id: 'muslim-sec-16', title: 'كتاب النكاح', sectionNumber: 16 },
      { id: 'muslim-sec-21', title: 'كتاب البيوع', sectionNumber: 21 },
    ],
  },
  {
    id: 'muslim-vol-3',
    title: 'المجلد الثالث: البر والصلة والذكر والتوبة والجنة',
    children: [
      { id: 'muslim-sec-45', title: 'كتاب البر والصلة والآداب', sectionNumber: 45 },
      { id: 'muslim-sec-48', title: 'كتاب الذكر والدعاء والتوبة', sectionNumber: 48 },
      { id: 'muslim-sec-49', title: 'كتاب التوبة', sectionNumber: 49 },
      { id: 'muslim-sec-51', title: 'كتاب الجنة وصفة نعيمها وأهلها', sectionNumber: 51 },
      { id: 'muslim-sec-53', title: 'كتاب الزهد والرقائق', sectionNumber: 53 },
    ],
  },
];

export const SHELVES: { id: ShelfId; title: string; subtitle: string }[] = [
  { id: 'tafsir', title: 'أمهات التفسير الكبرى', subtitle: 'ابن كثير، الطبري، خواطر الشعراوي، السعدي، والميسر' },
  { id: 'hadith', title: 'الصحاح والحديث الشريف', subtitle: 'صحيح البخاري، صحيح مسلم، رياض الصالحين، والأربعون النووية' },
  { id: 'fiqh_seerah', title: 'الفقه والأحكام والسيرة والأذكار', subtitle: 'زاد المعاد، الفقه الميسر، فقه السنة، الرحيق المختوم، الأذكار وحصن المسلم' },
  { id: 'tajweed', title: 'أحكام التجويد وعلوم القرآن', subtitle: 'قواعد التجويد الميسر مع أمثلة قرآنية صوتية تطبيقية' },
];

export const LIBRARY_BOOKS: BookMeta[] = [
  // 1. TAFSIR SHELF
  {
    id: 'tafsir-ibn-kathir',
    title: 'تفسير ابن كثير + صحيح ابن كثير',
    subtitle: 'تفسير القرآن العظيم بالمأثور',
    author: 'الإمام الحافظ عماد الدين ابن كثير',
    shelf: 'tafsir',
    volumesCount: 8,
    coverTheme: 'emerald',
    hasHumanAudio: false,
    sourceType: 'tafsir-api',
    tafsirEdition: 'ibn_kathir',
    description: 'من أعظم وأصح كتب التفسير بالمأثور، يفسر القرآن بالقرآن والسنة وأقوال الصحابة والتابعين مع بيان الصحيح والضعيف.',
    toc: buildQuranTafsirToc('ik'),
  },
  {
    id: 'tafsir-tabari',
    title: 'تفسير الطبري (جامع البيان)',
    subtitle: 'جامع البيان عن تأويل آي القرآن',
    author: 'الإمام محمد بن جرير الطبري',
    shelf: 'tafsir',
    volumesCount: 24,
    coverTheme: 'burgundy',
    hasHumanAudio: false,
    sourceType: 'tafsir-api',
    tafsirEdition: 'tabari',
    description: 'شيخ المفسرين وأم كتب التفسير، يجمع الروايات المسندة عن السلف ويوجه القراءات واللغة العربية بدقة علمية فريدة.',
    toc: buildQuranTafsirToc('tb'),
  },
  {
    id: 'tafsir-shaarawy',
    title: 'تفسير وخواطر الشيخ الشعراوي',
    subtitle: 'خواطر إيمانية مقروءة ومسموعة بصوته',
    author: 'فضيلة الشيخ محمد متولي الشعراوي',
    shelf: 'tafsir',
    volumesCount: 20,
    coverTheme: 'gold',
    hasHumanAudio: true,
    sourceType: 'tafsir-api',
    tafsirEdition: 'shaarawy',
    description: 'خواطر الشيخ الشعراوي حول معاني القرآن الكريم بأسلوبه البلاغي الميسر والعميق، مقروءة مع تلاوة وشرح صوتي هادئ.',
    toc: buildQuranTafsirToc('sh'),
  },
  {
    id: 'tafsir-saadi',
    title: 'تفسير السعدي',
    subtitle: 'تيسير الكريم الرحمن في تفسير كلام المنان',
    author: 'العلامة عبد الرحمن بن ناصر السعدي',
    shelf: 'tafsir',
    volumesCount: 1,
    coverTheme: 'teal',
    hasHumanAudio: false,
    sourceType: 'tafsir-api',
    tafsirEdition: 'saadi',
    description: 'تفسير سهل العبارة، عميق الفوائد الإيمانية والتربوية، يناسب طالب العلم والقارئ العام على حد سواء.',
    toc: buildQuranTafsirToc('sd'),
  },
  {
    id: 'tafsir-muyassar',
    title: 'التفسير الميسر',
    subtitle: 'بيان موجز ودقيق لمعاني الآيات',
    author: 'مجمع الملك فهد لطباعة المصحف الشريف',
    shelf: 'tafsir',
    volumesCount: 1,
    coverTheme: 'navy',
    hasHumanAudio: false,
    sourceType: 'tafsir-api',
    tafsirEdition: 'muyassar',
    description: 'تفسير مختصر وموثوق أعدته نخبة من علماء التفسير لفهم معاني الآيات بسرعة ووضوح تام.',
    toc: buildQuranTafsirToc('my'),
  },

  // 2. HADITH SHELF
  {
    id: 'sahih-bukhari',
    title: 'صحيح البخاري',
    subtitle: 'الجامع المسند الصحيح المختصر',
    author: 'الإمام محمد بن إسماعيل البخاري',
    shelf: 'hadith',
    volumesCount: 9,
    coverTheme: 'emerald',
    hasHumanAudio: false,
    sourceType: 'hadith-api',
    hadithSlug: 'ara-bukhari',
    description: 'أصح كتاب بعد كتاب الله تعالى، مفهرس بالكتب والأبواب الفقهية والحديثية مع التحميل الذكي أوفلاين.',
    toc: BUKHARI_TOC,
  },
  {
    id: 'sahih-muslim',
    title: 'صحيح مسلم',
    subtitle: 'المسند الصحيح المختصر بنقل العدل عن العدل',
    author: 'الإمام مسلم بن الحجاج النيسابوري',
    shelf: 'hadith',
    volumesCount: 5,
    coverTheme: 'navy',
    hasHumanAudio: false,
    sourceType: 'hadith-api',
    hadithSlug: 'ara-muslim',
    description: 'ثاني أصح كتب السنة النبوية المطهرة، يمتاز بحسن الترتيب وجمع طرق الحديث في موضع واحد.',
    toc: MUSLIM_TOC,
  },
  {
    id: 'riyad-salihin',
    title: 'رياض الصالحين',
    subtitle: 'من كلام سيد المرسلين — مقروء ومسموع',
    author: 'الإمام محيي الدين يحيى بن شرف النووي',
    shelf: 'hadith',
    volumesCount: 1,
    coverTheme: 'gold',
    hasHumanAudio: true,
    sourceType: 'curated',
    description: 'أشهر كتاب في الأحاديث التربوية والأخلاقية والآداب الإسلامية، مرتب على الأبواب مع شرح ميسر وقراءة صوتية هادئة.',
    toc: [
      {
        id: 'rs-vol-1',
        title: 'أبواب السلوك والأخلاق والعبادات',
        children: [
          { id: 'rs-ikhlas', title: 'باب الإخلاص وإحضار النية في جميع الأعمال' },
          { id: 'rs-tawbah', title: 'باب التوبة والاستغفار' },
          { id: 'rs-sabr', title: 'باب الصبر والرضا بقضاء الله' },
          { id: 'rs-sidq', title: 'باب الصدق ومكارم الأخلاق' },
          { id: 'rs-birr', title: 'باب بر الوالدين وصلة الأرحام' },
        ],
      },
    ],
  },
  {
    id: 'nawawi-40',
    title: 'الأربعون النووية مع الشرح',
    subtitle: 'جوامع الكلم وأصول الدين وشرحها الوافي',
    author: 'الإمام النووي',
    shelf: 'hadith',
    volumesCount: 1,
    coverTheme: 'teal',
    hasHumanAudio: false,
    sourceType: 'curated',
    hadithSlug: 'ara-nawawi',
    description: 'اثنان وأربعون حديثاً جامعة لقواعد الإسلام وأصوله، مع شرح واضح وفوائد علمية وعملية لكل حديث.',
    toc: [
      {
        id: 'nw-part-1',
        title: 'الأحاديث الجامعة مع الشرح والفوائد',
        children: [
          { id: 'nw-1-5', title: 'الأحاديث (1 - 5): النية، جبريل، أركان الإسلام، الخلق، البدعة' },
          { id: 'nw-6-10', title: 'الأحاديث (6 - 10): الحلال والحرام، النصيحة، الطيبات' },
          { id: 'nw-11-15', title: 'الأحاديث (11 - 15): الورع، حسن الإسلام، المحبة، الكلمة الطيبة' },
          { id: 'nw-16-20', title: 'الأحاديث (16 - 20): لا تغضب، الإحسان، التقوى، التوكل، الحياء' },
        ],
      },
    ],
  },

  // 3. FIQH, SEERAH & ADHKAR SHELF
  {
    id: 'zad-al-maad',
    title: 'زاد المعاد في هدي خير العباد',
    subtitle: 'هدي النبي ﷺ في العبادات والمعاملات والسيرة والطب',
    author: 'الإمام شمس الدين ابن قيم الجوزية',
    shelf: 'fiqh_seerah',
    volumesCount: 5,
    coverTheme: 'burgundy',
    hasHumanAudio: false,
    sourceType: 'curated',
    description: 'موسوعة فقهية وسيرية فريدة تعرض هدي النبي ﷺ العملي في كل شؤون الحياة والعبادة والأسرة والطب النبوي.',
    toc: [
      {
        id: 'zm-v1',
        title: 'المجلد الأول: هديه ﷺ في الطهارة والصلاة والجمعة',
        children: [
          { id: 'zm-taharah', title: 'فصل في هديه ﷺ في الوضوء والطهارة' },
          { id: 'zm-salah', title: 'فصل في هديه ﷺ في الصلاة والخشوع فيها' },
        ],
      },
      {
        id: 'zm-v2',
        title: 'المجلد الثاني: هديه ﷺ في الصيام والأذكار',
        children: [
          { id: 'zm-siyam', title: 'فصل في هديه ﷺ في صيام رمضان والقيام' },
          { id: 'zm-adhkar', title: 'فصل في هديه ﷺ في أذكار الصباح والمساء' },
        ],
      },
      {
        id: 'zm-v4',
        title: 'المجلد الرابع: الطب النبوي وحفظ الصحة',
        children: [
          { id: 'zm-tibb', title: 'فصل في قواعد الطب النبوي والعسل والحبة السوداء' },
        ],
      },
    ],
  },
  {
    id: 'fiqh-muyassar',
    title: 'الفقه الميسر في ضوء الكتاب والسنة',
    subtitle: 'الأحكام الفقهية الموثقة بأسلوب عصري واضح',
    author: 'نخبة من العلماء',
    shelf: 'fiqh_seerah',
    volumesCount: 1,
    coverTheme: 'emerald',
    hasHumanAudio: false,
    sourceType: 'curated',
    description: 'مرجع فقهي متكامل يغطي العبادات والمعاملات والأسرة بأدلتها من الكتاب والسنة بوضوح وإيجاز.',
    toc: [
      {
        id: 'fm-ibadat',
        title: 'قسم العبادات',
        children: [
          { id: 'fm-taharah', title: 'كتاب الطهارة (المياه، الوضوء، الغسل، التيمم)' },
          { id: 'fm-salah', title: 'كتاب الصلاة (الشروط، الأركان، الواجبات، السنن)' },
          { id: 'fm-zakah', title: 'كتاب الزكاة (النصاب، الأموال الزكوية، المصارف)' },
          { id: 'fm-siyam', title: 'كتاب الصيام (الأركان، المفطرات، الأعذار، الاعتكاف)' },
          { id: 'fm-hajj', title: 'كتاب الحج والعمرة (المواقيت، الأركان، المناسك)' },
        ],
      },
      {
        id: 'fm-muamalat',
        title: 'قسم المعاملات والأسرة',
        children: [
          { id: 'fm-muamalat-ch', title: 'كتاب المعاملات المالية والبيوع المعاصرة' },
          { id: 'fm-usrah', title: 'كتاب أحكام الأسرة والنكاح والنفقة' },
        ],
      },
    ],
  },
  {
    id: 'fiqh-sunnah',
    title: 'فقه السنة',
    subtitle: 'عرض ميسر للفقه الإسلامي المقارن بالدليل',
    author: 'الشيخ سيد سابق',
    shelf: 'fiqh_seerah',
    volumesCount: 3,
    coverTheme: 'amber',
    hasHumanAudio: false,
    sourceType: 'curated',
    description: 'من أوسع كتب الفقه المعاصر انتشاراً، يجمع بين سلاسة العبارة والاعتماد على الدليل الشرعي.',
    toc: [
      {
        id: 'fs-all',
        title: 'أبواب فقه السنة الرئيسية',
        children: [
          { id: 'fm-taharah', title: 'باب الطهارة والوضوء والغسل' },
          { id: 'fm-salah', title: 'باب الصلاة وصفتها وآدابها' },
          { id: 'fm-zakah', title: 'باب الزكاة والصدقات' },
          { id: 'fm-siyam', title: 'باب الصيام وأحكام رمضان' },
          { id: 'fm-hajj', title: 'باب الحج والعمرة' },
          { id: 'fm-muamalat-ch', title: 'باب المعاملات والبيوع' },
          { id: 'fm-usrah', title: 'باب الأسرة والزواج' },
        ],
      },
    ],
  },
  {
    id: 'mulakhas-fiqhi',
    title: 'الملخص الفقهي',
    subtitle: 'خلاصة المسائل الفقهية الميسرة للعبادات والمعاملات',
    author: 'الشيخ صالح بن فوزان الفوزان',
    shelf: 'fiqh_seerah',
    volumesCount: 2,
    coverTheme: 'navy',
    hasHumanAudio: false,
    sourceType: 'curated',
    description: 'ملخص فقهي متقن للمسائل اليومية التي يحتاجها المسلم في طهارته وصلاته وزكاته ومعاملاته.',
    toc: [
      {
        id: 'mf-all',
        title: 'أبواب الملخص الفقهي',
        children: [
          { id: 'fm-taharah', title: 'باب الطهارة' },
          { id: 'fm-salah', title: 'باب الصلاة' },
          { id: 'fm-zakah', title: 'باب الزكاة' },
          { id: 'fm-siyam', title: 'باب الصيام' },
          { id: 'fm-hajj', title: 'باب الحج' },
          { id: 'fm-muamalat-ch', title: 'باب المعاملات' },
          { id: 'fm-usrah', title: 'باب الأسرة' },
        ],
      },
    ],
  },
  {
    id: 'raheeq-makhtum',
    title: 'الرحيق المختوم',
    subtitle: 'بحث في السيرة النبوية — مقروء ومسموع',
    author: 'الشيخ صفي الرحمن المباركفوري',
    shelf: 'fiqh_seerah',
    volumesCount: 1,
    coverTheme: 'gold',
    hasHumanAudio: true,
    sourceType: 'curated',
    description: 'أشهر كتاب معاصر في السيرة النبوية الحائز على الجائزة الأولى عالمياً، بأسلوب أدبي شيّق وموثق.',
    toc: [
      {
        id: 'rm-all',
        title: 'محطات السيرة النبوية العطرة',
        children: [
          { id: 'rm-birth', title: 'المولد الشريف والنشأة النبوية وبعثة النور' },
          { id: 'rm-hijrah', title: 'الهجرة النبوية وبناء الدولة في المدينة' },
          { id: 'rm-badr', title: 'غزوة بدر الكبرى وأحد والأحزاب' },
          { id: 'rm-fath', title: 'فتح مكة وحجة الوداع والرفيق الأعلى' },
        ],
      },
    ],
  },
  {
    id: 'adhkar-nawawi',
    title: 'الأذكار للإمام النووي',
    subtitle: 'الأذكار المنتخبة من كلام سيد الأبرار ﷺ',
    author: 'الإمام النووي',
    shelf: 'fiqh_seerah',
    volumesCount: 1,
    coverTheme: 'teal',
    hasHumanAudio: false,
    sourceType: 'curated',
    description: 'أجمع كتاب في الأذكار والأدعية المأثورة عن النبي ﷺ في اليوم والليلة والمناسبات والأحوال.',
    toc: [
      {
        id: 'an-all',
        title: 'أبواب الأذكار اليومية',
        children: [
          { id: 'hm-morning', title: 'أذكار الصباح والمساء المأثورة' },
          { id: 'hm-sleep', title: 'أذكار النوم والاستيقاظ' },
          { id: 'hm-salah', title: 'الأذكار بعد السلام من الصلاة المفروضة' },
        ],
      },
    ],
  },
  {
    id: 'hisn-muslim',
    title: 'حصن المسلم',
    subtitle: 'من أذكار الكتاب والسنة',
    author: 'الشيخ سعيد بن وهف القحطاني',
    shelf: 'fiqh_seerah',
    volumesCount: 1,
    coverTheme: 'emerald',
    hasHumanAudio: false,
    sourceType: 'curated',
    description: 'كتيب الأذكار الأشهر والأكثر نفعاً في العالم الإسلامي، مرتب حسب مواقف اليوم والليلة.',
    toc: [
      {
        id: 'hm-all',
        title: 'أبواب حصن المسلم',
        children: [
          { id: 'hm-morning', title: 'أذكار الصباح والمساء' },
          { id: 'hm-sleep', title: 'أذكار النوم والاستيقاظ' },
          { id: 'hm-salah', title: 'أذكار الصلاة والمسجد' },
          { id: 'hm-distress', title: 'أدعية الهم والكرب والشفاء والاستخارة' },
        ],
      },
    ],
  },

  // 4. TAJWEED SHELF
  {
    id: 'tajweed-muyassar',
    title: 'أحكام التجويد الميسّر وعلوم القرآن',
    subtitle: 'شرح تطبيقي بأمثلة صوتية قرآنية واضحة',
    author: 'قسم علوم القرآن — ديوان الإسلام برو',
    shelf: 'tajweed',
    volumesCount: 1,
    coverTheme: 'gold',
    hasHumanAudio: true,
    sourceType: 'curated',
    description: 'دليل تفاعلي متكامل لأحكام النون الساكنة والتنوين والمدود والقلقلة ومخارج الحروف مع أمثلة قرآنية مسموعة بصوت الشيخ الحصري.',
    toc: [
      {
        id: 'tj-all',
        title: 'أبواب أحكام التجويد التطبيقية',
        children: [
          { id: 'tj-noon', title: 'أحكام النون الساكنة والتنوين (الإظهار، الإدغام، الإقلاب، الإخفاء)' },
          { id: 'tj-meem', title: 'أحكام الميم الساكنة والنون والميم المشددتين' },
          { id: 'tj-mudood', title: 'أحكام المدود (الطبيعي، المتصل، المنفصل، اللازم، العارض)' },
          { id: 'tj-qalqalah', title: 'أحكام القلقلة ومراتبها (قطب جد)' },
          { id: 'tj-makharij', title: 'مخارج الحروف العربية السبعة عشر وصفاتها' },
        ],
      },
    ],
  },
];

export function getBookById(bookId: string): BookMeta | undefined {
  return LIBRARY_BOOKS.find((b) => b.id === bookId);
}

export function flattenTocLeaves(nodes: TocNode[]): TocNode[] {
  const result: TocNode[] = [];
  for (const node of nodes) {
    if (node.children && node.children.length > 0) {
      result.push(...flattenTocLeaves(node.children));
    } else {
      result.push(node);
    }
  }
  return result;
}
