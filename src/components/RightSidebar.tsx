import React from 'react';
import { Subject, SubjectId } from '../types';
import {
  TrendingUp,
  Landmark,
  Calculator,
  ReceiptText,
  Briefcase,
  Scale,
  GraduationCap,
  BookMarked,
  Check,
} from 'lucide-react';

interface RightSidebarProps {
  subjects: Subject[];
  activeSubjectId: SubjectId;
  onSelectSubject: (id: SubjectId) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const ICONS_MAP: Record<string, React.ReactNode> = {
  TrendingUp: <TrendingUp className="w-5 h-5" />,
  Landmark: <Landmark className="w-5 h-5" />,
  Calculator: <Calculator className="w-5 h-5" />,
  ReceiptText: <ReceiptText className="w-5 h-5" />,
  Briefcase: <Briefcase className="w-5 h-5" />,
  Scale: <Scale className="w-5 h-5" />,
};

export const RightSidebar: React.FC<RightSidebarProps> = ({
  subjects,
  activeSubjectId,
  onSelectSubject,
  isOpenMobile,
  onCloseMobile,
}) => {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar Panel (Right side in RTL) */}
      <aside
        className={`fixed top-0 bottom-0 right-0 z-50 w-72 sm:w-80 bg-white border-l border-slate-200/90 shadow-lg lg:shadow-none flex flex-col transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand & Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-xs">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-black text-slate-900 text-base leading-tight">
                المواد الدراسية
              </h1>
              <span className="text-xs text-slate-400 font-medium tabular-nums">
                {subjects.length} مقررات جامعية
              </span>
            </div>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {/* Subjects Vertical List */}
        <div className="p-4 flex-1 overflow-y-auto space-y-2.5">
          <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            اختر المادة للمذاكرة:
          </div>

          {subjects.map((sub) => {
            const isActive = sub.id === activeSubjectId;

            return (
              <button
                key={sub.id}
                onClick={() => {
                  onSelectSubject(sub.id);
                  onCloseMobile();
                }}
                className={`w-full text-right p-4 rounded-2xl border-2 transition-all flex items-start justify-between gap-3 ${
                  isActive
                    ? 'border-blue-600 bg-blue-50/80 shadow-xs ring-1 ring-blue-500'
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {ICONS_MAP[sub.iconName] || <BookMarked className="w-5 h-5" />}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 text-sm md:text-base">
                        {sub.nameAr}
                      </span>
                      {isActive && (
                        <Check className="w-4 h-4 text-blue-600 stroke-[3]" />
                      )}
                    </div>
                    <div className="text-xs text-slate-500 font-sans dir-ltr text-right">
                      {sub.nameEn}
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      {sub.code}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 self-center">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      sub.lecturesCount > 0
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {sub.lecturesCount > 0 ? `${sub.lecturesCount} محاضرة` : 'قريباً'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer Information */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/80 text-xs text-slate-600 space-y-1">
          <div className="font-bold text-slate-800">💡 جاهز للمذاكرة:</div>
          <p className="text-[11px] leading-relaxed text-slate-500">
            مادة الاقتصاد تضم المحاضرة 1 بالكامل (السلايدات 1 إلى 5) مع النطق والترجمة والشرح.
          </p>
        </div>
      </aside>
    </>
  );
};
