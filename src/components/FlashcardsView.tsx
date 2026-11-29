import React, { useState, useMemo } from 'react';
import { SlideData } from '../types';
import { speakEnglish } from '../utils/speech';
import { getFlashcardMastery, saveFlashcardMastery } from '../utils/storage';
import {
  Volume2,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';

interface FlashcardsViewProps {
  slides: SlideData[];
}

interface CardItem {
  key: string;
  term: string;
  arabic: string;
  phonetic: string;
  pronunciationAr: string;
  similarMeaning?: string;
  similarForm?: string;
  note?: string;
  slideNumber: number;
  category: 'مصطلح اقتصادي' | 'مفردة لغوية';
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({ slides }) => {
  // Aggregate all terms and vocabulary
  const allCards = useMemo(() => {
    const list: CardItem[] = [];

    slides.forEach((s) => {
      s.terminology.forEach((t) => {
        list.push({
          key: `term-${s.slideNumber}-${t.term}`,
          term: t.term,
          arabic: t.arabic,
          phonetic: t.phonetic,
          pronunciationAr: t.pronunciationAr,
          similarMeaning: t.similarMeaning,
          similarForm: t.similarForm,
          note: t.note,
          slideNumber: s.slideNumber,
          category: 'مصطلح اقتصادي',
        });
      });

      s.vocabulary.forEach((v) => {
        list.push({
          key: `vocab-${s.slideNumber}-${v.term}`,
          term: v.term,
          arabic: v.arabic,
          phonetic: v.phonetic,
          pronunciationAr: v.pronunciationAr,
          similarMeaning: v.similarMeaning,
          similarForm: v.similarForm,
          note: v.note,
          slideNumber: s.slideNumber,
          category: 'مفردة لغوية',
        });
      });
    });

    return list;
  }, [slides]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [filter, setFilter] = useState<'all' | 'review' | 'mastered'>('all');
  const [mastery, setMastery] = useState<Record<string, 'mastered' | 'review'>>(() =>
    getFlashcardMastery()
  );

  const filteredCards = useMemo(() => {
    if (filter === 'all') return allCards;
    return allCards.filter((card) => {
      const status = mastery[card.key];
      return filter === 'mastered' ? status === 'mastered' : status === 'review';
    });
  }, [allCards, filter, mastery]);

  const safeIndex = Math.min(currentIndex, Math.max(0, filteredCards.length - 1));
  const currentCard = filteredCards[safeIndex];

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1 < filteredCards.length ? prev + 1 : 0));
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 >= 0 ? prev - 1 : filteredCards.length - 1));
  };

  const handleSetStatus = (cardKey: string, status: 'mastered' | 'review') => {
    saveFlashcardMastery(cardKey, status);
    setMastery((prev) => ({ ...prev, [cardKey]: status }));
    handleNext();
  };

  const masteredCount = allCards.filter((c) => mastery[c.key] === 'mastered').length;
  const reviewCount = allCards.filter((c) => mastery[c.key] === 'review').length;
  const masteryPercentage = allCards.length ? Math.round((masteredCount / allCards.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Controls & Metrics */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
            <Sparkles className="w-4 h-4" />
            <span>نظام الاسترجاع السريع وبطاقات الذاكرة (Active Recall & Spaced Repetition)</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            بطاقات حفظ المصطلحات والمفردات مع النطق الصوتي
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            اضغط على البطاقة لقلبها، واستمع للنطق السليم بالإنجليزية، وحدد مدى إتقانك لكل مصطلح.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl self-start md:self-auto">
          <button
            onClick={() => {
              setFilter('all');
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            الكل ({allCards.length})
          </button>
          <button
            onClick={() => {
              setFilter('review');
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              filter === 'review'
                ? 'bg-white text-rose-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            يحتاج مراجعة ({reviewCount})
          </button>
          <button
            onClick={() => {
              setFilter('mastered');
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
              filter === 'mastered'
                ? 'bg-white text-emerald-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            متقن ({masteredCount})
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-4">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-slate-700">نسبة الإتقان العامة للمحاضرة</span>
          <span className="font-mono font-bold text-blue-600">
            {masteredCount} من {allCards.length} مصطلح ({masteryPercentage}%)
          </span>
        </div>
        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${masteryPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* FLASHCARD INTERACTION CONTAINER */}
      {filteredCards.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-800">لا توجد بطاقات في هذا التصنيف حالياً</h4>
          <p className="text-xs text-slate-500 mt-1">اختر "الكل" لعرض جميع بطاقات المحاضرة.</p>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Card Frame */}
          <div
            onClick={handleFlip}
            className="cursor-pointer min-h-[340px] rounded-3xl bg-white border-2 border-slate-200 hover:border-blue-300 transition-all shadow-sm p-8 flex flex-col justify-between select-none relative overflow-hidden"
          >
            {/* Top Card Bar */}
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                {currentCard.category} · شريحة {currentCard.slideNumber}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-slate-500">
                  {safeIndex + 1} / {filteredCards.length}
                </span>
                <span className="text-slate-400">
                  <RotateCw className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Front or Back View */}
            {!isFlipped ? (
              /* FRONT: English term + Phonetic */
              <div className="my-auto text-center space-y-4">
                <div className="inline-flex items-center gap-3">
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight font-sans dir-ltr">
                    {currentCard.term}
                  </h2>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(currentCard.term);
                    }}
                    className="p-2.5 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                    title="استمع للنطق بالإنجليزية"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
                <div className="font-mono text-sm text-slate-500 dir-ltr">
                  {currentCard.phonetic}
                </div>
                <div className="text-xs text-slate-400 font-sans">
                  نطق تقريبي: <span className="font-bold text-slate-700">{currentCard.pronunciationAr}</span>
                </div>
                <p className="text-xs text-blue-600 pt-4 font-medium">
                  اضغط على البطاقة لرؤية الترجمة والمعنى وشرح الدكتور ⤾
                </p>
              </div>
            ) : (
              /* BACK: Arabic Translation + Meaning + Derivatives */
              <div className="my-auto space-y-4 text-right">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-2xl font-bold text-blue-800">
                    {currentCard.arabic}
                  </h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(currentCard.term);
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-50"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                {currentCard.note && (
                  <div className="text-xs text-slate-700 font-medium bg-blue-50/70 p-3 rounded-xl border border-blue-100">
                    💡 <span className="font-bold">توضيح المحاضرة: </span>
                    {currentCard.note}
                  </div>
                )}

                <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                  {currentCard.similarMeaning && (
                    <div>
                      <span className="font-bold text-slate-700">مرادفات المعنى: </span>
                      <span className="dir-ltr text-left inline-block">{currentCard.similarMeaning}</span>
                    </div>
                  )}
                  {currentCard.similarForm && (
                    <div>
                      <span className="font-bold text-slate-700">مشتقات الكلمة: </span>
                      <span className="dir-ltr text-left inline-block font-mono text-[11px] text-slate-500">
                        {currentCard.similarForm}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Bottom Status Indicator */}
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400">
                {mastery[currentCard.key] === 'mastered' ? (
                  <span className="text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> مسجلة كـ "متقن"
                  </span>
                ) : mastery[currentCard.key] === 'review' ? (
                  <span className="text-rose-600 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> مسجلة كـ "يحتاج مراجعة"
                  </span>
                ) : (
                  <span>لم يتم التقييم بعد</span>
                )}
              </span>
              <span className="text-slate-400 text-[11px]">انقر لقلب البطاقة</span>
            </div>
          </div>

          {/* Action Decision Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleSetStatus(currentCard.key, 'review')}
              className="py-3 px-4 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-800 text-xs font-bold transition-colors flex items-center justify-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>أحتاج مراجعة 🔁</span>
            </button>
            <button
              onClick={() => handleSetStatus(currentCard.key, 'mastered')}
              className="py-3 px-4 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>أتقنتها بنجاح ✅</span>
            </button>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handlePrev}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
              <span>البطاقة السابقة</span>
            </button>
            <button
              onClick={handleNext}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition-colors"
            >
              <span>البطاقة التالية</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
