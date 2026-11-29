import React, { useState, useEffect, useRef } from 'react';
import { SlideData, BilingualItem } from '../types';
import { speakEnglish, stopSpeech } from '../utils/speech';
import {
  Volume2,
  Square,
  BookOpen,
  Languages,
  GraduationCap,
  Sparkles,
  Layers,
  ArrowRightLeft,
  HelpCircle,
  CheckCircle2,
  Scale,
  Copy,
  Check,
} from 'lucide-react';

interface ContinuousSlideViewerProps {
  slides: SlideData[];
  fontSizeClass?: string;
  zoomPercent?: number;
  onActiveSlideChange?: (slideNum: number) => void;
}

// Robust bilingual parser to cleanly separate English line and Arabic line
function parseBilingualText(item: string | BilingualItem | undefined | null): { en: string; ar: string } {
  if (!item) return { en: '', ar: '' };
  if (typeof item === 'object' && item !== null) {
    return {
      en: item.en ? item.en.trim() : '',
      ar: item.ar ? item.ar.trim() : '',
    };
  }

  const str = String(item).trim();

  // Pattern 1: "English text (Arabic text)"
  const parenMatch = str.match(/^(.*?)\(([\u0600-\u06FF\s\d\.\,\،\؛\:\-\_\/\+\=\'\"\?]+)\)(.*?)$/);
  if (parenMatch) {
    const enPart = (parenMatch[1] + (parenMatch[3] || '')).replace(/[\:\-\=]$/, '').trim();
    const arPart = parenMatch[2].trim();
    if (enPart && arPart) {
      return { en: enPart, ar: arPart };
    }
  }

  // Pattern 2: English followed by Arabic with separator
  const arMatchIndex = str.search(/[\u0600-\u06FF]/);
  if (arMatchIndex > 0) {
    const enPart = str.slice(0, arMatchIndex).replace(/[\(\[\:\-\=\|]/g, ' ').trim();
    const arPart = str.slice(arMatchIndex).replace(/[\)\]]/g, ' ').trim();
    if (enPart && arPart) {
      return { en: enPart, ar: arPart };
    }
  }

  // Purely Arabic
  if (/[\u0600-\u06FF]/.test(str)) {
    return { en: '', ar: str };
  }

  // Purely English
  return { en: str, ar: '' };
}

export const ContinuousSlideViewer: React.FC<ContinuousSlideViewerProps> = ({
  slides,
  fontSizeClass = '',
  zoomPercent = 125,
  onActiveSlideChange,
}) => {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [playingSlideId, setPlayingSlideId] = useState<number | null>(null);
  const [playingPhrase, setPlayingPhrase] = useState<string | null>(null);

  // Active slide detected by scroll
  const [activeSlideNum, setActiveSlideNum] = useState<number>(1);
  const activeSlideRef = useRef<number>(1);

  // Embedded Interactive Scale state for Slide 4
  const [wantsWeight, setWantsWeight] = useState<number>(85);
  const [resourcesWeight, setResourcesWeight] = useState<number>(35);
  const diff = wantsWeight - resourcesWeight;
  const tiltDeg = Math.min(Math.max(-diff * 0.22, -18), 18);

  // Robust Scroll observer to update active slide in top bar
  useEffect(() => {
    const handleScroll = () => {
      const offsetThreshold = window.innerHeight * 0.35;
      let currentActive = slides[0]?.slideNumber ?? 1;

      for (let i = 0; i < slides.length; i++) {
        const el = document.getElementById(`slide-section-${slides[i].slideNumber}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= offsetThreshold) {
            currentActive = slides[i].slideNumber;
          }
        }
      }

      if (activeSlideRef.current !== currentActive) {
        activeSlideRef.current = currentActive;
        setActiveSlideNum(currentActive);
        if (onActiveSlideChange) {
          onActiveSlideChange(currentActive);
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [slides, onActiveSlideChange]);

  const handleCopy = (id: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleSlideAudio = (slideId: number, text: string) => {
    if (playingSlideId === slideId) {
      stopSpeech();
      setPlayingSlideId(null);
    } else {
      stopSpeech();
      setPlayingPhrase(null);
      const started = speakEnglish(
        text,
        () => setPlayingSlideId(slideId),
        () => setPlayingSlideId(null)
      );
      if (started) {
        setPlayingSlideId(slideId);
      }
    }
  };

  const handleTogglePhraseAudio = (phrase: string) => {
    if (playingPhrase === phrase) {
      stopSpeech();
      setPlayingPhrase(null);
    } else {
      stopSpeech();
      setPlayingSlideId(null);
      const started = speakEnglish(
        phrase,
        () => setPlayingPhrase(phrase),
        () => setPlayingPhrase(null)
      );
      if (started) {
        setPlayingPhrase(phrase);
      }
    }
  };

  const scrollToSlide = (slideNum: number) => {
    const el = document.getElementById(`slide-section-${slideNum}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Subtitle translations for headers
  const slideSubtitlesAr: Record<number, string> = {
    1: 'العنوان وبداية علم الاقتصاد وتاريخه',
    2: 'أهداف المحاضرة ومحاور الاختبار الأساسية',
    3: 'تعريف علم الاقتصاد ومستويات اتخاذ القرار الثلاثة',
    4: 'الرغبات اللامحدودة وميزان الندرة التفاعلي',
    5: 'مفهوم الندرة (Scarcity) وتكلفة الفرصة البديلة',
  };

  return (
    <div
      style={{ zoom: `${zoomPercent}%` }}
      className={`w-full max-w-full space-y-16 transition-all duration-200 ${fontSizeClass}`}
    >
      {/* 📌 STICKY SLIDE JUMP BAR (يتغير تلقائياً مع السكرول بدقة) */}
      <div className="sticky top-20 z-30 bg-white/95 backdrop-blur-md border-y border-slate-200/90 shadow-xs py-3 px-4 flex items-center justify-between gap-4 overflow-x-auto">
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-bold text-slate-500">أنت الآن في:</span>
          <span className="text-xs md:text-sm font-extrabold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl border border-blue-200 shadow-2xs">
            سلايد {activeSlideNum}: {slideSubtitlesAr[activeSlideNum]}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {slides.map((s) => {
            const isCurrentlyActive = s.slideNumber === activeSlideNum;
            return (
              <button
                key={s.id}
                onClick={() => scrollToSlide(s.slideNumber)}
                className={`px-4 py-2 rounded-xl text-xs md:text-sm font-black transition-all shrink-0 border ${
                  isCurrentlyActive
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm scale-105'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200/80'
                }`}
              >
                سلايد {s.slideNumber}
              </button>
            );
          })}
        </div>
      </div>

      {/* CONTINUOUS SLIDES STACK */}
      {slides.map((slide, slideIndex) => {
        const isThisPlaying = playingSlideId === slide.id;

        return (
          <article
            key={slide.id}
            id={`slide-section-${slide.slideNumber}`}
            className="scroll-mt-36 space-y-8"
          >
            {/* SLIDE CARD CONTAINER */}
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden">
              {/* 1. SLIDE HEADER BANNER (English Title + Arabic Subtitle Side-by-Side with clear separation) */}
              <div className="p-6 md:p-8 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-blue-900/60">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-blue-300 font-bold">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-400"></span>
                    <span>المحاضرة 1: The Fundamentals of Economics</span>
                    <span aria-hidden="true">·</span>
                    <span className="bg-blue-500/30 px-2 py-0.5 rounded text-blue-100 font-mono">
                      SLIDE {slide.slideNumber}
                    </span>
                  </div>

                  {/* Clear separation: English title and Arabic title */}
                  <div className="space-y-1.5">
                    <h2 className="text-xl md:text-2xl lg:text-3xl font-black text-white dir-ltr text-left font-sans tracking-wide">
                      {slide.title}
                    </h2>
                    <div className="text-amber-300 text-base md:text-xl font-bold dir-rtl text-right flex items-center gap-2">
                      <span className="text-blue-300 font-medium text-sm">ترجمة اسم السلايد:</span>
                      <span>{slideSubtitlesAr[slide.slideNumber]}</span>
                    </div>
                  </div>
                </div>

                {/* Audio Play/Stop Button with stop capability + Copy */}
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => handleToggleSlideAudio(slide.id, slide.slideText)}
                    className={`px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all inline-flex items-center gap-2 border ${
                      isThisPlaying
                        ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-500 ring-2 ring-rose-300 animate-pulse'
                        : 'bg-white/10 hover:bg-white/20 text-white border-white/20'
                    }`}
                    title={isThisPlaying ? 'إيقاف نطق السلايد' : 'استمع لنطق نص السلايد بالإنجليزية'}
                  >
                    {isThisPlaying ? (
                      <>
                        <Square className="w-4 h-4 fill-white" />
                        <span>إيقاف الصوت (Stop)</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-blue-300" />
                        <span>استمع للسلايد</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleCopy(slide.id, slide.slideText)}
                    className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs md:text-sm font-bold transition-all inline-flex items-center gap-2 border border-white/20"
                    title="نسخ نص السلايد"
                  >
                    {copiedId === slide.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>تم النسخ!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>نسخ</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* SLIDE CONTENT AREA (STRICT ORDER: الموجود ⬅ ترجمة قطعة قطعة ⬅ الشرح ونطق العبارات ⬅ الإضافات ⬅ الرسومات ⬅ المصطلحات العريضة ⬅ المقارنات ⬅ الأسئلة) */}
              <div className="p-6 md:p-10 space-y-10">

                {/* ═══════════════════════════════════════════════════════════════
                    القسم 1: الموجود (نص السلايد الأصلي مكتوب عادي)
                    ═══════════════════════════════════════════════════════════════ */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="font-extrabold text-slate-800 text-lg md:text-xl flex items-center gap-2">
                      <BookOpen className="w-6 h-6 text-blue-600" />
                      <span>الموجود في السلايد (Doctor's Slide Text):</span>
                    </h3>
                    <span className="text-xs text-slate-400 font-medium">النص الأصلي بالإنجليزية</span>
                  </div>

                  <div className="py-5 px-6 rounded-2xl bg-slate-50 border border-slate-200/90 text-slate-950 font-sans leading-loose dir-ltr text-left text-lg md:text-xl font-semibold whitespace-pre-line tracking-wide">
                    {slide.slideText}
                  </div>
                </section>

                {/* فاصل خط بين الأقسام */}
                <hr className="border-t border-slate-200" />

                {/* ═══════════════════════════════════════════════════════════════
                    القسم 2: ترجمة السلايد قطعة قطعة (الإنجليزية في سطر، والعربية في سطر منفصل تماماً)
                    ═══════════════════════════════════════════════════════════════ */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h3 className="font-extrabold text-slate-900 text-lg md:text-xl flex items-center gap-2">
                      <Languages className="w-6 h-6 text-blue-600" />
                      <span>ترجمة السلايد قطعة قطعة (الإنجليزية في سطر والعربية في سطر):</span>
                    </h3>
                    <span className="text-xs text-blue-600 font-bold bg-blue-50 px-3 py-1 rounded-lg border border-blue-200">
                      {slide.sentenceTranslations.length} أجزاء
                    </span>
                  </div>

                  <div className="space-y-5">
                    {slide.sentenceTranslations.map((st, i) => (
                      <div
                        key={i}
                        className="p-5 md:p-6 rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-400 transition-colors shadow-2xs space-y-4"
                      >
                        {/* 1. السطر الإنجليزي في سطر مستقل مع مسافة وزر الصوت */}
                        <div className="space-y-1.5">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block font-mono">
                            Part {i + 1} (In English):
                          </span>
                          <div className="flex items-start justify-between gap-4">
                            <p className="flex-1 font-sans font-bold text-slate-950 text-lg md:text-xl leading-relaxed dir-ltr text-left">
                              "{st.english}"
                            </p>
                            <button
                              onClick={() => handleTogglePhraseAudio(st.english)}
                              className={`p-2.5 rounded-xl transition-colors shrink-0 mr-3 border ${
                                playingPhrase === st.english
                                  ? 'bg-rose-600 text-white border-rose-500 ring-2 ring-rose-200'
                                  : 'bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-700 border-slate-200'
                              }`}
                              title={playingPhrase === st.english ? 'إيقاف النطق' : 'استمع لنطق هذه القطعة'}
                            >
                              {playingPhrase === st.english ? (
                                <Square className="w-4 h-4 fill-white" />
                              ) : (
                                <Volume2 className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* خط فاصل بين الإنجليزي والعربي داخل البطاقة */}
                        <hr className="border-t border-slate-100" />

                        {/* 2. السطر العربي في سطر مستقل مع خلفية مميزة ومريحة */}
                        <div className="space-y-1 bg-blue-50/80 p-4 rounded-xl border border-blue-200">
                          <span className="text-xs font-black text-blue-800 block">
                            الترجمة بالعربية (سطر منفصل):
                          </span>
                          <p className="text-blue-950 font-bold text-lg md:text-xl leading-relaxed dir-rtl text-right">
                            "{st.arabic}"
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* فاصل خط بين الأقسام */}
                <hr className="border-t border-slate-200" />

                {/* ═══════════════════════════════════════════════════════════════
                    القسم 3: الشرح وتفكيك المحاضرة + نطق العبارات بالإنجليزية
                    ═══════════════════════════════════════════════════════════════ */}
                <section className="space-y-8">
                  <div className="border-b border-slate-100 pb-2">
                    <h3 className="font-extrabold text-slate-900 text-lg md:text-xl flex items-center gap-2">
                      <GraduationCap className="w-6 h-6 text-blue-600" />
                      <span>الشرح وتفكيك المحاضرة مع نطق العبارات (The Explanations & Audio):</span>
                    </h3>
                  </div>

                  {/* 1. رسالة الدكتور وشرح السلايد: الإنجليزية في سطر مع زر النطق والعربية في سطر */}
                  <div className="p-6 md:p-8 rounded-2xl bg-blue-50/90 border-2 border-blue-200 space-y-4">
                    <div className="flex items-center gap-2 text-blue-900 font-black text-lg md:text-xl border-b border-blue-200/80 pb-2">
                      <GraduationCap className="w-5 h-5 text-blue-700" />
                      <span>رسالة الدكتور ومقصد السلايد (The Lecturer's Message):</span>
                    </div>

                    {/* سطر الإنجليزية المنفصل مع زر نطق العبارة */}
                    {slide.lecturerExplanationEn && (
                      <div className="space-y-1.5 bg-white/90 p-4 md:p-5 rounded-xl border border-blue-200">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-blue-700 font-mono text-xs font-bold block">
                            Doctor's Message (In English):
                          </span>
                          <button
                            onClick={() => handleTogglePhraseAudio(slide.lecturerExplanationEn!)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border shrink-0 ${
                              playingPhrase === slide.lecturerExplanationEn
                                ? 'bg-rose-600 text-white border-rose-500 ring-2 ring-rose-200'
                                : 'bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200'
                            }`}
                            title="نطق عبارة الدكتور بالإنجليزية"
                          >
                            {playingPhrase === slide.lecturerExplanationEn ? (
                              <>
                                <Square className="w-3.5 h-3.5 fill-white" />
                                <span>إيقاف النطق</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                <span>نطق العبارة</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="dir-ltr text-left font-sans font-bold text-slate-900 text-base md:text-xl leading-relaxed">
                          {slide.lecturerExplanationEn}
                        </p>
                      </div>
                    )}

                    {/* سطر العربية المنفصل */}
                    <div className="space-y-1 bg-blue-100/70 p-4 md:p-5 rounded-xl border border-blue-300">
                      <span className="text-blue-900 font-extrabold text-xs block">
                        الشرح والتوضيح بالعربية:
                      </span>
                      <p className="dir-rtl text-right font-bold text-blue-950 text-base md:text-xl leading-relaxed">
                        {slide.lecturerExplanationAr || slide.lecturerExplanation}
                      </p>
                    </div>
                  </div>

                  {/* 2. الشرح المفصل وتفكيك الكلمات والمستويات (مرقم، وكل نقطة لها زر نطق العبارة الإنجليزية) */}
                  <div className="p-6 md:p-8 rounded-2xl bg-white border-2 border-slate-200 space-y-5">
                    <div className="flex items-center gap-2 text-slate-900 font-bold text-lg md:text-xl border-b border-slate-100 pb-2">
                      <Sparkles className="w-5 h-5 text-indigo-600" />
                      <span>الشرح المفصل وتفكيك الكلمات والمستويات (مرقم مع نطق كل عبارة):</span>
                    </div>

                    <div className="space-y-5">
                      {slide.aiExplanation.points.map((pt, i) => {
                        const { en, ar } = parseBilingualText(pt);

                        return (
                          <div
                            key={i}
                            className="p-5 md:p-6 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-3"
                          >
                            {/* Point Index Header */}
                            <div className="flex items-center justify-between gap-2 text-xs font-bold text-indigo-700">
                              <div className="flex items-center gap-2">
                                <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-mono text-sm">
                                  {i + 1}
                                </span>
                                <span className="text-sm">نقطة الشرح رقم {i + 1}</span>
                              </div>

                              {en && (
                                <button
                                  onClick={() => handleTogglePhraseAudio(en)}
                                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border ${
                                    playingPhrase === en
                                      ? 'bg-rose-600 text-white border-rose-500 ring-2 ring-rose-200'
                                      : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                                  }`}
                                  title="استمع لنطق هذه العبارة بالإنجليزية"
                                >
                                  {playingPhrase === en ? (
                                    <>
                                      <Square className="w-3.5 h-3.5 fill-white" />
                                      <span>إيقاف</span>
                                    </>
                                  ) : (
                                    <>
                                      <Volume2 className="w-3.5 h-3.5" />
                                      <span>نطق العبارة</span>
                                    </>
                                  )}
                                </button>
                              )}
                            </div>

                            {/* English Line in its own separate box */}
                            {en && (
                              <div className="space-y-1 bg-white p-4 rounded-xl border border-slate-200">
                                <span className="text-[11px] font-mono font-bold text-slate-500 block">
                                  English Text:
                                </span>
                                <p className="dir-ltr text-left font-sans font-bold text-slate-900 text-base md:text-xl leading-relaxed">
                                  {en}
                                </p>
                              </div>
                            )}

                            {/* Arabic Line in its own separate box below */}
                            <div className="space-y-1 bg-indigo-50/60 p-4 rounded-xl border border-indigo-100">
                              <span className="text-xs font-black text-indigo-900 block">
                                التوضيح بالعربية:
                              </span>
                              <p className="dir-rtl text-right font-bold text-slate-800 text-base md:text-xl leading-relaxed">
                                {ar}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {slide.aiExplanation.summary && (
                      <div className="mt-4 pt-3 border-t border-slate-100 text-indigo-950 font-bold bg-indigo-50/80 p-4 rounded-xl border border-indigo-200 text-sm md:text-base">
                        💡 خلاصة المذاكرة: {slide.aiExplanation.summary}
                      </div>
                    )}
                  </div>

                  {/* 3. معلومات إضافية مهمة وتاريخية (مرقمة ومفصولة بخط مع نطق العبارات الإنجليزية) */}
                  {slide.extraImportantInfo && slide.extraImportantInfo.length > 0 && (
                    <div className="p-6 md:p-8 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-5">
                      <div className="flex items-center gap-2 text-slate-800 font-bold text-lg md:text-xl border-b border-slate-200 pb-2">
                        <Layers className="w-5 h-5 text-amber-600" />
                        <span>معلومات إضافية ومصادر وتاريخ علم الاقتصاد (مرقمة ومفصولة بخط):</span>
                      </div>

                      <div className="space-y-6">
                        {slide.extraImportantInfo.map((info, i) => {
                          const { en, ar } = parseBilingualText(info);

                          return (
                            <React.Fragment key={i}>
                              <div className="p-5 md:p-6 rounded-2xl bg-white border border-slate-200 space-y-3 shadow-2xs">
                                <div className="flex items-center justify-between gap-2 text-xs font-bold text-amber-700">
                                  <div className="flex items-center gap-2">
                                    <span className="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center font-mono text-sm">
                                      {i + 1}
                                    </span>
                                    <span className="text-sm">معلومة إضافية رقم {i + 1}</span>
                                  </div>

                                  {en && (
                                    <button
                                      onClick={() => handleTogglePhraseAudio(en)}
                                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border ${
                                        playingPhrase === en
                                          ? 'bg-rose-600 text-white border-rose-500 ring-2 ring-rose-200'
                                          : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
                                      }`}
                                      title="استمع لنطق العبارة"
                                    >
                                      {playingPhrase === en ? (
                                        <>
                                          <Square className="w-3.5 h-3.5 fill-white" />
                                          <span>إيقاف</span>
                                        </>
                                      ) : (
                                        <>
                                          <Volume2 className="w-3.5 h-3.5" />
                                          <span>نطق العبارة</span>
                                        </>
                                      )}
                                    </button>
                                  )}
                                </div>

                                {/* English Line in its own row */}
                                {en && (
                                  <div className="space-y-1 bg-slate-50 p-4 rounded-xl border border-slate-200">
                                    <span className="text-[11px] font-mono font-bold text-slate-500 block">
                                      Reference (In English):
                                    </span>
                                    <p className="dir-ltr text-left font-sans font-bold text-slate-900 text-base md:text-xl leading-relaxed">
                                      {en}
                                    </p>
                                  </div>
                                )}

                                {/* Arabic Line in separate row below */}
                                <div className="space-y-1 bg-amber-50/60 p-4 rounded-xl border border-amber-200">
                                  <span className="text-xs font-black text-amber-900 block">
                                    الشرح والمصدر بالعربية:
                                  </span>
                                  <p className="dir-rtl text-right font-bold text-slate-800 text-base md:text-xl leading-relaxed">
                                    {ar}
                                  </p>
                                </div>
                              </div>

                              {/* خط فاصل بين كل إضافة والأخرى */}
                              {i < slide.extraImportantInfo.length - 1 && (
                                <hr className="border-t-2 border-slate-200 my-4" />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>

                {/* ═══════════════════════════════════════════════════════════════
                    خاص بسلايد 4: تفكيك الرسمة الكرتونية بالتفصيل الممل + ميزان الندرة التفاعلي
                    ═══════════════════════════════════════════════════════════════ */}
                {slide.slideNumber === 4 && (
                  <>
                    <hr className="border-t border-slate-200" />

                    <section className="space-y-6 pt-2">
                      <div className="border-b border-slate-100 pb-2">
                        <h3 className="font-bold text-slate-900 text-lg md:text-xl flex items-center gap-2">
                          <Scale className="w-6 h-6 text-blue-600" />
                          <span>شرح وتفكيك الرسمة الكرتونية بالتفصيل الممل (The Diagram in Full Detail):</span>
                        </h3>
                      </div>

                      {/* تفكيك تفاصيل الرسمة 7 عناصر كاملة */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <span className="font-bold text-amber-800 text-sm md:text-base block">1. 🌴 جزيرة الأحلام والنخلة الاستوائية:</span>
                          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                            ترمز في السلايد إلى أن الإنسان يحلم دائماً بالراحة والسياحة والرفاهية، وأن التطلعات الذهنية لا قيود عليها ولا تكلفة للتفكير فيها.
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <span className="font-bold text-rose-800 text-sm md:text-base block">2. 🤤 الوجه المبتسم المشتهي اللعوب (Craving):</span>
                          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                            يمثل مبدأ "Non-satiation" (عدم التشبع) في علم الاقتصاد السلوكي؛ فالإنسان كلما أشبع حاجة ظهرت لديه رغبة جديدة وأكبر منها فوراً.
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <span className="font-bold text-red-800 text-sm md:text-base block">3. 🔴 كلمة DESIRE الحمراء الكبرى:</span>
                          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                            المنبع النفسي؛ فالرغبات تنبع من دوافع النفس وتتضخم مع التطور التكنولوجي والإعلانات والمجتمع المحيط.
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <span className="font-bold text-blue-800 text-sm md:text-base block">4. 👖 رجل الكارتون ذو الجيوب الفارغة (Empty Pockets):</span>
                          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                            تذكير قاطع بالواقع المادي الملموس: الدخل، الموارد، الوقت، والمواد الخام كلها محدودة ولا تكفي لشراء كل ما يتمناه الإنسان.
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <span className="font-bold text-rose-700 text-sm md:text-base block">5. ⚖️ كفة الرغبات الحمراء الثقيلة (Unlimited Wants):</span>
                          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                            رُسمت على الميزان كصندوق أحمر ضخم يرجح كفة الميزان إلى الأسفل دليلاً على كثرتها وتثاقلها.
                          </p>
                        </div>

                        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <span className="font-bold text-blue-700 text-sm md:text-base block">6. ⚖️ كفة الموارد الزرقاء الخفيفة (Limited Resources):</span>
                          <p className="text-xs md:text-sm text-slate-700 leading-relaxed">
                            رُسمت كصندوق أزرق خفيف الوزن مرتفع إلى الأعلى دليلاً على عجز الموارد عن موازنة الرغبات.
                          </p>
                        </div>
                      </div>

                      {/* فجوة الندرة */}
                      <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 font-medium text-xs md:text-sm leading-relaxed">
                        ⚡ <span className="font-bold">فجوة عدم التوازن (The Gap):</span> الفارق بين كفة الرغبات الثقيلة وكفة الموارد الخفيفة هو بالضبط تعريف "الندرة" (Scarcity)، وهو السبب الوحيد لوجود علم الاقتصاد!
                      </div>

                      {/* محاكاة الميزان التفاعلي */}
                      <div className="bg-gradient-to-b from-slate-50 to-slate-100/90 rounded-2xl p-6 md:p-8 border border-slate-200 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                          <span className="font-bold text-slate-900 text-sm md:text-base">
                            المحاكاة التفاعلية لميزان الندرة (جرّب تغيير الأوزان بنفسك):
                          </span>
                          <span className="text-xs bg-rose-100 text-rose-800 font-bold px-3 py-1 rounded-full border border-rose-200">
                            {diff > 15 ? 'حالة الندرة: Wants > Resources' : 'توازن مؤقت'}
                          </span>
                        </div>

                        {/* Animated SVG Scale */}
                        <div className="relative w-full max-w-lg mx-auto h-52 flex items-center justify-center">
                          <svg className="w-full h-full" viewBox="0 0 500 240" fill="none">
                            <polygon points="210,230 290,230 270,180 230,180" fill="#334155" />
                            <rect x="245" y="40" width="10" height="150" rx="3" fill="#475569" />
                            <circle cx="250" cy="45" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
                            <g
                              style={{
                                transform: `rotate(${tiltDeg}deg)`,
                                transformOrigin: '250px 45px',
                                transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                              }}
                            >
                              <rect x="70" y="42" width="360" height="7" rx="3.5" fill="#1E293B" />
                              <line x1="100" y1="46" x2="80" y2="135" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                              <line x1="100" y1="46" x2="120" y2="135" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                              <path d="M 60 140 Q 100 160 140 140 Z" fill="#EF4444" opacity="0.9" />
                              <rect x="75" y="105" width="50" height="30" rx="4" fill="#DC2626" />
                              <text x="100" y="124" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle">
                                WANTS
                              </text>
                              <text x="100" y="175" fill="#991B1B" fontSize="11" fontWeight="bold" textAnchor="middle">
                                رغبات غير محدودة ({wantsWeight}%)
                              </text>

                              <line x1="400" y1="46" x2="380" y2="135" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                              <line x1="400" y1="46" x2="420" y2="135" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                              <path d="M 360 140 Q 400 160 440 140 Z" fill="#2563EB" opacity="0.9" />
                              <rect x="375" y="105" width="50" height="30" rx="4" fill="#1D4ED8" />
                              <text x="400" y="124" fill="#FFFFFF" fontSize="9" fontWeight="bold" textAnchor="middle">
                                RESOURCES
                              </text>
                              <text x="400" y="175" fill="#1E40AF" fontSize="11" fontWeight="bold" textAnchor="middle">
                                موارد محدودة ({resourcesWeight}%)
                              </text>
                            </g>
                          </svg>
                        </div>

                        {/* Interactive sliders */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="bg-white p-3.5 rounded-xl border border-rose-200 text-xs">
                            <div className="flex justify-between font-bold text-rose-700 mb-1">
                              <span>وزن الرغبات (Wants):</span>
                              <span>{wantsWeight}%</span>
                            </div>
                            <input
                              type="range"
                              min="20"
                              max="100"
                              value={wantsWeight}
                              onChange={(e) => setWantsWeight(Number(e.target.value))}
                              className="w-full accent-rose-600 cursor-pointer"
                            />
                          </div>
                          <div className="bg-white p-3.5 rounded-xl border border-blue-200 text-xs">
                            <div className="flex justify-between font-bold text-blue-700 mb-1">
                              <span>وزن الموارد المتاحة (Resources):</span>
                              <span>{resourcesWeight}%</span>
                            </div>
                            <input
                              type="range"
                              min="20"
                              max="100"
                              value={resourcesWeight}
                              onChange={(e) => setResourcesWeight(Number(e.target.value))}
                              className="w-full accent-blue-600 cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {/* فاصل خط بين الأقسام */}
                <hr className="border-t border-slate-200" />

                {/* ═══════════════════════════════════════════════════════════════
                    القسم 4: المصطلحات والكلمات الجديدة (مربع عريض أفقي وغير مطاول)
                    ═══════════════════════════════════════════════════════════════ */}
                <section className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <h3 className="font-extrabold text-slate-900 text-lg md:text-xl flex items-center gap-2">
                      <BookOpen className="w-6 h-6 text-blue-600" />
                      <span>المصطلحات والكلمات الجديدة (عرض أفقي عريض وشامل):</span>
                    </h3>
                    <span className="text-xs text-slate-500 font-medium">
                      جميع المفردات والمشابهات معروضة أفقياً بعرض كامل
                    </span>
                  </div>

                  {/* WIDE HORIZONTAL (NOT TALL) TERMINOLOGY CARDS */}
                  <div className="space-y-6">
                    {slide.terminology.map((t, idx) => (
                      <div
                        key={idx}
                        className="w-full p-6 md:p-7 rounded-3xl border-2 border-slate-200/90 bg-white shadow-xs space-y-4 hover:border-blue-400 transition-colors"
                      >
                        {/* WIDE HORIZONTAL HEADER ROW: Term + Audio + Phonetic + Arabic Translation */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                          {/* English Word & Audio with generous spacing */}
                          <div className="flex items-center gap-3 flex-wrap">
                            <span className="text-2xl md:text-3xl font-black text-slate-950 font-sans dir-ltr text-left">
                              {t.term}
                            </span>

                            {/* زر الاستماع للنطق بمساحة منفصلة واضحة */}
                            <button
                              onClick={() => handleTogglePhraseAudio(t.term)}
                              className={`mx-2 p-2 rounded-xl transition-colors shrink-0 ${
                                playingPhrase === t.term
                                  ? 'bg-rose-600 text-white ring-2 ring-rose-300'
                                  : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                              }`}
                              title={playingPhrase === t.term ? 'إيقاف النطق' : 'استمع للنطق بالإنجليزية'}
                            >
                              {playingPhrase === t.term ? (
                                <Square className="w-4 h-4 fill-white" />
                              ) : (
                                <Volume2 className="w-5 h-5" />
                              )}
                            </button>

                            <span className="font-mono text-xs md:text-sm text-slate-500 dir-ltr text-left bg-slate-100 px-3 py-1 rounded-lg">
                              {t.phonetic}
                            </span>
                          </div>

                          {/* Arabic Translation Wide Badge */}
                          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 text-blue-950 px-4 py-2 rounded-xl font-bold text-base md:text-lg flex items-center gap-2 shadow-2xs">
                            <span>{t.arabic}</span>
                            <span className="text-xs text-blue-700 font-normal mr-1">
                              (نطق تقريبي: {t.pronunciationAr})
                            </span>
                          </div>
                        </div>

                        {/* Doctor's Note across compact horizontal strip */}
                        {t.note && (
                          <div className="w-full py-2.5 px-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-xs md:text-sm font-medium leading-relaxed">
                            📌 <span className="font-bold text-slate-900">توضيح المحاضرة: </span>
                            {t.note}
                          </div>
                        )}

                        {/* WIDE HORIZONTAL SIMILAR WORDS (عريض مش مطاول: معروضة كشبكة أفقية واسعة) */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
                          {/* 1. Similar in meaning Horizontal Strip */}
                          {t.similarMeaningList && t.similarMeaningList.length > 0 && (
                            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2.5">
                              <div className="flex items-center justify-between text-xs font-bold text-emerald-950 border-b border-emerald-200/60 pb-1.5">
                                <span>🟢 كلمات مشابهة في المعنى (Similar in meaning):</span>
                                <span className="text-emerald-700 font-mono">{t.similarMeaningList.length}</span>
                              </div>

                              {/* Multi-column wide grid */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {t.similarMeaningList.map((item, sIdx) => (
                                  <div
                                    key={sIdx}
                                    className="p-2.5 rounded-xl bg-white border border-emerald-200/80 shadow-2xs flex items-center justify-between gap-2 text-xs"
                                  >
                                    <span className="font-bold font-sans dir-ltr text-left text-slate-900">
                                      {item.word}
                                    </span>
                                    <span className="text-emerald-950 font-bold dir-rtl text-right">
                                      = {item.translationAr}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* 2. Similar in form / derivatives Horizontal Strip */}
                          {t.similarFormList && t.similarFormList.length > 0 && (
                            <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200 space-y-2.5">
                              <div className="flex items-center justify-between text-xs font-bold text-purple-950 border-b border-purple-200/60 pb-1.5">
                                <span>🟣 مشتقات الكلمة بالإنجليزية (Similar in form):</span>
                                <span className="text-purple-700 font-mono">{t.similarFormList.length}</span>
                              </div>

                              {/* Multi-column wide grid */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {t.similarFormList.map((item, fIdx) => (
                                  <div
                                    key={fIdx}
                                    className="p-2.5 rounded-xl bg-white border border-purple-200/80 shadow-2xs flex items-center justify-between gap-2 text-xs"
                                  >
                                    <span className="font-bold font-sans dir-ltr text-left text-slate-900">
                                      {item.word}
                                    </span>
                                    <span className="text-purple-950 font-bold dir-rtl text-right">
                                      = {item.translationAr}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* WIDE VOCABULARY SECTION (عريض وأفقي) */}
                  {slide.vocabulary.length > 0 && (
                    <div className="w-full p-6 md:p-7 rounded-3xl border-2 border-slate-200 bg-slate-50/70 space-y-4 pt-4">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="text-sm md:text-base font-bold text-slate-900 flex items-center gap-2">
                          <Languages className="w-5 h-5 text-blue-600" />
                          <span>مفردات لغوية إضافية في السلايد (عرض أفقي عريض):</span>
                        </span>
                        <span className="text-xs text-slate-500 font-medium">ظاهرة بالكامل</span>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {slide.vocabulary.map((v, vIdx) => (
                          <div
                            key={vIdx}
                            className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2.5 shadow-2xs"
                          >
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-base md:text-lg text-slate-900 dir-ltr">{v.term}</span>
                                <button
                                  onClick={() => handleTogglePhraseAudio(v.term)}
                                  className="p-1 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100"
                                >
                                  <Volume2 className="w-4 h-4" />
                                </button>
                                <span className="font-mono text-[11px] text-slate-500 dir-ltr">
                                  {v.phonetic}
                                </span>
                              </div>
                              <span className="font-bold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-200 text-xs md:text-sm">
                                {v.arabic}
                              </span>
                            </div>

                            {/* Similar words in wide horizontal chips */}
                            {v.similarMeaningList && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {v.similarMeaningList.map((sm, smIdx) => (
                                  <div
                                    key={smIdx}
                                    className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-xs flex items-center gap-1.5"
                                  >
                                    <span className="font-bold font-sans dir-ltr text-slate-900">
                                      {sm.word}
                                    </span>
                                    <span className="text-slate-700 font-medium dir-rtl">
                                      = {sm.translationAr}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {v.similarFormList && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {v.similarFormList.map((sf, sfIdx) => (
                                  <div
                                    key={sfIdx}
                                    className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-100 text-xs flex items-center gap-1.5"
                                  >
                                    <span className="font-bold font-sans dir-ltr text-slate-900">
                                      {sf.word}
                                    </span>
                                    <span className="text-slate-700 font-medium dir-rtl">
                                      = {sf.translationAr}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                {/* فاصل خط بين الأقسام */}
                {slide.comparisons && slide.comparisons.length > 0 && (
                  <>
                    <hr className="border-t border-slate-200" />

                    {/* ═══════════════════════════════════════════════════════════════
                        القسم 5: المقارنات والجداول المنظمة
                        ═══════════════════════════════════════════════════════════════ */}
                    <section className="space-y-4">
                      {slide.comparisons.map((cmp, cIdx) => (
                        <div key={cIdx} className="p-6 md:p-8 rounded-2xl border-2 border-slate-200 bg-white space-y-4">
                          <h4 className="font-bold text-slate-900 flex items-center gap-2 text-base md:text-xl border-b border-slate-100 pb-3">
                            <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                            <span>{cmp.title}</span>
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {cmp.items.map((item, itemIdx) => {
                              const conceptParsed = parseBilingualText(item.concept);
                              const descParsed = parseBilingualText(item.description);
                              const exParsed = item.example ? parseBilingualText(item.example) : null;

                              return (
                                <div
                                  key={itemIdx}
                                  className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                                >
                                  {/* Concept Title */}
                                  <div className="space-y-1 border-b border-slate-200/80 pb-2">
                                    {conceptParsed.en && (
                                      <div className="font-bold font-sans text-slate-900 dir-ltr text-left text-base md:text-lg">
                                        {conceptParsed.en}
                                      </div>
                                    )}
                                    <div className="text-blue-900 font-bold dir-rtl text-right text-sm md:text-base">
                                      {conceptParsed.ar || item.concept}
                                    </div>
                                  </div>

                                  {/* Description */}
                                  <div className="space-y-1.5 text-xs md:text-sm">
                                    {descParsed.en && (
                                      <div className="p-3 bg-white rounded-xl font-sans text-slate-800 dir-ltr text-left font-medium border border-slate-200/60">
                                        {descParsed.en}
                                      </div>
                                    )}
                                    <div className="p-3 bg-blue-50/60 rounded-xl text-slate-800 dir-rtl text-right font-medium border border-blue-100">
                                      {descParsed.ar || item.description}
                                    </div>
                                  </div>

                                  {/* Example if exists */}
                                  {exParsed && (
                                    <div className="space-y-1 pt-1 border-t border-slate-200/60 text-xs md:text-sm">
                                      <span className="font-bold text-slate-700 block text-xs">مثال توضيحي:</span>
                                      {exParsed.en && (
                                        <div className="p-2.5 bg-slate-100 rounded-lg font-sans text-slate-700 dir-ltr text-left">
                                          {exParsed.en}
                                        </div>
                                      )}
                                      <div className="p-2.5 bg-blue-100/60 rounded-lg text-slate-800 dir-rtl text-right">
                                        {exParsed.ar}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </section>
                  </>
                )}

                {/* فاصل خط بين الأقسام */}
                {slide.faqs && slide.faqs.length > 0 && (
                  <>
                    <hr className="border-t border-slate-200" />

                    {/* ═══════════════════════════════════════════════════════════════
                        القسم 6: الأسئلة الشائعة وتوجيه الدكتور
                        ═══════════════════════════════════════════════════════════════ */}
                    <section className="space-y-4">
                      <span className="text-xs font-bold text-slate-500 uppercase block">
                        الأسئلة الشائعة وإجابات الدكتور النموذجية (FAQ):
                      </span>
                      <div className="space-y-4">
                        {slide.faqs.map((faq, fIdx) => (
                          <div
                            key={fIdx}
                            className="p-6 rounded-2xl border-2 border-slate-200 bg-white space-y-3"
                          >
                            {/* Question English */}
                            {faq.questionEn && (
                              <div className="flex items-center justify-between gap-2">
                                <div className="font-bold font-sans text-slate-900 text-base md:text-xl dir-ltr text-left">
                                  Q: {faq.questionEn}
                                </div>
                                <button
                                  onClick={() => handleTogglePhraseAudio(faq.questionEn!)}
                                  className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-slate-100 shrink-0"
                                  title="نطق السؤال"
                                >
                                  <Volume2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                            {/* Question Arabic */}
                            <div className="font-bold text-blue-900 text-base md:text-lg dir-rtl text-right">
                              س: {faq.questionAr || faq.question}
                            </div>

                            {/* Answer English Line */}
                            {faq.answerEn && (
                              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm md:text-base font-sans dir-ltr text-left">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <span className="font-bold text-slate-500 text-xs">Answer:</span>
                                  <button
                                    onClick={() => handleTogglePhraseAudio(faq.answerEn!)}
                                    className="p-1 text-slate-400 hover:text-blue-600 rounded-md hover:bg-slate-200 shrink-0"
                                    title="نطق الإجابة"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                {faq.answerEn}
                              </div>
                            )}

                            {/* Answer Arabic Line */}
                            <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-slate-800 text-sm md:text-base font-medium dir-rtl text-right">
                              <span className="font-bold text-blue-900 block text-xs mb-1">
                                الإجابة وتوجيه الدكتور بالعربية:
                              </span>
                              {faq.answerAr || faq.answer}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  </>
                )}

                {/* توجيه الدكتور النهائي للسلايد */}
                {slide.additionalDetails && (
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-start gap-3 font-medium text-xs md:text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block mb-0.5">توجيه الدكتور للمذاكرة والمراجعة:</span>
                      <p>{slide.additionalDetails.replace(/الشريحة/g, 'السلايد').replace(/شريحة/g, 'سلايد')}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ═══════════════════════════════════════════════════════════════
                فاصل جوهري ملاحظ بين كل سلايد والآخر: خطين متوازيين مع شارة فاصلة
                ═══════════════════════════════════════════════════════════════ */}
            {slideIndex < slides.length - 1 && (
              <div className="py-10 flex items-center justify-center">
                <div className="w-full flex items-center gap-4">
                  {/* Left double parallel lines */}
                  <div className="flex-1 space-y-1.5">
                    <div className="h-1 bg-slate-300 w-full rounded-full"></div>
                    <div className="h-1 bg-blue-500 w-full rounded-full"></div>
                  </div>

                  {/* Center Badge */}
                  <div className="shrink-0 px-6 py-2.5 rounded-full bg-gradient-to-r from-slate-900 to-blue-950 text-white font-black text-xs md:text-sm border-2 border-slate-700 shadow-sm flex items-center gap-3">
                    <span>نهاية سلايد {slide.slideNumber}</span>
                    <span className="text-amber-400">❖</span>
                    <span className="text-blue-300 font-extrabold">بداية سلايد {slide.slideNumber + 1}</span>
                  </div>

                  {/* Right double parallel lines */}
                  <div className="flex-1 space-y-1.5">
                    <div className="h-1 bg-slate-300 w-full rounded-full"></div>
                    <div className="h-1 bg-blue-500 w-full rounded-full"></div>
                  </div>
                </div>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
};
