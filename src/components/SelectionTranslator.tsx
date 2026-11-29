import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Languages, X, Sparkles, Loader2 } from 'lucide-react';
import { speakEnglish } from '../utils/speech';

// Instant offline dictionary for core university economics terms (0ms latency)
const DICTIONARY: Record<string, { ar: string; phonetic?: string; note?: string }> = {
  economics: { ar: 'علم الاقتصاد (دراسة كيفية إدارة الموارد النادرة)', phonetic: '/ˌiːkəˈnɒmɪks/', note: 'اسم العلم الأكاديمي' },
  economy: { ar: 'الاقتصاد الفعلي / النظام الاقتصادي لدولة', phonetic: '/ɪˈkɒnəmi/', note: 'النشاط الاقتصادي الواقعي' },
  economic: { ar: 'اقتصادي (صفة متعلقة بالنشاط المالي والإنتاجي)', phonetic: '/ˌiːkəˈnɒmɪk/' },
  economical: { ar: 'موفِّر / مقتصد / رشيد في الإنفاق', phonetic: '/ˌiːkəˈnɒmɪkl/' },
  economist: { ar: 'خبير أو عالم اقتصادي', phonetic: '/ɪˈkɒnəmɪst/' },
  fundamentals: { ar: 'الأساسيات / المبادئ والقواعد الجوهرية', phonetic: '/ˌfʌndəˈmentlz/' },
  fundamental: { ar: 'أساسي / جوهري', phonetic: '/ˌfʌndəˈmentl/' },
  scarcity: { ar: 'الندرة (محدودية الموارد مقارنة بالرغبات)', phonetic: '/ˈskeəsəti/', note: 'السبب الجوهري لوجود علم الاقتصاد' },
  scarce: { ar: 'نادر / شحيح / محدود', phonetic: '/skeəs/' },
  resources: { ar: 'الموارد (المدخلات المستخدمة في الإنتاج)', phonetic: '/rɪˈzɔːsɪz/' },
  resource: { ar: 'مورد واحد', phonetic: '/rɪˈzɔːs/' },
  wants: { ar: 'الرغبات (تطلعات الإنسان غير المحدودة)', phonetic: '/wɒnts/' },
  want: { ar: 'يريد / يرغب / رغبة', phonetic: '/wɒnt/' },
  needs: { ar: 'الحاجات الأساسية (ضروريات البقاء كالمأكل والمسكن)', phonetic: '/niːdz/' },
  need: { ar: 'حاجة ضرورية', phonetic: '/niːd/' },
  choice: { ar: 'الاختيار / اتخاذ القرار بين البدائل', phonetic: '/tʃɔɪs/' },
  choices: { ar: 'الاختيارات / القرارات الاقتصادية', phonetic: '/ˈtʃɔɪsɪz/' },
  'opportunity cost': { ar: 'تكلفة الفرصة البديلة (قيمة أفضل بديل تمت التضحية به)', phonetic: '/ˌɒpəˈtjuːnəti kɒst/' },
  opportunity: { ar: 'فرصة سانحة', phonetic: '/ˌɒpəˈtjuːnəti/' },
  cost: { ar: 'تكلفة / نفقة', phonetic: '/kɒst/' },
  microeconomics: { ar: 'الاقتصاد الجزئي (سلوك الأفراد والشركات)', phonetic: '/ˌmaɪkrəʊˌiːkəˈnɒmɪks/' },
  macroeconomics: { ar: 'الاقتصاد الكلي (الناتج المحلي، التضخم، البطالة)', phonetic: '/ˌmækrəʊˌiːkəˈnɒmɪks/' },
  micro: { ar: 'جزئي / صغير / دقيق', phonetic: '/ˈmaɪkrəʊ/' },
  macro: { ar: 'كلي / شامل / كبير', phonetic: '/ˈmækrəʊ/' },
  'social science': { ar: 'علم اجتماعي (يدرس سلوك البشر والمجتمعات)', phonetic: '/ˈsəʊʃl ˈsaɪəns/' },
  social: { ar: 'اجتماعي', phonetic: '/ˈsəʊʃl/' },
  science: { ar: 'علم منهجي مدروس', phonetic: '/ˈsaɪəns/' },
  individual: { ar: 'فرد واحد (مستوى القرار الأول)', phonetic: '/ˌɪndɪˈvɪdʒuəl/' },
  individuals: { ar: 'أفراد / مستهلكون وعمال', phonetic: '/ˌɪndɪˈvɪdʒuəlz/' },
  institutions: { ar: 'مؤسسات / شركات ومنظمات (مستوى القرار الثاني)', phonetic: '/ˌɪnstɪˈtjuːʃnz/' },
  institution: { ar: 'مؤسسة / منشأة', phonetic: '/ˌɪnstɪˈtjuːʃn/' },
  society: { ar: 'المجتمع ككل / الدولة (مستوى القرار الثالث)', phonetic: '/səˈsaɪəti/' },
  societies: { ar: 'مجتمعات إنسانية', phonetic: '/səˈsaɪətiz/' },
  unlimited: { ar: 'غير محدود / لا نهائي', phonetic: '/ʌnˈlɪmɪtɪd/' },
  limited: { ar: 'محدود / مقيد بكميات معينة', phonetic: '/ˈlɪmɪtɪd/' },
  limit: { ar: 'حد / قيد / يحد من', phonetic: '/ˈlɪmɪt/' },
  desire: { ar: 'رغبة ملحة / اشتهاء داخلي', phonetic: '/dɪˈzaɪə/' },
  desires: { ar: 'رغبات وشهوات', phonetic: '/dɪˈzaɪəz/' },
  craving: { ar: 'توق شديد / اشتهاء طامح', phonetic: '/ˈkreɪvɪŋ/' },
  goods: { ar: 'سلع مادية ملموسة', phonetic: '/ɡʊdz/' },
  services: { ar: 'خدمات غير ملموسة (تعليم، صحة)', phonetic: '/ˈsɜːvɪsɪz/' },
  production: { ar: 'عملية الإنتاج وخلق المنافع', phonetic: '/prəˈdʌkʃn/' },
  produce: { ar: 'يُنتج / يصنع', phonetic: '/prəˈdjuːs/' },
  producer: { ar: 'المُنتِج', phonetic: '/prəˈdjuːsə/' },
  consumption: { ar: 'الاستهلاك واستعمال السلع', phonetic: '/kənˈsʌmpʃn/' },
  consumer: { ar: 'المستهلك النهائي', phonetic: '/kənˈsjuːmə/' },
  distribution: { ar: 'توزيع الدخل والسلع على المجتمع', phonetic: '/ˌdɪstrɪˈbjuːʃn/' },
  distribute: { ar: 'يوزّع / يفرّق', phonetic: '/dɪˈstrɪbjuːt/' },
  branches: { ar: 'الفروع / الأقسام التخصصية (جزئي وكلي)', phonetic: '/ˈbrɑːntʃɪz/' },
  branch: { ar: 'فرع', phonetic: '/brɑːntʃ/' },
  objectives: { ar: 'الأهداف والغايات المنشودة', phonetic: '/əbˈdʒektɪvz/' },
  objective: { ar: 'هدف (اسم) / موضوعي ومحايد (صفة)', phonetic: '/əbˈdʒektɪv/' },
  definition: { ar: 'التعريف اللفظي للمصطلح', phonetic: '/ˌdefɪˈnɪʃn/' },
  define: { ar: 'يُعرِّف / يحدد المعنى بدقة', phonetic: '/dɪˈfaɪn/' },
  'related to': { ar: 'مرتبط بـ / متصل بـ', phonetic: '/rɪˈleɪtɪd tuː/' },
  'factors of production': { ar: 'عناصر الإنتاج الأربعة (الأرض، العمل، رأس المال، التنظيم)' },
  land: { ar: 'الأرض والموارد الطبيعية (العنصر الأول للإنتاج)' },
  labor: { ar: 'العمل والمجهود البشري (العنصر الثاني للإنتاج)' },
  capital: { ar: 'رأس المال والآلات والمباني (العنصر الثالث)' },
  entrepreneurship: { ar: 'التنظيم وإدارة المخاطر والابتكار (العنصر الرابع)' },
  'ceteris paribus': { ar: 'بافتراض ثبات العوامل الأخرى (شرط اقتصادي لاتخاذ القرار)', note: 'مصطلح لاتيني شهير في الاقتصاد' },
  'rational behavior': { ar: 'السلوك الرشيد / التصرف العقلاني لتعظيم المنفعة' },
  title: { ar: 'عنوان السلايد أو المحاضرة' },
  slide: { ar: 'سلايد / شريحة عرض تقديمي للمحاضرة' },
  lecture: { ar: 'محاضرة جامعية' },
  course: { ar: 'مقرر دراسي كامل' },
};

