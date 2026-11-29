import React from 'react';
import { SubjectId, Subject } from '../types';
import { Plus, BookOpen, GraduationCap } from 'lucide-react';

interface NavbarProps {
  subjects: Subject[];
  activeSubjectId: SubjectId;
  onSelectSubject: (id: SubjectId) => void;
  onOpenAddModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  subjects,
  activeSubjectId,
  onSelectSubject,
  onOpenAddModal,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Wordmark (Single text element) */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-700 to-indigo-600 flex items-center justify-center text-white shadow-2xs">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 font-sans">
            منصة المذاكرة الجامعية
          </span>
        </div>

        {/* Zone 2: 6 Nav Links (Single line, text with hover underlines) */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-semibold text-slate-600">
          {subjects.map((sub) => {
            const isActive = sub.id === activeSubjectId;
            return (
              <button
                key={sub.id}
                onClick={() => onSelectSubject(sub.id)}
                className={`transition-colors whitespace-nowrap py-1 relative ${
                  isActive
                    ? 'text-blue-700 font-bold border-b-2 border-blue-600'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sub.nameAr}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1-2 Primary Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={onOpenAddModal}
            className="px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors inline-flex items-center gap-1.5 shadow-2xs whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة محاضرة جديدة</span>
          </button>
        </div>
      </div>
    </header>
  );
};
