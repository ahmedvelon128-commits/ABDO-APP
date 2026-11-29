import React from 'react';
import { Subject, LectureData, SubjectId } from '../types';
import {
  TrendingUp,
  Landmark,
  Calculator,
  ReceiptText,
  Briefcase,
  Scale,
  BookOpen,
  Sliders,
  Sparkles,
  GraduationCap,
  ArrowRightLeft,
  Search,
} from 'lucide-react';

interface SubjectHeaderProps {
  subjects: Subject[];
  activeSubject: Subject;
  lectures: LectureData[];
  activeLecture: LectureData | null;
  onSelectSubject: (id: SubjectId) => void;
  onSelectLecture: (lec: LectureData) => void;
  activeStudyMode: 'slides' | 'models' | 'flashcards' | 'quiz' | 'comparisons';
  onChangeStudyMode: (mode: 'slides' | 'models' | 'flashcards' | 'quiz' | 'comparisons') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenAddModal: () => void;
}

const ICONS_MAP: Record<string, React.ReactNode> = {
  TrendingUp: <TrendingUp className="w-4 h-4" />,
  Landmark: <Landmark className="w-4 h-4" />,
  Calculator: <Calculator className="w-4 h-4" />,
  ReceiptText: <ReceiptText className="w-4 h-4" />,
  Briefcase: <Briefcase className="w-4 h-4" />,
  Scale: <Scale className="w-4 h-4" />,
};

export const SubjectHeader: React.FC<SubjectHeaderProps> = ({
  subjects,
  activeSubject,
  lectures,
  activeLecture,
  onSelectSubject,
  onSelectLecture,
  activeStudyMode,
  onChangeStudyMode,
  searchQuery,
  onSearchChange,
  onOpenAddModal,
}) => {
  return (
    <div className="space-y-6">
      {/* 1. Six Subjects Horizontal Selector Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-3 overflow-x-auto scrollbar-none">
        <div className="flex items-center gap-2 min-w-max">
          {subjects.map((s) => {
            const isActive = s.id === activeSubject.id;
            const subjectLecturesCount = lectures.filter((l) => l.subjectId === s.id).length;

            return (
              <button
                key={s.id}
                onClick={() => onSelectSubject(s.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200/60'
                }`}
              >
                <span className={isActive ? 'text-blue-400' : 'text-slate-500'}>
                  {ICONS_MAP[s.iconName] || <BookOpen className="w-4 h-4" />}
                </span>
                <span>{s.nameAr}</span>
                <span
                  className={`text-[11px] px-1.5 py-0.2 rounded-md font-mono ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-200/70 text-slate-600'
                  }`}
                >
                  {subjectLecturesCount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Current Subject Hero & Overview */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 md:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                {activeSubject.code}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-500 font-medium">{activeSubject.nameEn}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              مقرر {activeSubject.nameAr}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed">
              {activeSubject.description}
            </p>
          </div>

          {/* Quick Search */}
          <div className="w-full lg:w-72 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="بحث سريع في المصطلحات والأسئلة..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pr-10 pl-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
              />
            </div>
          </div>
        </div>

        {/* 3. Lectures Selector inside Subject */}
        <div className="pt-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              المحاضرات المسجلة في هذا المقرر:
            </span>
            <button
              onClick={onOpenAddModal}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
            >
              + إضافة محاضرة جديدة
            </button>
          </div>

          {lectures.filter((l) => l.subjectId === activeSubject.id).length === 0 ? (
            <div className="p-6 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50 space-y-2">
              <p className="text-xs text-slate-600 font-medium">
                لم يتم إدراج محاضرات في مادة ({activeSubject.nameAr}) بعد.
              </p>
              <button
                onClick={onOpenAddModal}
                className="text-xs font-bold px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors inline-block"
              >
                الصق ملف الشرح الآن (+ إضافة أول محاضرة)
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {lectures
                .filter((l) => l.subjectId === activeSubject.id)
                .map((lec) => {
                  const isLecActive = activeLecture?.id === lec.id;
                  return (
                    <button
                      key={lec.id}
                      onClick={() => onSelectLecture(lec)}
                      className={`text-right p-4 rounded-xl border transition-all text-xs space-y-1.5 ${
                        isLecActive
                          ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-500 shadow-2xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 line-clamp-1">
                          {lec.titleAr}
                        </span>
                        <span className="text-[11px] font-mono text-blue-600 shrink-0 font-bold">
                          {lec.slides.length} سلايدات
                        </span>
                      </div>
                      <div className="text-slate-500 line-clamp-1 dir-ltr text-left font-sans">
                        {lec.title}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {lec.partInfo}
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        {/* 4. Active Study Modes (Segmented Controls) */}
        {activeLecture && (
          <div className="mt-8 pt-6 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-500 uppercase block mb-3">
              أنماط وأدوات المذاكرة التفاعلية:
            </span>
            <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-xl">
              <button
                onClick={() => onChangeStudyMode('slides')}
                className={`flex-1 min-w-[140px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeStudyMode === 'slides'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                <span>شرح السلايدات التفصيلي</span>
              </button>

              <button
                onClick={() => onChangeStudyMode('models')}
                className={`flex-1 min-w-[140px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeStudyMode === 'models'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Scale className="w-3.5 h-3.5 text-indigo-600" />
                <span>المخططات والمحاكاة التفاعلية</span>
              </button>

              <button
                onClick={() => onChangeStudyMode('flashcards')}
                className={`flex-1 min-w-[140px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeStudyMode === 'flashcards'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>بطاقات الحفظ والنطق</span>
              </button>

              <button
                onClick={() => onChangeStudyMode('quiz')}
                className={`flex-1 min-w-[140px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeStudyMode === 'quiz'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
                <span>بنك أسئلة المحاضرة MCQ</span>
              </button>

              <button
                onClick={() => onChangeStudyMode('comparisons')}
                className={`flex-1 min-w-[140px] py-2 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeStudyMode === 'comparisons'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ArrowRightLeft className="w-3.5 h-3.5 text-purple-600" />
                <span>جداول المقارنات الشاملة</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
