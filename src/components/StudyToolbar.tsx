import React from 'react';
import { Subject, LectureData } from '../types';
import { Menu, Search, ZoomIn, ZoomOut, Maximize2, Minimize2 } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface StudyToolbarProps {
  activeSubject: Subject;
  activeLecture: LectureData | null;
  activeSlideNum?: number;
  onOpenMobileMenu: () => void;
  zoomPercent: number;
  onChangeZoom: (newZoom: number) => void;
  isFocusMode: boolean;
  onToggleFocusMode: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const StudyToolbar: React.FC<StudyToolbarProps> = ({
  activeSubject,
  activeLecture,
  activeSlideNum = 1,
  onOpenMobileMenu,
  zoomPercent,
  onChangeZoom,
  isFocusMode,
  onToggleFocusMode,
  searchQuery,
  onSearchChange,
}) => {
  const zoomPresets = [100, 130, 160, 200, 250];

  const handleZoomOut = () => {
    const next = Math.max(100, zoomPercent - 25);
    onChangeZoom(next);
  };

  const handleZoomIn = () => {
    const next = Math.min(250, zoomPercent + 25);
    onChangeZoom(next);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8 xl:px-12 h-20 flex items-center justify-between gap-4">
        {/* Right side: Mobile Menu Button + Current Subject Title */}
        <div className="flex items-center gap-3">
          {!isFocusMode && (
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
              title="فتح قائمة المواد"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div>
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-200 font-mono">
                {activeSubject.code}
              </span>
              <span className="font-black text-slate-900 text-base md:text-lg">
                مقرر {activeSubject.nameAr}
              </span>
              {activeLecture && (
                <span className="bg-blue-600 text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full shadow-2xs">
                  سلايد {activeSlideNum}
                </span>
              )}
            </div>
            {activeLecture && (
              <span className="text-xs text-slate-500 font-medium hidden sm:inline-block">
                {activeLecture.titleAr} ({activeLecture.partInfo})
              </span>
            )}
          </div>
        </div>

        {/* Center / Left side: Focus Mode Toggle + Zoom up to 250% + Search */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Search */}
          <div className="relative w-36 sm:w-48 hidden lg:block">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="بحث في السلايدات..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pr-9 pl-3 py-1.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
            />
          </div>

          {/* ZOOM CONTROLLER UP TO 250% (تحكم بالزوم حتى 250 في المية) */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200">
            <button
              onClick={handleZoomOut}
              disabled={zoomPercent <= 100}
              className="p-1.5 rounded-xl text-slate-700 hover:bg-white hover:text-slate-900 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="تصغير الشاشة (-25%)"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            {/* Current Zoom Percentage Badge */}
            <span className="px-2 py-0.5 text-xs font-black font-mono text-blue-700 bg-white rounded-lg shadow-2xs border border-slate-200 min-w-[50px] text-center">
              {zoomPercent}%
            </span>

            <button
              onClick={handleZoomIn}
              disabled={zoomPercent >= 250}
              className="p-1.5 rounded-xl text-slate-700 hover:bg-white hover:text-slate-900 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="تكبير الشاشة (+25%) حتى 250%"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            {/* Quick Presets (hidden on tiny screens) */}
            <div className="hidden sm:flex items-center gap-1 mr-1 border-r border-slate-200 pr-1">
              {zoomPresets.map((preset) => (
                <button
                  key={preset}
                  onClick={() => onChangeZoom(preset)}
                  className={`px-2 py-0.5 text-[11px] font-bold rounded-lg transition-all ${
                    zoomPercent === preset
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  {preset}%
                </button>
              ))}
            </div>
          </div>

          {/* PWA IN-APP INSTALL BUTTON (Android / Desktop / iOS Safari) */}
          <PWAInstallButton />

          {/* FULLSCREEN / FULL FOCUS MODE TOGGLE (ملء الشاشة والتركيز الكامل على الشرح) */}
          <button
            onClick={onToggleFocusMode}
            className={`px-3 sm:px-4 py-2 rounded-2xl font-bold text-xs sm:text-sm flex items-center gap-2 transition-all shadow-xs border ${
              isFocusMode
                ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600 shadow-md ring-2 ring-amber-300'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-700'
            }`}
            title={isFocusMode ? 'الخروج من وضع ملء الشاشة' : 'تفعيل ملء الشاشة والتركيز الكامل على الشرح'}
          >
            {isFocusMode ? (
              <>
                <Minimize2 className="w-4 h-4" />
                <span className="hidden sm:inline">إنهاء ملء الشاشة</span>
                <span className="sm:hidden">إنهاء</span>
              </>
            ) : (
              <>
                <Maximize2 className="w-4 h-4" />
                <span className="hidden sm:inline">ملء الشاشة والتركيز</span>
                <span className="sm:hidden">تركيز</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
