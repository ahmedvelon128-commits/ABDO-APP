import React, { useState } from 'react';
import {
  LectureData,
  SlideData,
  Subject,
  TermItem,
  ComparisonItem,
  FAQItem,
} from '../../types';
import { normalizeSlide, slugifyId } from '../../utils/catalogStore';
import { speakEnglish } from '../../utils/speech';
import { X, Plus, Trash2, Save, Volume2 } from 'lucide-react';

interface LectureEditorModalProps {
  mode: 'create_lecture' | 'edit_lecture' | 'add_slide' | 'edit_slide';
  subjects: Subject[];
  defaultSubjectId: string;
  existingLecture?: LectureData;
  existingSlide?: SlideData;
  onSaveLecture: (lecture: LectureData) => Promise<void>;
  onClose: () => void;
}

type EditorSection = 'basic' | 'explanations' | 'terms' | 'extras';

export const SlideEditorModal: React.FC<LectureEditorModalProps> = ({
  mode,
  subjects,
  defaultSubjectId,
  existingLecture,
  existingSlide,
  onSaveLecture,
  onClose,
}) => {
  const isLectureMode = mode === 'create_lecture' || mode === 'edit_lecture';
  const [activeSection, setActiveSection] = useState<EditorSection>('basic');

  const [subjectId, setSubjectId] = useState<string>(
    existingLecture?.subjectId || defaultSubjectId || subjects[0]?.id || 'economics'
  );
  const [lectureNumber, setLectureNumber] = useState<number>(
    existingLecture?.lectureNumber || 1
  );
  const [title, setTitle] = useState<string>(existingLecture?.title || '');
  const [titleAr, setTitleAr] = useState<string>(existingLecture?.titleAr || '');
  const [partInfo, setPartInfo] = useState<string>(
    existingLecture?.partInfo || 'سلايدات المحاضرة'
  );
  const [description, setDescription] = useState<string>(
    existingLecture?.description || ''
  );

  // Slide fields
  const nextSlideNum = existingSlide
    ? existingSlide.slideNumber
    : (existingLecture?.slides?.length || 0) + 1;

  const [slideNumber, setSlideNumber] = useState<number>(nextSlideNum);
  const [slideTitle, setSlideTitle] = useState<string>(existingSlide?.title || '');
  const [slideText, setSlideText] = useState<string>(existingSlide?.slideText || '');
  const [lecturerEn, setLecturerEn] = useState<string>(
    existingSlide?.lecturerExplanationEn || existingSlide?.lecturerExplanation || ''
  );
  const [lecturerAr, setLecturerAr] = useState<string>(
    existingSlide?.lecturerExplanationAr || ''
  );
  const [aiSummary, setAiSummary] = useState<string>(
    existingSlide?.aiExplanation?.summary || ''
  );
  const [figureExplanation, setFigureExplanation] = useState<string>(
    existingSlide?.figureExplanation || ''
  );

  const [translations, setTranslations] = useState<{ english: string; arabic: string }[]>(
    existingSlide?.sentenceTranslations?.length
      ? existingSlide.sentenceTranslations
      : [{ english: '', arabic: '' }]
  );

  const [aiPoints, setAiPoints] = useState<{ en: string; ar: string }[]>(() => {
    if (!existingSlide?.aiExplanation?.points?.length) return [{ en: '', ar: '' }];
    return existingSlide.aiExplanation.points.map((p) =>
      typeof p === 'string' ? { en: '', ar: p } : { en: p.en || '', ar: p.ar || '' }
    );
  });

  const [extraInfo, setExtraInfo] = useState<{ en: string; ar: string }[]>(() => {
    if (!existingSlide?.extraImportantInfo?.length) return [];
    return existingSlide.extraImportantInfo.map((p) =>
      typeof p === 'string' ? { en: '', ar: p } : { en: p.en || '', ar: p.ar || '' }
    );
  });

  const [terms, setTerms] = useState<TermItem[]>(
    existingSlide?.terminology?.length ? existingSlide.terminology : []
  );

  const [comparisons, setComparisons] = useState<ComparisonItem[]>(
    existingSlide?.comparisons?.length ? existingSlide.comparisons : []
  );

  const [faqs, setFaqs] = useState<FAQItem[]>(
    existingSlide?.faqs?.length ? existingSlide.faqs : []
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (isLectureMode) {
      if (!titleAr.trim() && !title.trim()) {
        setErrorMsg('من فضلك اكتب عنوان المحاضرة بالعربي أو بالإنجليزي.');
        setActiveSection('basic');
        return;
      }
    } else {
      if (!slideTitle.trim() && !slideText.trim()) {
        setErrorMsg('من فضلك اكتب عنوان السلايد أو النص الموجود في السلايد.');
        setActiveSection('basic');
        return;
      }
    }

    const builtSlide: SlideData | null =
      !isLectureMode || slideTitle.trim() || slideText.trim()
        ? normalizeSlide(
            {
              id: existingSlide?.id || Date.now(),
              slideNumber,
              title: slideTitle.trim() || `Slide ${slideNumber}`,
              slideText: slideText.trim() || slideTitle.trim(),
              sentenceTranslations: translations.filter(
                (t) => t.english.trim() || t.arabic.trim()
              ),
              lecturerExplanation: lecturerEn.trim() || lecturerAr.trim(),
              lecturerExplanationEn: lecturerEn.trim() || undefined,
              lecturerExplanationAr: lecturerAr.trim() || undefined,
              aiExplanation: {
                points: aiPoints.filter((p) => p.en.trim() || p.ar.trim()),
                summary: aiSummary.trim() || undefined,
              },
              extraImportantInfo: extraInfo.filter((p) => p.en.trim() || p.ar.trim()),
              terminology: terms.filter((t) => t.term.trim() || t.arabic.trim()),
              vocabulary: existingSlide?.vocabulary || [],
              comparisons: comparisons.filter(
                (c) => c.title.trim() && c.items.some((i) => i.concept.trim() || i.description.trim())
              ),
              faqs: faqs.filter(
                (f) => f.questionAr?.trim() || f.questionEn?.trim() || f.question.trim()
              ),
              mcqs: [],
              figureExplanation: figureExplanation.trim() || undefined,
            },
            slideNumber
          )
        : null;

    let finalLecture: LectureData;

    if (mode === 'create_lecture') {
      const safeTitleEn = title.trim() || titleAr.trim();
      const safeTitleAr = titleAr.trim() || title.trim();
      finalLecture = {
        id: slugifyId(`${subjectId}-lec-${lectureNumber}-${safeTitleEn}`, 'lec'),
        subjectId,
        lectureNumber: Math.max(1, Number(lectureNumber) || 1),
        title: safeTitleEn,
        titleAr: safeTitleAr,
        partInfo: partInfo.trim() || 'سلايدات المحاضرة',
        description:
          description.trim() || `شرح منظم ومفصل لمحاضرة ${safeTitleAr}.`,
        slides: builtSlide ? [builtSlide] : [],
      };
    } else if (mode === 'edit_lecture' && existingLecture) {
      finalLecture = {
        ...existingLecture,
        lectureNumber: Math.max(1, Number(lectureNumber) || 1),
        title: title.trim() || existingLecture.title,
        titleAr: titleAr.trim() || existingLecture.titleAr,
        partInfo: partInfo.trim() || existingLecture.partInfo,
        description: description.trim() || existingLecture.description,
      };
    } else if (mode === 'add_slide' && existingLecture && builtSlide) {
      const updatedSlides = [...existingLecture.slides, builtSlide].sort(
        (a, b) => a.slideNumber - b.slideNumber
      );
      finalLecture = {
        ...existingLecture,
        partInfo: `${updatedSlides.length} سلايدات متتابعة`,
        slides: updatedSlides,
      };
    } else if (mode === 'edit_slide' && existingLecture && existingSlide && builtSlide) {
      const updatedSlides = existingLecture.slides
        .map((s) =>
          s.slideNumber === existingSlide.slideNumber && s.id === existingSlide.id
            ? builtSlide
            : s
        )
        .sort((a, b) => a.slideNumber - b.slideNumber);
      finalLecture = {
        ...existingLecture,
        slides: updatedSlides,
      };
    } else {
      return;
    }

    setSaving(true);
    try {
      await onSaveLecture(finalLecture);
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'حدث خطأ أثناء الحفظ. حاول مرة أخرى.'
      );
    } finally {
      setSaving(false);
    }
  };

  const modalTitleMap: Record<typeof mode, string> = {
    create_lecture: 'إضافة محاضرة جديدة',
    edit_lecture: 'تعديل بيانات المحاضرة',
    add_slide: 'إضافة سلايد جديد للمحاضرة',
    edit_slide: `تعديل سلايد ${existingSlide?.slideNumber ?? ''}`,
  };

  const updateTermAt = (idx: number, patch: Partial<TermItem>) => {
    setTerms((prev) => prev.map((t, i) => (i === idx ? { ...t, ...patch } : t)));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <h2 className="text-lg font-extrabold text-slate-900">{modalTitleMap[mode]}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs (for slide editing / creation) */}
        {mode !== 'edit_lecture' && (
          <div className="px-5 sm:px-6 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
            {(
              [
                { id: 'basic', label: 'البيانات والنص والترجمة' },
                { id: 'explanations', label: 'الشرح والمعلومات الإضافية' },
                { id: 'terms', label: `المصطلحات (${terms.length})` },
                {
                  id: 'extras',
                  label: `المقارنات والأسئلة (${comparisons.length + faqs.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === tab.id
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
              {errorMsg}
            </div>
          )}

          {/* LECTURE METADATA */}
          {isLectureMode && activeSection === 'basic' && (
            <div className="space-y-4 pb-5 border-b border-slate-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    المادة الدراسية
                  </label>
                  <select
                    value={subjectId}
                    disabled={mode === 'edit_lecture'}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:bg-slate-100"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.nameAr} ({sub.nameEn})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رقم المحاضرة
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={lectureNumber}
                    onChange={(e) => setLectureNumber(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    عنوان المحاضرة بالعربي
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: العرض والطلب (المحاضرة 2)"
                    value={titleAr}
                    onChange={(e) => setTitleAr(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    عنوان المحاضرة بالإنجليزي
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="e.g., Supply and Demand"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    وصف الجزء / السلايدات
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: السلايدات من 1 إلى 6"
                    value={partInfo}
                    onChange={(e) => setPartInfo(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    نبذة مختصرة
                  </label>
                  <input
                    type="text"
                    placeholder="أهم المواضيع التي تغطيها المحاضرة"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SLIDE SECTION 1: BASIC + TRANSLATIONS */}
          {mode !== 'edit_lecture' && activeSection === 'basic' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    رقم السلايد
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={200}
                    value={slideNumber}
                    onChange={(e) => setSlideNumber(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    عنوان السلايد (إنجليزي + ترجمته بالعربي)
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: Opportunity Cost - تكلفة الفرصة البديلة"
                    value={slideTitle}
                    onChange={(e) => setSlideTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  النص الموجود في السلايد (بنفس ألفاظ ملف الدكتور)
                </label>
                <textarea
                  rows={4}
                  dir="auto"
                  placeholder="الصق النص الموجود في السلايد كما هو بدون حذف..."
                  value={slideText}
                  onChange={(e) => setSlideText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    ترجمة السلايد قطعة قطعة (الإنجليزي في سطر والعربي في سطر)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setTranslations([...translations, { english: '', arabic: '' }])
                    }
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    إضافة جملة
                  </button>
                </div>
                {translations.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <input
                      type="text"
                      dir="ltr"
                      placeholder="English sentence..."
                      value={item.english}
                      onChange={(e) => {
                        const next = [...translations];
                        next[idx] = { ...next[idx], english: e.target.value };
                        setTranslations(next);
                      }}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="الترجمة بالعربي..."
                        value={item.arabic}
                        onChange={(e) => {
                          const next = [...translations];
                          next[idx] = { ...next[idx], arabic: e.target.value };
                          setTranslations(next);
                        }}
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setTranslations(translations.filter((_, i) => i !== idx))
                        }
                        className="p-2 text-slate-400 hover:text-red-600"
                        title="حذف الجملة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SLIDE SECTION 2: EXPLANATIONS & EXTRA INFO */}
          {mode !== 'edit_lecture' && activeSection === 'explanations' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    شرح الدكتور (عربي)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="رسالة السلايد وشرحه بالعربي..."
                    value={lecturerAr}
                    onChange={(e) => setLecturerAr(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    شرح الدكتور (إنجليزي — اختياري)
                  </label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    placeholder="Lecturer's message in English..."
                    value={lecturerEn}
                    onChange={(e) => setLecturerEn(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    نقاط الشرح وتفكيك المحاضرة
                  </label>
                  <button
                    type="button"
                    onClick={() => setAiPoints([...aiPoints, { en: '', ar: '' }])}
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    إضافة نقطة شرح
                  </button>
                </div>
                {aiPoints.map((pt, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="English explanation point (optional)"
                        value={pt.en}
                        onChange={(e) => {
                          const next = [...aiPoints];
                          next[idx] = { ...next[idx], en: e.target.value };
                          setAiPoints(next);
                        }}
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setAiPoints(aiPoints.filter((_, i) => i !== idx))}
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="الشرح بالعربي في سطر مستقل..."
                      value={pt.ar}
                      onChange={(e) => {
                        const next = [...aiPoints];
                        next[idx] = { ...next[idx], ar: e.target.value };
                        setAiPoints(next);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  خلاصة السلايد (اختياري)
                </label>
                <input
                  type="text"
                  placeholder="الخلاصة النهائية للسلايد في جملة واحدة..."
                  value={aiSummary}
                  onChange={(e) => setAiSummary(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    معلومات إضافية مهمة للامتحان
                  </label>
                  <button
                    type="button"
                    onClick={() => setExtraInfo([...extraInfo, { en: '', ar: '' }])}
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    إضافة معلومة
                  </button>
                </div>
                {extraInfo.map((info, idx) => (
                  <div
                    key={idx}
                    className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="Extra info in English (optional)"
                        value={info.en}
                        onChange={(e) => {
                          const next = [...extraInfo];
                          next[idx] = { ...next[idx], en: e.target.value };
                          setExtraInfo(next);
                        }}
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setExtraInfo(extraInfo.filter((_, i) => i !== idx))
                        }
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="المعلومة بالعربي..."
                      value={info.ar}
                      onChange={(e) => {
                        const next = [...extraInfo];
                        next[idx] = { ...next[idx], ar: e.target.value };
                        setExtraInfo(next);
                      }}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  شرح الرسم التوضيحي / الشكل البياني (إن وجد)
                </label>
                <textarea
                  rows={2}
                  placeholder="اشرح الرسم أو المخطط الموجود في السلايد بالتفصيل..."
                  value={figureExplanation}
                  onChange={(e) => setFigureExplanation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          )}

          {/* SLIDE SECTION 3: TERMINOLOGY WITH SIMILAR WORDS + LIVE AUDIO TEST */}
          {mode !== 'edit_lecture' && activeSection === 'terms' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-600">
                  أضف المصطلحات مع ترجمتها ونطقها ومشابهاتها المترجمة.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setTerms([
                      ...terms,
                      {
                        term: '',
                        arabic: '',
                        phonetic: '',
                        pronunciationAr: '',
                        similarMeaningList: [],
                        similarFormList: [],
                      },
                    ])
                  }
                  className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  إضافة مصطلح جديد
                </button>
              </div>

              {terms.length === 0 && (
                <div className="p-8 text-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-500">
                  لا توجد مصطلحات بعد في هذا السلايد. اضغط "إضافة مصطلح جديد" للبدء.
                </div>
              )}

              {terms.map((t, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="Term (EN)"
                        value={t.term}
                        onChange={(e) => updateTermAt(idx, { term: e.target.value })}
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-semibold"
                      />
                      {t.term.trim() && (
                        <button
                          type="button"
                          onClick={() => speakEnglish(t.term)}
                          className="p-2 rounded-lg bg-white border border-slate-200 text-blue-700 hover:bg-blue-50 shrink-0"
                          title="تجربة النطق الصوتي"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="المعنى بالعربي"
                      value={t.arabic}
                      onChange={(e) => updateTermAt(idx, { arabic: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                    />
                    <input
                      type="text"
                      placeholder="النطق بالعربي (مثل: سكيرسيتي)"
                      value={t.pronunciationAr}
                      onChange={(e) =>
                        updateTermAt(idx, { pronunciationAr: e.target.value })
                      }
                      className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm"
                    />
                    <div className="flex items-center gap-1">
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="/IPA/"
                        value={t.phonetic}
                        onChange={(e) => updateTermAt(idx, { phonetic: e.target.value })}
                        className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setTerms(terms.filter((_, i) => i !== idx))}
                        className="p-2 text-slate-400 hover:text-red-600 shrink-0"
                        title="حذف المصطلح"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Similar in Meaning & Similar in Form */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                        <span>مشابهة في المعنى (مترجمة)</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateTermAt(idx, {
                              similarMeaningList: [
                                ...(t.similarMeaningList || []),
                                { word: '', translationAr: '' },
                              ],
                            })
                          }
                          className="text-blue-700 hover:underline"
                        >
                          + إضافة
                        </button>
                      </div>
                      {(t.similarMeaningList || []).map((sw, sIdx) => (
                        <div key={sIdx} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            dir="ltr"
                            placeholder="Word"
                            value={sw.word}
                            onChange={(e) => {
                              const list = [...(t.similarMeaningList || [])];
                              list[sIdx] = { ...list[sIdx], word: e.target.value };
                              updateTermAt(idx, { similarMeaningList: list });
                            }}
                            className="w-1/2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                          />
                          <input
                            type="text"
                            placeholder="ترجمتها"
                            value={sw.translationAr}
                            onChange={(e) => {
                              const list = [...(t.similarMeaningList || [])];
                              list[sIdx] = {
                                ...list[sIdx],
                                translationAr: e.target.value,
                              };
                              updateTermAt(idx, { similarMeaningList: list });
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const list = (t.similarMeaningList || []).filter(
                                (_, i) => i !== sIdx
                              );
                              updateTermAt(idx, { similarMeaningList: list });
                            }}
                            className="text-slate-400 hover:text-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                        <span>مشابهة في الشكل (مترجمة)</span>
                        <button
                          type="button"
                          onClick={() =>
                            updateTermAt(idx, {
                              similarFormList: [
                                ...(t.similarFormList || []),
                                { word: '', translationAr: '' },
                              ],
                            })
                          }
                          className="text-blue-700 hover:underline"
                        >
                          + إضافة
                        </button>
                      </div>
                      {(t.similarFormList || []).map((sw, sIdx) => (
                        <div key={sIdx} className="flex items-center gap-1.5">
                          <input
                            type="text"
                            dir="ltr"
                            placeholder="Word"
                            value={sw.word}
                            onChange={(e) => {
                              const list = [...(t.similarFormList || [])];
                              list[sIdx] = { ...list[sIdx], word: e.target.value };
                              updateTermAt(idx, { similarFormList: list });
                            }}
                            className="w-1/2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                          />
                          <input
                            type="text"
                            placeholder="ترجمتها"
                            value={sw.translationAr}
                            onChange={(e) => {
                              const list = [...(t.similarFormList || [])];
                              list[sIdx] = {
                                ...list[sIdx],
                                translationAr: e.target.value,
                              };
                              updateTermAt(idx, { similarFormList: list });
                            }}
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const list = (t.similarFormList || []).filter(
                                (_, i) => i !== sIdx
                              );
                              updateTermAt(idx, { similarFormList: list });
                            }}
                            className="text-slate-400 hover:text-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SLIDE SECTION 4: COMPARISONS & FAQS */}
          {mode !== 'edit_lecture' && activeSection === 'extras' && (
            <div className="space-y-6">
              {/* Comparisons */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    جداول المقارنات داخل السلايد
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setComparisons([
                        ...comparisons,
                        {
                          title: '',
                          items: [{ concept: '', description: '', example: '' }],
                        },
                      ])
                    }
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    إضافة مقارنة
                  </button>
                </div>

                {comparisons.map((comp, cIdx) => (
                  <div
                    key={cIdx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="عنوان المقارنة (مثال: الاقتصاد الجزئي مقابل الكلي)"
                        value={comp.title}
                        onChange={(e) => {
                          const next = [...comparisons];
                          next[cIdx] = { ...next[cIdx], title: e.target.value };
                          setComparisons(next);
                        }}
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm font-bold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setComparisons(comparisons.filter((_, i) => i !== cIdx))
                        }
                        className="p-2 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {comp.items.map((row, rIdx) => (
                      <div key={rIdx} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="المفهوم"
                          value={row.concept}
                          onChange={(e) => {
                            const next = [...comparisons];
                            const items = [...next[cIdx].items];
                            items[rIdx] = { ...items[rIdx], concept: e.target.value };
                            next[cIdx] = { ...next[cIdx], items };
                            setComparisons(next);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                        <input
                          type="text"
                          placeholder="الشرح / الوصف"
                          value={row.description}
                          onChange={(e) => {
                            const next = [...comparisons];
                            const items = [...next[cIdx].items];
                            items[rIdx] = { ...items[rIdx], description: e.target.value };
                            next[cIdx] = { ...next[cIdx], items };
                            setComparisons(next);
                          }}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                        />
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            placeholder="مثال (اختياري)"
                            value={row.example || ''}
                            onChange={(e) => {
                              const next = [...comparisons];
                              const items = [...next[cIdx].items];
                              items[rIdx] = { ...items[rIdx], example: e.target.value };
                              next[cIdx] = { ...next[cIdx], items };
                              setComparisons(next);
                            }}
                            className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...comparisons];
                              next[cIdx] = {
                                ...next[cIdx],
                                items: next[cIdx].items.filter((_, i) => i !== rIdx),
                              };
                              setComparisons(next);
                            }}
                            className="text-slate-400 hover:text-red-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        const next = [...comparisons];
                        next[cIdx] = {
                          ...next[cIdx],
                          items: [
                            ...next[cIdx].items,
                            { concept: '', description: '', example: '' },
                          ],
                        };
                        setComparisons(next);
                      }}
                      className="text-xs font-semibold text-blue-700 hover:underline"
                    >
                      + إضافة صف للمقارنة
                    </button>
                  </div>
                ))}
              </div>

              {/* FAQs */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">
                    أسئلة متوقعة في الامتحان وإجاباتها
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFaqs([
                        ...faqs,
                        {
                          question: '',
                          questionEn: '',
                          questionAr: '',
                          answer: '',
                          answerEn: '',
                          answerAr: '',
                        },
                      ])
                    }
                    className="text-xs font-bold text-blue-700 hover:text-blue-800 flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    إضافة سؤال وجواب
                  </button>
                </div>

                {faqs.map((faq, fIdx) => (
                  <div
                    key={fIdx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600">
                        سؤال #{fIdx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => setFaqs(faqs.filter((_, i) => i !== fIdx))}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="السؤال بالعربي"
                        value={faq.questionAr || faq.question}
                        onChange={(e) => {
                          const next = [...faqs];
                          next[fIdx] = {
                            ...next[fIdx],
                            questionAr: e.target.value,
                            question: e.target.value,
                          };
                          setFaqs(next);
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                      />
                      <input
                        type="text"
                        dir="ltr"
                        placeholder="Question in English (optional)"
                        value={faq.questionEn || ''}
                        onChange={(e) => {
                          const next = [...faqs];
                          next[fIdx] = { ...next[fIdx], questionEn: e.target.value };
                          setFaqs(next);
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <textarea
                        rows={2}
                        placeholder="الإجابة بالعربي"
                        value={faq.answerAr || faq.answer}
                        onChange={(e) => {
                          const next = [...faqs];
                          next[fIdx] = {
                            ...next[fIdx],
                            answerAr: e.target.value,
                            answer: e.target.value,
                          };
                          setFaqs(next);
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                      />
                      <textarea
                        rows={2}
                        dir="ltr"
                        placeholder="Answer in English (optional)"
                        value={faq.answerEn || ''}
                        onChange={(e) => {
                          const next = [...faqs];
                          next[fIdx] = { ...next[fIdx], answerEn: e.target.value };
                          setFaqs(next);
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Save className="w-4 h-4" />
              {saving ? 'جاري الحفظ...' : 'حفظ ونشر'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