interface TranslationState {
  ar: string;
  phonetic?: string;
  note?: string;
}

export const SelectionTranslator: React.FC = () => {
  const [selectedText, setSelectedText] = useState('');
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);
  const [translationResult, setTranslationResult] = useState<TranslationState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const captureSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) {
        return;
      }

      const text = selection.toString().trim();
      if (text.length === 0 || text.length > 120) {
        return;
      }

      try {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;

        const popupWidth = Math.min(320, window.innerWidth - 20);
        const x = Math.max(
          10,
          Math.min(window.innerWidth - popupWidth - 10, rect.left + rect.width / 2 - popupWidth / 2)
        );
        const y =
          rect.top > 130 ? rect.top - 72 + window.scrollY : rect.bottom + 12 + window.scrollY;

        setSelectedText(text);
        setPosition({ x, y });
        setTranslationResult(null);
        setErrorMessage(null);
      } catch {
        // Ignore browser selection range edge cases
      }
    };

    const handleTouchEnd = () => {
      // Short delay so mobile OS selection handles settle on iOS Safari & Samsung Internet
      setTimeout(captureSelection, 80);
    };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        setSelectedText('');
        setPosition(null);
        setTranslationResult(null);
        setErrorMessage(null);
      }
    };

    document.addEventListener('mouseup', captureSelection);
    document.addEventListener('touchend', handleTouchEnd, { passive: true });
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown, { passive: true });

    return () => {
      document.removeEventListener('mouseup', captureSelection);
      document.removeEventListener('touchend', handleTouchEnd);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
    };
  }, []);

  if (!selectedText || !position) return null;

  const handleTranslate = async () => {
    setErrorMessage(null);
    const cleanWord = selectedText.toLowerCase().replace(/[.,!?;:"'()\[\]]/g, '').trim();

    // 1. Instant local dictionary lookup (works even offline at 0ms)
    if (DICTIONARY[cleanWord]) {
      setTranslationResult(DICTIONARY[cleanWord]);
      return;
    }
    if (cleanWord.endsWith('s') && DICTIONARY[cleanWord.slice(0, -1)]) {
      const base = DICTIONARY[cleanWord.slice(0, -1)];
      setTranslationResult({ ar: `${base.ar} (جمع)`, phonetic: base.phonetic, note: base.note });
      return;
    }
    if (cleanWord.endsWith('es') && DICTIONARY[cleanWord.slice(0, -2)]) {
      const base = DICTIONARY[cleanWord.slice(0, -2)];
      setTranslationResult({ ar: `${base.ar} (جمع)`, phonetic: base.phonetic, note: base.note });
      return;
    }

    // 2. Call our server-side /api/translate backend (rate-limited, cached, queued Gemini API)
    setIsTranslating(true);
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedText,
          context: 'University Economics & Commerce Lecture',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data?.error || 'تعذّر إتمام الترجمة حالياً. حاول مرة أخرى.');
        return;
      }

      setTranslationResult({
        ar: data.ar,
        phonetic: data.phonetic || undefined,
        note: data.note || undefined,
      });
    } catch {
      setErrorMessage('تعذّر الاتصال بالسيرفر. تأكد من اتصالك بالإنترنت وحاول مرة أخرى.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSpeak = () => {
    speakEnglish(selectedText);
  };

  const handleClose = () => {
    setSelectedText('');
    setPosition(null);
    setTranslationResult(null);
    setErrorMessage(null);
  };

  return (
    <div
      ref={popupRef}
      style={{
        position: 'absolute',
        left: `${position.x}px`,
        top: `${position.y}px`,
        zIndex: 9999,
      }}
      className="bg-slate-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-slate-700 p-3 w-[min(320px,calc(100vw-20px))] animate-in fade-in zoom-in-95 duration-150"
    >
      {/* Top Bar: Word + Actions */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="font-sans font-bold text-sm text-slate-100 truncate dir-ltr">
            "{selectedText}"
          </span>
        </div>
        <button
          onClick={handleClose}
          className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          title="إغلاق"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Action Buttons: Pronounce & Translate */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleSpeak}
          className="flex-1 py-1.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>نطق الكلمة</span>
        </button>

        <button
          onClick={handleTranslate}
          disabled={isTranslating}
          className="flex-1 py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-xs"
        >
          {isTranslating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>جارٍ الترجمة...</span>
            </>
          ) : (
            <>
              <Languages className="w-3.5 h-3.5" />
              <span>ترجمة فورية</span>
            </>
          )}
        </button>
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="mt-2.5 pt-2 border-t border-slate-800">
          <div className="text-rose-300 font-medium text-xs dir-rtl text-right bg-rose-950/60 p-2 rounded-xl border border-rose-800/60">
            {errorMessage}
          </div>
        </div>
      )}

      {/* Translation Result Panel */}
      {translationResult && (
        <div className="mt-2.5 pt-2 border-t border-slate-800 space-y-1.5 animate-in fade-in duration-200">
          <div className="text-emerald-400 font-bold text-xs md:text-sm dir-rtl text-right leading-relaxed bg-emerald-950/60 p-2 rounded-xl border border-emerald-800/60">
            {translationResult.ar}
          </div>

          {translationResult.phonetic && (
            <div className="text-[11px] font-mono text-slate-400 dir-ltr text-left">
              نطق الكلمة: {translationResult.phonetic}
            </div>
          )}

          {translationResult.note && (
            <div className="text-[11px] text-amber-300 dir-rtl text-right">
              💡 {translationResult.note}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
