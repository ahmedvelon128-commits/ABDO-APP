import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { SubjectId, Subject, LectureData } from './types';
import { RightSidebar } from './components/RightSidebar';
import { StudyToolbar } from './components/StudyToolbar';
import { ContinuousSlideViewer } from './components/ContinuousSlideViewer';
import { SearchResultsView } from './components/SearchResultsView';
import { SelectionTranslator } from './components/SelectionTranslator';
import { OfflineIndicator } from './components/OfflineIndicator';
import { NotFoundPage } from './components/NotFoundPage';
import { fetchPublishedSubjects, fetchPublishedLectures } from './firebase';
import { buildMergedCatalog } from './utils/catalogStore';
import { getRepoBasePath, isGitHubPagesHost, stripBasePath } from './utils/routing';
import { Sparkles, BookMarked } from 'lucide-react';

const AdminStudio = lazy(() =>
  import('./components/admin/AdminStudio').then((m) => ({ default: m.AdminStudio }))
);

interface ParsedRoute {
  mode: 'student' | 'admin' | 'not_found';
  subjectId: SubjectId;
}

function parseRoute(
  pathname: string,
  search: string,
  hash: string,
  validSubjectIds: Set<string>
): ParsedRoute {
  const relativePath = stripBasePath(pathname);
  const clean = relativePath.toLowerCase();
  const normalizedHash = hash.replace(/^#\/?/, '').replace(/\/+$/, '').toLowerCase();
  const params = new URLSearchParams(search);
  const adminParam = (params.get('admin') || params.get('panel') || params.get('mode') || '').toLowerCase();

  if (
    clean === '/admin' ||
    clean.startsWith('/admin/') ||
    clean === '/control' ||
    clean.startsWith('/control/') ||
    normalizedHash === 'admin' ||
    normalizedHash.startsWith('admin/') ||
    normalizedHash === 'control' ||
    normalizedHash.startsWith('control/') ||
    adminParam === '1' ||
    adminParam === 'true' ||
    adminParam === 'admin' ||
    adminParam === 'control'
  ) {
    return { mode: 'admin', subjectId: 'economics' };
  }

  if (clean === '/' || clean === '/index.html') {
    const hashSubjectMatch = normalizedHash.match(/^subject\/([a-z0-9_\-]+)$/i);
    if (hashSubjectMatch && validSubjectIds.has(hashSubjectMatch[1])) {
      return { mode: 'student', subjectId: hashSubjectMatch[1] };
    }
    return { mode: 'student', subjectId: 'economics' };
  }

  const match = relativePath.match(/^\/subject\/([a-z0-9_\-]+)$/i);
  if (match && validSubjectIds.has(match[1])) {
    return { mode: 'student', subjectId: match[1] };
  }

  return { mode: 'not_found', subjectId: 'economics' };
}

export default function App() {
  const initialCatalog = buildMergedCatalog(null, null);
  const initialValidIds = new Set<string>(initialCatalog.subjects.map((s) => s.id));
  const initialPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const initialSearch = typeof window !== 'undefined' ? window.location.search : '';
  const initialHash = typeof window !== 'undefined' ? window.location.hash : '';
  const initialRoute = parseRoute(initialPath, initialSearch, initialHash, initialValidIds);

  const [subjects, setSubjects] = useState<Subject[]>(initialCatalog.subjects);
  const [lectures, setLectures] = useState<LectureData[]>(initialCatalog.lectures);
  const [routeMode, setRouteMode] = useState<'student' | 'admin' | 'not_found'>(
    initialRoute.mode
  );
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>(
    initialRoute.subjectId
  );
  const [activeLectureId, setActiveLectureId] = useState<string | null>(null);
  const [currentPath, setCurrentPath] = useState<string>(initialPath);
  const [zoomPercent, setZoomPercent] = useState<number>(125); // Default comfortable 125%, up to 250%
  const [isFocusMode, setIsFocusMode] = useState<boolean>(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlideNum, setActiveSlideNum] = useState<number>(1);

  const loadCatalog = useCallback(async () => {
    try {
      const [remoteSubjects, remoteLectures] = await Promise.all([
        fetchPublishedSubjects(),
        fetchPublishedLectures(),
      ]);
      const merged = buildMergedCatalog(remoteSubjects, remoteLectures);
      setSubjects(merged.subjects);
      setLectures(merged.lectures);

      // Re-validate current URL against newly loaded dynamic subjects
      const validIds = new Set(merged.subjects.map((s) => s.id));
      const parsed = parseRoute(
        window.location.pathname,
        window.location.search,
        window.location.hash,
        validIds
      );
      setRouteMode(parsed.mode);
      if (parsed.mode === 'student') {
        setActiveSubjectId(parsed.subjectId);
      }
    } catch {
      const merged = buildMergedCatalog(null, null);
      setSubjects(merged.subjects);
      setLectures(merged.lectures);
    }
  }, []);

  // Sync live published subjects and lectures from Firestore (with instant static + local fallback)
  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  // Listen for browser Back/Forward & hash SPA navigation
  useEffect(() => {
    const handleLocationChange = () => {
      const nextPath = window.location.pathname;
      const validIds = new Set(subjects.map((s) => s.id));
      const parsed = parseRoute(
        nextPath,
        window.location.search,
        window.location.hash,
        validIds
      );
      setCurrentPath(nextPath);
      setRouteMode(parsed.mode);
      if (parsed.mode === 'student') {
        setActiveSubjectId(parsed.subjectId);
        setActiveLectureId(null);
      }
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
    };
  }, [subjects]);

  const navigateToSubject = useCallback((id: SubjectId) => {
    const repoBase = getRepoBasePath();
    if (isGitHubPagesHost()) {
      const targetUrl = id === 'economics' ? `${repoBase}/` : `${repoBase}/#/subject/${id}`;
      window.history.pushState({}, '', targetUrl);
      setCurrentPath(`${repoBase}/`);
    } else {
      const targetPath = id === 'economics' ? '/' : `/subject/${id}`;
      if (
        window.location.pathname !== targetPath ||
        window.location.search !== '' ||
        window.location.hash !== ''
      ) {
        window.history.pushState({}, '', targetPath);
        setCurrentPath(targetPath);
      }
    }
    setRouteMode('student');
    setActiveSubjectId(id);
    setActiveLectureId(null);
    setSearchQuery('');
    setActiveSlideNum(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGoHome = useCallback(() => {
    const repoBase = getRepoBasePath();
    const homeUrl = repoBase ? `${repoBase}/` : '/';
    window.history.pushState({}, '', homeUrl);
    setCurrentPath(homeUrl);
    setRouteMode('student');
    setActiveSubjectId('economics');
    setActiveLectureId(null);
    setSearchQuery('');
    setActiveSlideNum(1);
  }, []);

  // Toggle browser fullscreen & focus mode (ملء الشاشة بالكامل - فارش الصفحة كلها)
  const handleToggleFocusMode = () => {
    setIsFocusMode((prev) => {
      const next = !prev;
      if (next) {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } else {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      }
      return next;
    });
  };

  // Exit focus mode if user presses Esc
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFocusMode) {
        setIsFocusMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode]);

  // 1. STANDALONE ADMIN CONTROL PANEL (/admin) — Independent from student study UI
  if (routeMode === 'admin') {
    return (
      <>
        <Suspense
          fallback={
            <div
              dir="rtl"
              className="min-h-screen bg-slate-50 flex items-center justify-center p-6 text-slate-600 font-bold text-sm"
            >
              جاري تحميل لوحة التحكم المستقلة...
            </div>
          }
        >
          <AdminStudio
            subjects={subjects}
            lectures={lectures}
            onRefreshCatalog={loadCatalog}
            onOpenStudentApp={(subId) => navigateToSubject(subId || 'economics')}
          />
        </Suspense>
        <OfflineIndicator />
      </>
    );
  }

  // 2. CUSTOM FRIENDLY 404 PAGE
  if (routeMode === 'not_found') {
    return (
      <>
        <NotFoundPage attemptedPath={currentPath} onGoHome={handleGoHome} />
        <OfflineIndicator />
      </>
    );
  }

  // 3. STUDENT STUDY HUB
  const activeSubject = subjects.find((s) => s.id === activeSubjectId) || subjects[0];
  const subjectLectures = lectures
    .filter((l) => l.subjectId === activeSubjectId)
    .sort((a, b) => a.lectureNumber - b.lectureNumber);

  const activeLecture =
    subjectLectures.find((l) => l.id === activeLectureId) || subjectLectures[0] || null;

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-900 font-sans selection:bg-blue-600 selection:text-white flex w-full">
      {/* SELECTION TRANSLATOR POPUP (حدد أي كلمة وتترجم وتتنطق فوراً) */}
      <SelectionTranslator />

      {/* OFFLINE CONNECTIVITY INDICATOR */}
      <OfflineIndicator />

      {/* 1. RIGHT VERTICAL SIDEBAR (المواد على جنب يمين بالطول في الشاشة - تختفي عند ملء الشاشة) */}
      {!isFocusMode && (
        <RightSidebar
          subjects={subjects}
          activeSubjectId={activeSubjectId}
          onSelectSubject={navigateToSubject}
          isOpenMobile={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* 2. MAIN READING CANVAS (ملء الشاشة بالكامل - الشرح فارش الصفحة كلها بدون أي تقييد للعرض) */}
      <div
        className={`flex-1 min-w-0 flex flex-col w-full transition-all duration-300 ${
          isFocusMode ? 'mr-0' : 'lg:mr-80'
        }`}
      >
        {/* Top Header with Focus Mode, Zoom up to 250%, PWA Install, and Slide Tracker */}
        <StudyToolbar
          activeSubject={activeSubject}
          activeLecture={activeLecture}
          activeSlideNum={activeSlideNum}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          zoomPercent={zoomPercent}
          onChangeZoom={setZoomPercent}
          isFocusMode={isFocusMode}
          onToggleFocusMode={handleToggleFocusMode}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        {/* Focus Mode Notice Banner */}
        {isFocusMode && (
          <div className="w-full bg-gradient-to-r from-amber-500 via-indigo-600 to-blue-700 text-white text-xs md:text-sm font-bold py-2.5 px-4 md:px-8 shadow-sm flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>وضع ملء الشاشة الكامل مفعل (الشرح فارش الشاشة كلها 100% بدون أي هوامش مقيدة)</span>
            </div>
            <button
              onClick={() => setIsFocusMode(false)}
              className="bg-white/20 hover:bg-white/30 text-white px-3 py-1 rounded-xl text-xs transition-colors border border-white/20 shrink-0"
            >
              إنهاء ملء الشاشة (Esc)
            </button>
          </div>
        )}

        {/* Content Area - 100% FULL WIDTH (فارش الصفحة كلها) */}
        <main className="flex-1 w-full px-3 sm:px-6 lg:px-8 xl:px-12 py-6 space-y-8">
          {/* MULTI-LECTURE SWITCHER (appears automatically when a subject has 2+ lectures) */}
          {subjectLectures.length > 1 && (
            <div className="w-full flex items-center gap-2 overflow-x-auto pb-1">
              {subjectLectures.map((lec) => {
                const isSelected = activeLecture?.id === lec.id;
                return (
                  <button
                    key={lec.id}
                    type="button"
                    onClick={() => {
                      setActiveLectureId(lec.id);
                      setSearchQuery('');
                      setActiveSlideNum(1);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    المحاضرة {lec.lectureNumber}: {lec.titleAr}
                  </button>
                );
              })}
            </div>
          )}

          {/* SEARCH RESULTS VIEW (if search is active) */}
          {searchQuery.trim() && activeLecture ? (
            <SearchResultsView
              query={searchQuery}
              slides={activeLecture.slides}
              onSelectSlide={(slideIdx) => {
                setSearchQuery('');
                setActiveSlideNum(slideIdx + 1);
                setTimeout(() => {
                  const el = document.getElementById(`slide-section-${slideIdx + 1}`);
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
              }}
              onClearSearch={() => setSearchQuery('')}
            />
          ) : activeLecture ? (
            /* CONTINUOUS SLIDES FLOW (السلايدات تحت بعض والشرح تحته والمصطلحات والترجمة ظاهرة دائماً) */
            <div className="space-y-8 w-full">
              {/* Lecture Title Card - Full Width */}
              <div className="w-full bg-white rounded-3xl border border-slate-200/90 p-6 md:p-8 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-700 flex-wrap">
                    <span className="bg-blue-50 border border-blue-200 px-3 py-1 rounded-full">
                      المحاضرة {activeLecture.lectureNumber} (Lecture {activeLecture.lectureNumber})
                    </span>
                    <span>·</span>
                    <span className="text-slate-500">{activeLecture.partInfo}</span>
                  </div>
                  <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
                    {activeLecture.titleAr}
                  </h1>
                  <p className="text-sm md:text-base text-slate-500 font-sans dir-ltr text-right">
                    {activeLecture.title}
                  </p>
                </div>

                <div className="text-xs md:text-sm text-slate-600 font-medium bg-slate-50 p-3.5 rounded-2xl border border-slate-200 self-start md:self-auto flex items-center gap-2">
                  <span>📖</span>
                  <span className="tabular-nums">
                    {activeLecture.slides.length} سلايدات متتابعة في صفحة واحدة للمذاكرة المستمرة
                  </span>
                </div>
              </div>

              {/* ALL SLIDES STACKED UNDER EACH OTHER CONTINUOUSLY WITH ZOOM & AUDIO - FULL WIDTH */}
              <ContinuousSlideViewer
                slides={activeLecture.slides}
                zoomPercent={zoomPercent}
                onActiveSlideChange={setActiveSlideNum}
              />
            </div>
          ) : (
            /* EMPTY SUBJECT PLACEHOLDER */
            <div className="w-full bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto shadow-2xs">
                <BookMarked className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h2 className="text-xl font-bold text-slate-900">
                  مقرر {activeSubject.nameAr} ({activeSubject.nameEn})
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  هذا المقرر جاهز ومخصص لاستقبال شرح ومذكرات الدكتور الخاصة به. بمجرد إضافة المحاضرات ستظهر هنا فوراً منظمة بالسلايدات والمصطلحات.
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Quiet Footer - Full Width */}
        <footer className="mt-auto border-t border-slate-200 py-6 bg-white text-center text-xs text-slate-400 w-full">
          <div className="w-full px-4">
            منصة المذاكرة الجامعية الشاملة · متطابقة مع ألفاظ ملف الدكتور والشرح بالتفصيل
          </div>
        </footer>
      </div>
    </div>
  );
}
