import React from 'react';
import { SlideData } from '../types';
import { Search, BookOpen, Volume2, ArrowLeft } from 'lucide-react';
import { speakEnglish } from '../utils/speech';

interface SearchResultsViewProps {
  query: string;
  slides: SlideData[];
  onSelectSlide: (slideIndex: number) => void;
  onClearSearch: () => void;
}

export const SearchResultsView: React.FC<SearchResultsViewProps> = ({
  query,
  slides,
  onSelectSlide,
  onClearSearch,
}) => {
  const lowerQ = query.toLowerCase().trim();

  // Find matching items across slides
  const results = slides.flatMap((s, sIdx) => {
    const matches: {
      type: 'term' | 'text' | 'translation' | 'faq';
      titleEn?: string;
      titleAr: string;
      snippetEn?: string;
      snippetAr: string;
      slideNumber: number;
      slideIndex: number;
      audioTerm?: string;
    }[] = [];

    // Check slide text
    if (s.slideText.toLowerCase().includes(lowerQ)) {
      matches.push({
        type: 'text',
        titleAr: `نص سلايد ${s.slideNumber}`,
        snippetEn: s.slideText,
        snippetAr: 'النص الأصلي بالإنجليزية',
        slideNumber: s.slideNumber,
        slideIndex: sIdx,
      });
    }

    // Check terminology
    s.terminology.forEach((t) => {
      if (
        t.term.toLowerCase().includes(lowerQ) ||
        t.arabic.includes(lowerQ) ||
        t.pronunciationAr.includes(lowerQ)
      ) {
        matches.push({
          type: 'term',
          titleEn: t.term,
          titleAr: `مصطلح: ${t.arabic} (${t.pronunciationAr})`,
          snippetEn: t.phonetic,
          snippetAr: t.note || 'مفهوم اقتصادي أساسي',
          slideNumber: s.slideNumber,
          slideIndex: sIdx,
          audioTerm: t.term,
        });
      }
    });

    // Check sentence translations
    s.sentenceTranslations.forEach((st) => {
      if (st.english.toLowerCase().includes(lowerQ) || st.arabic.includes(lowerQ)) {
        matches.push({
          type: 'translation',
          titleEn: st.english,
          titleAr: 'الترجمة بالعربية',
          snippetEn: st.english,
          snippetAr: st.arabic,
          slideNumber: s.slideNumber,
          slideIndex: sIdx,
          audioTerm: st.english,
        });
      }
    });

    // Check FAQs
    s.faqs.forEach((f) => {
      if (
        f.question.toLowerCase().includes(lowerQ) ||
        f.answer.toLowerCase().includes(lowerQ) ||
        (f.questionEn && f.questionEn.toLowerCase().includes(lowerQ)) ||
        (f.answerEn && f.answerEn.toLowerCase().includes(lowerQ))
      ) {
        matches.push({
          type: 'faq',
          titleEn: f.questionEn,
          titleAr: `سؤال شائع: ${f.questionAr || f.question}`,
          snippetEn: f.answerEn,
          snippetAr: f.answerAr || f.answer,
          slideNumber: s.slideNumber,
          slideIndex: sIdx,
        });
      }
    });

    return matches;
  });

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 md:p-8 space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Search className="w-5 h-5 text-blue-600" />
            <span>نتائج البحث عن: "{query}"</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            تم العثور على {results.length} نتيجة في هذه المحاضرة.
          </p>
        </div>
        <button
          onClick={onClearSearch}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200"
        >
          إلغاء البحث والعودة
        </button>
      </div>

      {results.length === 0 ? (
        <div className="py-12 text-center text-slate-500 text-sm">
          لم يتم العثور على أي مصطلح أو جملة تطابق كلمة البحث. جرب البحث بالإنجليزية أو العربية (مثل "scarcity" أو "الندرة" أو "resources").
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {results.map((r, i) => (
            <div
              key={i}
              className="py-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors p-4 rounded-2xl"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200">
                    سلايد {r.slideNumber}
                  </span>
                  <span className="text-sm font-bold text-slate-900">{r.titleAr}</span>
                  {r.audioTerm && (
                    <button
                      onClick={() => speakEnglish(r.audioTerm!)}
                      className="p-1 text-slate-400 hover:text-blue-600 rounded-md hover:bg-slate-100"
                      title="استمع للنطق"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* English on its own line */}
                {r.snippetEn && (
                  <div className="font-sans font-bold text-slate-900 text-sm dir-ltr text-left bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    {r.snippetEn}
                  </div>
                )}

                {/* Arabic on its own line */}
                <div className="text-slate-800 text-sm font-medium dir-rtl text-right bg-blue-50/50 p-2.5 rounded-xl border border-blue-100">
                  {r.snippetAr}
                </div>
              </div>

              <button
                onClick={() => {
                  onSelectSlide(r.slideIndex);
                  onClearSearch();
                }}
                className="px-4 py-2 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl shrink-0 flex items-center gap-1.5 transition-colors border border-blue-200 self-start"
              >
                <span>الانتقال للسلايد</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
