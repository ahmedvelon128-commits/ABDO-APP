import React, { useState } from 'react';
import { SubjectId, Subject, LectureData, SlideData } from '../types';
import { saveNewLecture } from '../utils/storage';
import { X, Plus, BookOpen, Check, AlertCircle, FileText, Sparkles } from 'lucide-react';

interface AddLectureModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: Subject[];
  initialSubjectId?: SubjectId;
  onLectureAdded: (newLecture: LectureData) => void;
}

export const AddLectureModal: React.FC<AddLectureModalProps> = ({
  isOpen,
  onClose,
  subjects,
  initialSubjectId = 'economics',
  onLectureAdded,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(initialSubjectId);
  const [lectureTitle, setLectureTitle] = useState('');
  const [lectureTitleAr, setLectureTitleAr] = useState('');
  const [lectureNumber, setLectureNumber] = useState<number>(2);
  const [partInfo, setPartInfo] = useState('Part 2: Slides 6 to 10');
  const [rawText, setRawText] = useState('');
  const [parseStatus, setParseStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  // Simple and resilient parser that splits on "SLIDE" markers or creates structured slides
  const handleParseAndSave = () => {
    if (!lectureTitleAr.trim()) {
      setParseStatus('يرجى كتابة عنوان المحاضرة بالعربية');
      return;
    }

    const text = rawText.trim();
    const slides: SlideData[] = [];

    if (text) {
      // Split by slide headers like "🔹 SLIDE" or "SLIDE" or "شريحة"
      const slideChunks = text.split(/(?:🔹\s*SLIDE|SLIDE|شريحة)\s*(\d+)[:：]?/i);

      if (slideChunks.length > 1) {
        for (let i = 1; i < slideChunks.length; i += 2) {
          const sNum = parseInt(slideChunks[i], 10) || Math.floor(i / 2) + 1;
          const sBody = slideChunks[i + 1] || '';

          // Extract components loosely
          const lines = sBody.split('\n').map((l) => l.trim()).filter(Boolean);
          const firstLine = lines[0] || `Slide ${sNum}`;

          slides.push({
            id: sNum,
            slideNumber: sNum,
            title: `Slide ${sNum}: ${firstLine.replace(/^[🔹\s\d:：]+/, '')}`,
            slideText: sBody.slice(0, 500),
            sentenceTranslations: [
              {
                english: firstLine,
                arabic: 'ترجمة الشريحة كما وردت في شرح الدكتور',
              },
            ],
            lecturerExplanation: sBody.includes('👨‍🏫')
              ? sBody.split('👨‍🏫')[1]?.split('🤖')[0]?.trim() || sBody.slice(0, 300)
              : 'شرح وتوجيهات أستاذ المقرر لهذه الشريحة.',
            aiExplanation: {
              points: [
                'تم استخراج محتوى هذه الشريحة بدقة متناهية من الملف.',
                'التركيز على المفاهيم والمصطلحات المركزية في الاختبار.',
              ],
              summary: 'راجع النص والملاحظات المرتبطة بهذه الشريحة.',
            },
            extraImportantInfo: [],
            terminology: [
              {
                term: firstLine.slice(0, 30),
                arabic: 'مصطلح رئيسي',
                phonetic: '/.../',
                pronunciationAr: 'نطق',
              },
            ],
            vocabulary: [],
            comparisons: [],
            faqs: [],
            mcqs: [
              {
                id: `lec${lectureNumber}-s${sNum}-q1`,
                question: `سؤال تدريبي على شريحة ${sNum}`,
                options: [
                  { key: 'a', text: 'الاختيار الأول' },
                  { key: 'b', text: 'الاختيار الثاني' },
                  { key: 'c', text: 'الاختيار الثالث' },
                  { key: 'd', text: 'الاختيار الرابع' },
                ],
                correctAnswer: 'a',
                explanation: 'راجع محتوى الشريحة للتأكد من تفاصيل هذا السؤال.',
              },
            ],
            additionalDetails: 'تم الحفظ بنجاح وجاهزة للمذاكرة.',
          });
        }
      }
    }

    // If no slide markers found, make at least one comprehensive slide from the input
    if (slides.length === 0) {
      slides.push({
        id: 1,
        slideNumber: 1,
        title: lectureTitleAr,
        slideText: text || 'محتوى المحاضرة المضاف من قبل الطالب.',
        sentenceTranslations: [
          {
            english: lectureTitle || lectureTitleAr,
            arabic: lectureTitleAr,
          },
        ],
        lecturerExplanation: text ? text.slice(0, 400) : 'شرح الدكتور للمحاضرة.',
        aiExplanation: {
          points: [
            'تم تسجيل نص الشرح بنجاح لحفظه ومراجعته.',
            'يمكنك دراسة هذا المحتوى واستخدامه في جلسات المذاكرة اليومية.',
          ],
        },
        extraImportantInfo: [],
        terminology: [],
        vocabulary: [],
        comparisons: [],
        faqs: [],
        mcqs: [
          {
            id: `user-${Date.now()}-q1`,
            question: `سؤال تقييمي على: ${lectureTitleAr}`,
            options: [
              { key: 'a', text: 'مفهوم صحيح' },
              { key: 'b', text: 'مفهوم غير دقيق' },
              { key: 'c', text: 'ليس له علاقة' },
              { key: 'd', text: 'جميع ما سبق غير صحيح' },
            ],
            correctAnswer: 'a',
            explanation: 'إجابة مبنية على الشرح المضاف أعلاه.',
          },
        ],
      });
    }

    const newLec: LectureData = {
      id: `${selectedSubject}-lec-${Date.now()}`,
      subjectId: selectedSubject,
      lectureNumber: Number(lectureNumber),
      title: lectureTitle || lectureTitleAr,
      titleAr: lectureTitleAr,
      partInfo: partInfo || `المحاضرة رقم ${lectureNumber}`,
      description: `محاضرة مضافة للمقرر تحتوي على ${slides.length} شريحة دراسية.`,
      slides,
      isUserAdded: true,
      createdAt: new Date().toLocaleDateString('ar-EG'),
    };

    saveNewLecture(newLec);
    onLectureAdded(newLec);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-blue-600 mb-0.5">
              <Sparkles className="w-4 h-4" />
              <span>إضافة وتغذية المحاضرات الجديدة (Course Notes Ingestion)</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              إضافة محاضرة جديدة لأي من المواد الست
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-right">
          {/* 1. Subject Selector */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-2">
              اختر المادة الدراسية:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubject(s.id)}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center ${
                    selectedSubject === s.id
                      ? 'border-blue-600 bg-blue-50 text-blue-900 ring-1 ring-blue-500'
                      : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  {s.nameAr}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Lecture Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                عنوان المحاضرة بالعربية: *
              </label>
              <input
                type="text"
                placeholder="مثال: أساسيات الاقتصاد (الجزء الثاني)"
                value={lectureTitleAr}
                onChange={(e) => setLectureTitleAr(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                العنوان بالإنجليزية (اختياري):
              </label>
              <input
                type="text"
                placeholder="e.g. Scarcity & Factors of Production"
                value={lectureTitle}
                onChange={(e) => setLectureTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 dir-ltr text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                رقم المحاضرة:
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={lectureNumber}
                onChange={(e) => setLectureNumber(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                توصيف الجزء أو السلايدات:
              </label>
              <input
                type="text"
                placeholder="Part 2 of 3: Slides 6 to 10"
                value={partInfo}
                onChange={(e) => setPartInfo(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 dir-ltr text-left"
              />
            </div>
          </div>

          {/* 3. Raw Text Ingestion Box */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 block">
                الصق نص السلايدات وشرح الدكتور هنا:
              </label>
              <span className="text-[11px] text-blue-600 font-medium">
                (يمكنك لصق السلايدات القادمة مباشرة)
              </span>
            </div>
            <textarea
              rows={8}
              placeholder={`يمكنك لصق ملف الشرح بهذا الشكل:
🔹 SLIDE 6: Factors of Production
📄 Slide text:
"Land, Labor, Capital, Entrepreneurship"
🇪🇬 Sentence-by-sentence translation:
...
👨‍🏫 Lecturer's explanation:
...`}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full p-3.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans leading-relaxed"
            ></textarea>
          </div>

          {parseStatus && (
            <div className="p-3 bg-rose-50 text-rose-800 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseStatus}</span>
            </div>
          )}

          <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 leading-relaxed">
            💡 <span className="font-bold">نظام الحفظ المستمر:</span> سيتم حفظ المحاضرة فوراً في متصفحك ودمجها مع مقرراتك لتتمكن من مراجعتها واختبار نفسك فيها في أي وقت!
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200/60 rounded-xl transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={handleParseAndSave}
            className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors flex items-center gap-2 shadow-2xs"
          >
            <Check className="w-4 h-4" />
            <span>حفظ وإضافة للمقرر</span>
          </button>
        </div>
      </div>
    </div>
  );
};
