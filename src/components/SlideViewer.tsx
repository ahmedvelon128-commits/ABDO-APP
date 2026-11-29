import React, { useState } from 'react';
import { SlideData } from '../types';
import { speakEnglish } from '../utils/speech';
import {
  Volume2,
  ChevronRight,
  ChevronLeft,
  CheckCircle,
  HelpCircle,
  BookOpen,
  Languages,
  GraduationCap,
  Sparkles,
  Layers,
  ArrowRightLeft,
  Check,
  X,
  Copy,
} from 'lucide-react';

interface SlideViewerProps {
  slides: SlideData[];
  currentSlideIndex: number;
  onSelectSlide: (index: number) => void;
  subjectNameAr: string;
}

export const SlideViewer: React.FC<SlideViewerProps> = ({
  slides,
  currentSlideIndex,
  onSelectSlide,
  subjectNameAr,
}) => {
  const [activeTab, setActiveTab] = useState<'content' | 'vocab' | 'comparisons' | 'faq' | 'mcq'>('content');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, 'a' | 'b' | 'c' | 'd'>>({});
  const [showExplanations, setShowExplanations] = useState<Record<string, boolean>>({});
  const [copiedText, setCopiedText] = useState(false);

  const slide = slides[currentSlideIndex] || slides[0];

  const handleCopySlideText = () => {
    navigator.clipboard.writeText(slide.slideText);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handleSelectOption = (questionId: string, key: 'a' | 'b' | 'c' | 'd') => {
    setSelectedAnswers(prev => ({ ...prev, [questionId]: key }));
    setShowExplanations(prev => ({ ...prev, [questionId]: true }));
  };

  return (
    <div className="space-y-6">
      {/* Slide Navigator Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Slide Selector Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <span className="text-xs font-semibold text-slate-600 ml-2 shrink-0">الشريحة:</span>
          {slides.map((s, idx) => {
            const isCurrent = idx === currentSlideIndex;
            return (
              <button
                key={s.id}
                onClick={() => onSelectSlide(idx)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all shrink-0 flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <span>شريحة {s.slideNumber}</span>
                {s.figureExplanation && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                )}
              </button>
            );
          })}
        </div>

        {/* Prev / Next Buttons */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
          <button
            disabled={currentSlideIndex === 0}
            onClick={() => onSelectSlide(Math.max(0, currentSlideIndex - 1))}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-slate-700 transition-colors"
            title="الشريحة السابقة"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="text-xs font-mono font-medium text-slate-500 px-1">
            {currentSlideIndex + 1} / {slides.length}
          </span>
          <button
            disabled={currentSlideIndex === slides.length - 1}
            onClick={() => onSelectSlide(Math.min(slides.length - 1, currentSlideIndex + 1))}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-slate-700 transition-colors"
            title="الشريحة التالية"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Slide Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Slide Header Banner */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-blue-300 mb-1 font-medium">
              <span>{subjectNameAr}</span>
              <span aria-hidden="true">·</span>
              <span>المحاضرة 1</span>
              <span aria-hidden="true">·</span>
              <span>شريحة رقم {slide.slideNumber}</span>
            </div>
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-3">
              <span>{slide.title}</span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => speakEnglish(slide.slideText)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors backdrop-blur-xs"
              title="استمع لنطق نص الشريحة بالإنجليزية"
            >
              <Volume2 className="w-3.5 h-3.5 text-blue-300" />
              <span>استمع للنص (Audio)</span>
            </button>
            <button
              onClick={handleCopySlideText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors backdrop-blur-xs"
              title="نسخ نص السلايد"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedText ? 'تم النسخ!' : 'نسخ'}</span>
            </button>
          </div>
        </div>

        {/* Slide View Navigation Tabs */}
        <div className="border-b border-slate-200 px-6 bg-slate-50/70 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('content')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'content'
                ? 'border-blue-600 text-blue-700 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>نص الشريحة والشرح المفصل</span>
          </button>

          <button
            onClick={() => setActiveTab('vocab')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'vocab'
                ? 'border-blue-600 text-blue-700 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>المصطلحات والمفردات ({slide.terminology.length + slide.vocabulary.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('comparisons')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'comparisons'
                ? 'border-blue-600 text-blue-700 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            <span>المقارنات والفروق ({slide.comparisons.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('faq')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'faq'
                ? 'border-blue-600 text-blue-700 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>الأسئلة الشائعة FAQ ({slide.faqs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('mcq')}
            className={`py-3 px-3 text-xs font-bold border-b-2 transition-all flex items-center gap-1.5 shrink-0 ${
              activeTab === 'mcq'
                ? 'border-blue-600 text-blue-700 bg-white shadow-2xs rounded-t-lg'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>اختبر نفسك MCQ ({slide.mcqs.length})</span>
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 md:p-8 space-y-8">
          {/* TAB 1: SLIDE CONTENT & DETAILED EXPLANATION */}
          {activeTab === 'content' && (
            <div className="space-y-8">
              {/* 1. ORIGINAL SLIDE TEXT BOX */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    نص السلايد كما ورد بالإنجليزية (Doctor's Slide Text):
                  </span>
                  <button
                    onClick={() => speakEnglish(slide.slideText)}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>نطق العبارة</span>
                  </button>
                </div>
                <div className="p-5 rounded-xl bg-slate-900 text-slate-100 font-sans text-sm md:text-base leading-relaxed border border-slate-800 shadow-inner whitespace-pre-line dir-ltr text-left">
                  {slide.slideText}
                </div>
              </div>

              {/* 2. FIGURE / ILLUSTRATION EXPLANATION (IF PRESENT) */}
              {slide.figureExplanation && (
                <div className="p-5 rounded-xl bg-amber-50/80 border border-amber-200">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-800 mb-2">
                    <Sparkles className="w-4 h-4" />
                    <span>تفكيك وشرح الرسمة الكرتونية (Figure Explained as Text)</span>
                  </div>
                  <p className="text-xs md:text-sm text-amber-950 leading-relaxed whitespace-pre-line">
                    {slide.figureExplanation}
                  </p>
                </div>
              )}

              {/* 3. SENTENCE-BY-SENTENCE TRANSLATION */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <Languages className="w-4 h-4 text-blue-600" />
                  <span>الترجمة الحرفية والمفهوم جملة بجملة:</span>
                </h3>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden bg-slate-50/40">
                  {slide.sentenceTranslations.map((st, i) => (
                    <div key={i} className="p-4 hover:bg-white transition-colors grid grid-cols-1 md:grid-cols-2 gap-3 items-center">
                      <div className="dir-ltr text-left font-sans text-xs md:text-sm font-medium text-slate-800 flex items-center gap-2">
                        <button
                          onClick={() => speakEnglish(st.english)}
                          className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-slate-100 shrink-0"
                          title="استمع"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <span>"{st.english}"</span>
                      </div>
                      <div className="text-xs md:text-sm text-slate-700 font-medium">
                        = "{st.arabic}"
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. DOCTOR'S EXPLANATION / CORE MESSAGE */}
              <div className="p-5 rounded-xl bg-blue-50/80 border border-blue-200/80">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-800 mb-2">
                  <GraduationCap className="w-4 h-4 text-blue-700" />
                  <span>شرح الدكتور ورسالة السلايد (The Message of the Slide & Exam Focus):</span>
                </div>
                <p className="text-xs md:text-sm text-blue-950 leading-relaxed font-medium">
                  {slide.lecturerExplanation}
                </p>
              </div>

              {/* 5. DETAILED AI EXPLANATION */}
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-800 mb-3">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>الشرح المفصل وتفكيك الكلمات والمستويات (Detailed Breakdown):</span>
                </div>
                <ul className="space-y-2.5">
                  {slide.aiExplanation.points.map((pt, i) => {
                    const text = typeof pt === 'string' ? pt : `${pt.en ? pt.en + ' | ' : ''}${pt.ar}`;
                    return (
                      <li key={i} className="flex items-start gap-2.5 text-xs md:text-sm text-slate-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0"></span>
                        <span>{text}</span>
                      </li>
                    );
                  })}
                </ul>
                {slide.aiExplanation.summary && (
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-indigo-900 font-semibold bg-indigo-50/50 p-2.5 rounded-lg">
                    💡 خلاصة المذاكرة: {slide.aiExplanation.summary}
                  </div>
                )}
              </div>

              {/* 6. EXTRA IMPORTANT INFORMATION & HISTORICAL CONTEXT */}
              {slide.extraImportantInfo && slide.extraImportantInfo.length > 0 && (
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-700 mb-3">
                    <Layers className="w-4 h-4 text-amber-600" />
                    <span>معلومات إضافية مهمة ومصادر وتاريخ علم الاقتصاد:</span>
                  </div>
                  <ul className="space-y-2 text-xs md:text-sm text-slate-600">
                    {slide.extraImportantInfo.map((info, i) => {
                      const text = typeof info === 'string' ? info : `${info.en ? info.en + ' | ' : ''}${info.ar}`;
                      return (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-amber-500 font-bold shrink-0">•</span>
                          <span>{text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* 7. CHECKLIST & ADDITIONAL DETAILS */}
              {slide.additionalDetails && (
                <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2.5 font-medium">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block mb-0.5">توجيه الدكتور للمذاكرة والمراجعة:</span>
                    <p>{slide.additionalDetails}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TERMINOLOGY & VOCABULARY */}
          {activeTab === 'vocab' && (
            <div className="space-y-8">
              {/* Terminology Section */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  <span>المصطلحات الاقتصادية الأساسية (New Terminology):</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {slide.terminology.map((t, i) => (
                    <div
                      key={i}
                      className="p-5 rounded-xl border border-slate-200 bg-white hover:border-blue-300 transition-all shadow-2xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-base text-slate-900 dir-ltr text-left">
                              {t.term}
                            </span>
                            <button
                              onClick={() => speakEnglish(t.term)}
                              className="p-1 rounded text-slate-400 hover:text-blue-600 hover:bg-slate-100"
                              title="استمع للنطق"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                          <span className="text-xs font-mono text-slate-500 dir-ltr text-left block">
                            {t.phonetic} = {t.pronunciationAr}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md">
                          {t.arabic}
                        </span>
                      </div>

                      {t.note && (
                        <p className="text-xs text-slate-600 font-medium bg-slate-50 p-2 rounded border border-slate-100">
                          📌 {t.note}
                        </p>
                      )}

                      <div className="pt-2 border-t border-slate-100 space-y-1 text-xs text-slate-500">
                        {t.similarMeaning && (
                          <div>
                            <span className="font-semibold text-slate-700">كلمات مرادفة في المعنى: </span>
                            <span className="dir-ltr text-left inline-block">{t.similarMeaning}</span>
                          </div>
                        )}
                        {t.similarForm && (
                          <div>
                            <span className="font-semibold text-slate-700">مشتقات الكلمة بالإنجليزية: </span>
                            <span className="dir-ltr text-left inline-block font-mono text-[11px]">{t.similarForm}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Vocabulary Section */}
              {slide.vocabulary.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Languages className="w-4 h-4 text-emerald-600" />
                    <span>مفردات لغوية إضافية في الشريحة (New Vocabulary):</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {slide.vocabulary.map((v, i) => (
                      <div key={i} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60 text-xs space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 text-sm dir-ltr">{v.term}</span>
                            <button
                              onClick={() => speakEnglish(v.term)}
                              className="text-slate-400 hover:text-emerald-600"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            {v.arabic}
                          </span>
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 dir-ltr">
                          {v.phonetic} = {v.pronunciationAr}
                        </div>
                        {v.similarMeaning && (
                          <div className="text-[11px] text-slate-600">
                            <span className="font-medium">المرادف:</span> {v.similarMeaning}
                          </div>
                        )}
                        {v.similarForm && (
                          <div className="text-[11px] text-slate-500 font-mono">
                            <span className="font-medium">الشكل:</span> {v.similarForm}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: KEY DIFFERENCES & COMPARISONS */}
          {activeTab === 'comparisons' && (
            <div className="space-y-6">
              {slide.comparisons.map((cmp, idx) => (
                <div key={idx} className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <ArrowRightLeft className="w-4 h-4 text-blue-600" />
                    <span>{cmp.title}</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {cmp.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-2">
                        <div className="font-bold text-sm text-blue-800">
                          {item.concept}
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {item.description}
                        </p>
                        {item.example && (
                          <div className="text-[11px] text-slate-500 font-mono bg-white p-2 rounded border border-slate-100 dir-ltr text-left">
                            <span className="font-sans text-slate-700 font-bold">Example: </span>
                            {item.example}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: FAQS */}
          {activeTab === 'faq' && (
            <div className="space-y-4">
              {slide.faqs.map((faq, idx) => (
                <div key={idx} className="p-5 rounded-xl border border-slate-200 bg-white space-y-2">
                  <div className="flex items-start gap-2.5 font-bold text-sm text-slate-900">
                    <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>س: {faq.question}</span>
                  </div>
                  <div className="pr-6 text-xs md:text-sm text-slate-700 leading-relaxed bg-blue-50/50 p-3 rounded-lg border border-blue-100">
                    <span className="font-bold text-blue-900 block mb-1">ج / رسالة المحاضر:</span>
                    <p>{faq.answer}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 5: MCQS */}
          {activeTab === 'mcq' && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
                <span>
                  أجب عن الأسئلة التالية المذكورة في ملف المحاضرة وتحقق من فهمك الفوري لمحتوى الشريحة.
                </span>
                <span className="font-bold font-mono">
                  {Object.keys(selectedAnswers).length} / {slide.mcqs.length} مجاب
                </span>
              </div>

              {slide.mcqs.map((mcq, qIdx) => {
                const selected = selectedAnswers[mcq.id];
                const isAnswered = selected !== undefined;
                const isCorrect = selected === mcq.correctAnswer;

                return (
                  <div key={mcq.id} className="p-6 rounded-xl border border-slate-200 bg-white space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-bold text-sm md:text-base text-slate-900 flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-mono shrink-0">
                          {qIdx + 1}
                        </span>
                        <span>{mcq.question}</span>
                      </h4>
                      {isAnswered && (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                            isCorrect
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {isCorrect ? (
                            <>
                              <Check className="w-3.5 h-3.5" /> إجابة صحيحة
                            </>
                          ) : (
                            <>
                              <X className="w-3.5 h-3.5" /> إجابة خاطئة
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    {/* Options */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {mcq.options.map((opt) => {
                        const isThisSelected = selected === opt.key;
                        const isThisCorrect = opt.key === mcq.correctAnswer;

                        let btnClasses =
                          'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700';

                        if (isAnswered) {
                          if (isThisCorrect) {
                            btnClasses =
                              'border-emerald-500 bg-emerald-50/80 text-emerald-950 font-bold ring-1 ring-emerald-500';
                          } else if (isThisSelected) {
                            btnClasses =
                              'border-rose-400 bg-rose-50 text-rose-950 ring-1 ring-rose-400';
                          } else {
                            btnClasses = 'border-slate-200 opacity-60 text-slate-400';
                          }
                        }

                        return (
                          <button
                            key={opt.key}
                            disabled={isAnswered}
                            onClick={() => handleSelectOption(mcq.id, opt.key)}
                            className={`p-3 rounded-lg border text-xs md:text-sm text-right transition-all flex items-center justify-between ${btnClasses}`}
                          >
                            <span className="flex items-center gap-2">
                              <span className="w-5 h-5 rounded-md bg-slate-200/60 font-mono text-slate-700 flex items-center justify-center text-xs uppercase font-bold shrink-0">
                                {opt.key}
                              </span>
                              <span>{opt.text}</span>
                            </span>
                            {isAnswered && isThisCorrect && (
                              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    {showExplanations[mcq.id] && (
                      <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs leading-relaxed space-y-1">
                        <span className="font-bold text-slate-800 block">
                          الشرح والتفسير النموذجي:
                        </span>
                        <p className="text-slate-700">{mcq.explanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
