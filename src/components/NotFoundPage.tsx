import React from 'react';
import { BookOpen, Home, Compass } from 'lucide-react';

interface NotFoundPageProps {
  attemptedPath: string;
  onGoHome: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ attemptedPath, onGoHome }) => {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-slate-100/80 flex items-center justify-center p-6 font-sans"
    >
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-8 md:p-10 text-center space-y-6">
        <div className="w-20 h-20 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-200">
          <Compass className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <div className="inline-block px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-mono text-xs font-bold">
            404 · Page Not Found
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-slate-900">
            الصفحة دي مش موجودة!
          </h1>
          <p className="text-sm md:text-base text-slate-600 leading-relaxed">
            الرابط اللي فتحته (<span className="font-mono text-slate-800 dir-ltr inline-block">{attemptedPath}</span>) مش موجود في المنصة أو اتغيّر، بس كل المحاضرات والمواد جاهزة ومستنياك في الصفحة الرئيسية.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={onGoHome}
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black text-sm md:text-base flex items-center justify-center gap-2 transition-all shadow-sm"
          >
            <Home className="w-5 h-5" />
            <span>ارجع لصفحة المذاكرة الرئيسية</span>
          </button>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-400">
          <BookOpen className="w-4 h-4" />
          <span>منصة المذاكرة الجامعية الشاملة · University Study Hub</span>
        </div>
      </div>
    </div>
  );
};
