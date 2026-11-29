import React, { useState, useEffect, useRef } from 'react';
import type { User } from 'firebase/auth';
import {
  Subject,
  LectureData,
  SlideData,
  AdminAssistantResponse,
} from '../../types';
import {
  subscribeAuthState,
  signInAdminWithGoogle,
  signOutAdmin,
  isVerifiedAdminUser,
  upsertSubjectInFirestore,
  upsertLectureInFirestore,
  deleteLectureInFirestore,
  deleteSubjectInFirestore,
} from '../../firebase';
import {
  normalizeSlide,
  slugifyId,
  saveLocalLecture,
  removeLocalLecture,
  saveLocalSubject,
  removeLocalSubject,
  getLocalLectures,
  getLocalSubjects,
  getDeletedLectureIds,
  getDeletedSubjectIds,
  clearLocalPendingOverrides,
  hasLocalPendingChanges,
} from '../../utils/catalogStore';
import { getStudentHomeUrl, getAdminPanelUrl } from '../../utils/routing';
import { SlideEditorModal } from './SlideEditorModal';
import { QuickBulkPasteModal } from './QuickBulkPasteModal';
import {
  Send,
  Plus,
  Trash2,
  Pencil,
  ExternalLink,
  Copy,
  Check,
  Cloud,
  CloudOff,
  Loader2,
  Menu,
  X,
  BookOpen,
  MessageSquare,
  FolderKanban,
  ArrowUpRight,
  LogOut,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  CopyPlus,
  FileText,
  Download,
  Upload,
  Search,
  RotateCcw,
  Settings2,
} from 'lucide-react';

interface AdminStudioProps {
  subjects: Subject[];
  lectures: LectureData[];
  onRefreshCatalog: () => Promise<void>;
  onOpenStudentApp: (subjectId?: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actionSummary?: string;
  applied?: boolean;
  targetSubjectId?: string;
  pendingAction?: AdminAssistantResponse;
  error?: boolean;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'أهلاً بك في لوحة التحكم الذكية. تقدر تكلمني بالعامية زي شات جي بي تي: ابعتلي أمر مباشر (مثل: "ضيف محاضرة 2 في المحاسبة") أو الصقلي ملف شرح الدكتور كامل وأنا أنسّقه وأضيفه فوراً بدون ما أحذف ولا كلمة، أو استخدم تبويب "إدارة المحتوى" لكل أزرار الإضافة والتعديل والترتيب والتكرار مجاناً في أي وقت.',
};

const STARTER_PROMPTS = [
  'ضيف محاضرة جديدة في مادة المحاسبة بعنوان المعادلة المحاسبية من 3 سلايدات مع الشرح والمصطلحات',
  'ضيف سلايد جديد في المحاضرة 1 في مادة الاقتصاد عن تكلفة الفرصة البديلة (Opportunity Cost)',
  'ضيف مادة جديدة اسمها سلوك تنظيمي (Organizational Behavior) كودها OB 101',
  'لصقتلك نص سلايدات المحاضرة الجديدة من الدكتور — نسّقها بدون حذف أي كلمة وضيفها في الاقتصاد',
];

const SUBJECT_ICON_OPTIONS = [
  { value: 'BookMarked', label: 'كتاب' },
  { value: 'TrendingUp', label: 'اقتصاد' },
  { value: 'Landmark', label: 'سياسة' },
  { value: 'Calculator', label: 'رياضيات' },
  { value: 'ReceiptText', label: 'محاسبة' },
  { value: 'Briefcase', label: 'إدارة' },
  { value: 'Scale', label: 'قانون' },
];

export const AdminStudio: React.FC<AdminStudioProps> = ({
  subjects,
  lectures,
  onRefreshCatalog,
  onOpenStudentApp,
}) => {
  const [activeTab, setActiveTab] = useState<'assistant' | 'content' | 'tools'>('assistant');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    subjects[0]?.id || 'economics'
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [contentSearch, setContentSearch] = useState('');

  // Cloud auth (optional 1-click Google connect, zero password)
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncingPending, setSyncingPending] = useState(false);
  const [pendingLocalCount, setPendingLocalCount] = useState<number>(0);

  // Toast feedback
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Copy link feedback
  const [copiedTarget, setCopiedTarget] = useState<'student' | 'admin' | null>(null);

  // Add / Edit Subject inline form
  const [subjectFormMode, setSubjectFormMode] = useState<'closed' | 'create' | 'edit'>('closed');
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [subNameAr, setSubNameAr] = useState('');
  const [subNameEn, setSubNameEn] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subDesc, setSubDesc] = useState('');
  const [subIcon, setSubIcon] = useState('BookMarked');
  const [confirmDeleteSubjectId, setConfirmDeleteSubjectId] = useState<string | null>(null);

  // Manual Editor Modal & Bulk Paste Modal states
  const [editorState, setEditorState] = useState<{
    mode: 'create_lecture' | 'edit_lecture' | 'add_slide' | 'edit_slide';
    lecture?: LectureData;
    slide?: SlideData;
  } | null>(null);
  const [showBulkPaste, setShowBulkPaste] = useState(false);

  // Inline delete confirmation (never uses window.confirm)
  const [confirmDeleteLectureId, setConfirmDeleteLectureId] = useState<string | null>(null);
  const [confirmDeleteSlideKey, setConfirmDeleteSlideKey] = useState<string | null>(null);

  // ChatGPT-style Assistant state
  const [autoApply, setAutoApply] = useState<boolean>(true);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatLoading, setChatLoading] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileImportRef = useRef<HTMLInputElement>(null);
  const isCloudAdmin = isVerifiedAdminUser(currentUser);

  const showToast = (type: 'success' | 'error' | 'info', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 5000);
  };

  const refreshPendingCounter = () => {
    const count =
      getLocalSubjects().length +
      getLocalLectures().length +
      getDeletedLectureIds().length +
      getDeletedSubjectIds().length;
    setPendingLocalCount(count);
  };

  useEffect(() => {
    refreshPendingCounter();
    const unsub = subscribeAuthState((user) => {
      setCurrentUser(user);
    });
    return unsub;
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  useEffect(() => {
    if (subjects.length > 0 && !subjects.some((s) => s.id === selectedSubjectId)) {
      setSelectedSubjectId(subjects[0].id);
    }
  }, [subjects, selectedSubjectId]);

  // -------------------------------------------------------------------------
  // Persistence Helpers (Cloud Firestore when connected, instant local save otherwise)
  // -------------------------------------------------------------------------
  const persistSubject = async (subject: Subject, orderIndex?: number) => {
    if (isCloudAdmin) {
      await upsertSubjectInFirestore(subject, orderIndex ?? subjects.length + 1);
      await onRefreshCatalog();
      showToast('success', `تم حفظ ونشر مادة "${subject.nameAr}" في السحابة لكل الطلاب.`);
    } else {
      saveLocalSubject(subject);
      refreshPendingCounter();
      await onRefreshCatalog();
      showToast(
        'info',
        `تم حفظ مادة "${subject.nameAr}" محلياً. اضغط "تفعيل النشر لكل الطلاب" لنشرها لكل الموبايلات.`
      );
    }
  };

  const removeSubject = async (subject: Subject) => {
    const relatedLectures = lectures.filter((l) => l.subjectId === subject.id);
    if (isCloudAdmin) {
      for (const lec of relatedLectures) {
        await deleteLectureInFirestore(lec.id);
        removeLocalLecture(lec.id);
      }
      await deleteSubjectInFirestore(subject.id);
      removeLocalSubject(subject.id);
      await onRefreshCatalog();
      showToast('success', `تم حذف مادة "${subject.nameAr}" من السحابة بنجاح.`);
    } else {
      for (const lec of relatedLectures) {
        removeLocalLecture(lec.id);
      }
      removeLocalSubject(subject.id);
      refreshPendingCounter();
      await onRefreshCatalog();
      showToast('info', `تم حذف مادة "${subject.nameAr}" محلياً.`);
    }
    setConfirmDeleteSubjectId(null);
  };

  const persistLecture = async (lecture: LectureData) => {
    const parentSubject = subjects.find((s) => s.id === lecture.subjectId);
    const parentIdx = subjects.findIndex((s) => s.id === lecture.subjectId);

    if (isCloudAdmin) {
      await upsertLectureInFirestore(
        lecture,
        parentSubject,
        parentIdx >= 0 ? parentIdx : subjects.length
      );
      await onRefreshCatalog();
      showToast(
        'success',
        `تم نشر "${lecture.titleAr}" في السحابة — ستظهر لكل الطلاب بمجرد عمل ريفريش.`
      );
    } else {
      saveLocalLecture(lecture);
      refreshPendingCounter();
      await onRefreshCatalog();
      showToast(
        'info',
        `تم حفظ "${lecture.titleAr}" ويمكنك معاينتها الآن. اضغط "تفعيل النشر لكل الطلاب" لنشرها لكل الأجهزة.`
      );
    }
  };

  const removeLecture = async (lecture: LectureData) => {
    if (isCloudAdmin) {
      await deleteLectureInFirestore(lecture.id);
      removeLocalLecture(lecture.id);
      await onRefreshCatalog();
      showToast('success', `تم حذف "${lecture.titleAr}" من السحابة بنجاح.`);
    } else {
      removeLocalLecture(lecture.id);
      refreshPendingCounter();
      await onRefreshCatalog();
      showToast('info', `تم حذف "${lecture.titleAr}" محلياً.`);
    }
    setConfirmDeleteLectureId(null);
  };

  const handleDuplicateLecture = async (lecture: LectureData) => {
    const existingInSub = lectures.filter((l) => l.subjectId === lecture.subjectId);
    const nextNum =
      existingInSub.reduce((max, l) => Math.max(max, l.lectureNumber), 0) + 1;
    const copy: LectureData = {
      ...lecture,
      id: slugifyId(`${lecture.subjectId}-lec-${nextNum}-copy`, 'lec'),
      lectureNumber: nextNum,
      title: `${lecture.title} (Copy)`,
      titleAr: `${lecture.titleAr} (نسخة)`,
      slides: lecture.slides.map((s, i) => ({ ...s, id: Date.now() + i })),
    };
    await persistLecture(copy);
  };

  const handleDuplicateSlide = async (lecture: LectureData, slide: SlideData) => {
    const nextNum =
      lecture.slides.reduce((max, s) => Math.max(max, s.slideNumber), 0) + 1;
    const cloned: SlideData = {
      ...slide,
      id: Date.now(),
      slideNumber: nextNum,
      title: `${slide.title} (نسخة)`,
    };
    const updatedSlides = [...lecture.slides, cloned].sort(
      (a, b) => a.slideNumber - b.slideNumber
    );
    await persistLecture({
      ...lecture,
      partInfo: `${updatedSlides.length} سلايدات متتابعة`,
      slides: updatedSlides,
    });
  };

  const handleMoveSlide = async (
    lecture: LectureData,
    slideIndex: number,
    direction: 'up' | 'down'
  ) => {
    const targetIdx = direction === 'up' ? slideIndex - 1 : slideIndex + 1;
    if (targetIdx < 0 || targetIdx >= lecture.slides.length) return;

    const reordered = [...lecture.slides];
    const [moved] = reordered.splice(slideIndex, 1);
    reordered.splice(targetIdx, 0, moved);

    const renumbered = reordered.map((s, idx) => ({
      ...s,
      slideNumber: idx + 1,
    }));

    await persistLecture({
      ...lecture,
      slides: renumbered,
    });
  };

  const handleDeleteSlide = async (lecture: LectureData, slide: SlideData) => {
    const remaining = lecture.slides
      .filter((s) => !(s.slideNumber === slide.slideNumber && s.id === slide.id))
      .map((s, idx) => ({ ...s, slideNumber: idx + 1 }));
    await persistLecture({
      ...lecture,
      partInfo: `${remaining.length} سلايدات متتابعة`,
      slides: remaining,
    });
    setConfirmDeleteSlideKey(null);
  };

  // One-click Google Cloud Connect + Automatic Sync of Pending Changes & Base Catalog
  const handleConnectCloud = async () => {
    setAuthBusy(true);
    try {
      const user = await signInAdminWithGoogle();
      if (!isVerifiedAdminUser(user)) {
        showToast(
          'error',
          `الحساب (${user.email}) غير مسجل كمالك للتطبيق. سجّل بحساب المالك المعتمد لتفعيل النشر السحابي.`
        );
        return;
      }
      setCurrentUser(user);
      showToast('success', 'تم ربط النشر السحابي بنجاح — كل تعديل سيصل لكل الطلاب فوراً.');

      if (hasLocalPendingChanges()) {
        await syncAllCatalogToCloud(user);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        showToast('error', 'تعذّر إتمام الربط السريع بحساب جوجل. حاول مرة أخرى.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const syncAllCatalogToCloud = async (explicitUser?: User | null) => {
    const activeUser = explicitUser ?? currentUser;
    if (!isVerifiedAdminUser(activeUser)) {
      await handleConnectCloud();
      return;
    }

    setSyncingPending(true);
    try {
      for (let i = 0; i < subjects.length; i++) {
        await upsertSubjectInFirestore(subjects[i], i);
      }
      for (const lec of lectures) {
        const parent = subjects.find((s) => s.id === lec.subjectId);
        await upsertLectureInFirestore(lec, parent);
      }
      for (const delId of getDeletedLectureIds()) {
        try {
          await deleteLectureInFirestore(delId);
        } catch {
          // Ignore if doc did not exist remotely
        }
      }
      for (const delSubId of getDeletedSubjectIds()) {
        try {
          await deleteSubjectInFirestore(delSubId);
        } catch {
          // Ignore
        }
      }

      clearLocalPendingOverrides();
      refreshPendingCounter();
      await onRefreshCatalog();
      showToast('success', 'تمت مزامنة ونشر كل المواد والمحاضرات في السحابة لجميع الطلاب.');
    } catch {
      showToast('error', 'حدث خطأ أثناء المزامنة مع السحابة. حاول مرة أخرى.');
    } finally {
      setSyncingPending(false);
    }
  };

  // Backup Export / Import (100% Free JSON File)
  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      version: 1,
      subjects,
      lectures,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-hub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('success', 'تم تنزيل النسخة الاحتياطية (JSON) بنجاح.');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const importedSubjects: Subject[] = Array.isArray(parsed.subjects) ? parsed.subjects : [];
      const importedLectures: LectureData[] = Array.isArray(parsed.lectures)
        ? parsed.lectures
        : [];
      if (importedSubjects.length === 0 && importedLectures.length === 0) {
        showToast('error', 'الملف لا يحتوي على مواد أو محاضرات صالحة.');
        return;
      }
      for (let i = 0; i < importedSubjects.length; i++) {
        await persistSubject(importedSubjects[i], i);
      }
      for (const lec of importedLectures) {
        await persistLecture(lec);
      }
      showToast(
        'success',
        `تم استيراد ${importedSubjects.length} مواد و ${importedLectures.length} محاضرات بنجاح.`
      );
    } catch {
      showToast('error', 'تعذّر قراءة ملف النسخة الاحتياطية. تأكد أنه ملف JSON صحيح.');
    } finally {
      if (fileImportRef.current) fileImportRef.current.value = '';
    }
  };

  // -------------------------------------------------------------------------
  // Execute Structured Action Returned by the AI Assistant
  // -------------------------------------------------------------------------
  const executeAssistantAction = async (
    resp: AdminAssistantResponse
  ): Promise<{ summary: string; subjectId?: string }> => {
    const targetSubId = resp.subjectId || selectedSubjectId || 'economics';

    if (resp.actionType === 'create_subject' && resp.subject) {
      const nameAr = resp.subject.nameAr?.trim() || 'مادة جديدة';
      const nameEn = resp.subject.nameEn?.trim() || nameAr;
      const newSub: Subject = {
        id: slugifyId(resp.subject.id || nameEn, 'sub').replace(/-/g, '_'),
        nameAr,
        nameEn,
        code: (resp.subject.code || 'NEW 101').toUpperCase().slice(0, 32),
        color: 'from-blue-600 to-indigo-700',
        badgeBg: 'bg-blue-50 border-blue-200',
        badgeText: 'text-blue-700',
        iconName: 'BookMarked',
        lecturesCount: 0,
        description:
          resp.subject.description?.trim() || `مقرر ${nameAr} (${nameEn}) للشرح والمذاكرة.`,
      };
      await persistSubject(newSub);
      setSelectedSubjectId(newSub.id);
      return {
        summary: `تمت إضافة مادة "${newSub.nameAr}" (${newSub.code}).`,
        subjectId: newSub.id,
      };
    }

    if (resp.actionType === 'create_lecture' && resp.lecture) {
      const subId = resp.lecture.subjectId || targetSubId;
      const existingInSub = lectures.filter((l) => l.subjectId === subId);
      const lecNum =
        typeof resp.lecture.lectureNumber === 'number' && resp.lecture.lectureNumber >= 1
          ? resp.lecture.lectureNumber
          : existingInSub.length + 1;

      const rawSlides =
        resp.lecture.slides && resp.lecture.slides.length > 0
          ? resp.lecture.slides
          : resp.slides || [];
      const normalizedSlides = rawSlides.map((s, idx) => normalizeSlide(s, idx + 1));

      const titleEn = resp.lecture.title?.trim() || `Lecture ${lecNum}`;
      const titleAr = resp.lecture.titleAr?.trim() || `المحاضرة ${lecNum}`;

      const newLecture: LectureData = {
        id: slugifyId(resp.lecture.id || `${subId}-lec-${lecNum}-${titleEn}`, 'lec'),
        subjectId: subId,
        lectureNumber: lecNum,
        title: titleEn,
        titleAr,
        partInfo:
          resp.lecture.partInfo?.trim() || `${normalizedSlides.length} سلايدات متتابعة`,
        description:
          resp.lecture.description?.trim() || `شرح تفصيلي ومنظم لمحاضرة ${titleAr}.`,
        slides: normalizedSlides,
      };

      await persistLecture(newLecture);
      setSelectedSubjectId(subId);
      return {
        summary: `تمت إضافة "${newLecture.titleAr}" (${normalizedSlides.length} سلايدات).`,
        subjectId: subId,
      };
    }

    if (
      (resp.actionType === 'add_slides' || resp.actionType === 'update_slide') &&
      resp.slides &&
      resp.slides.length > 0
    ) {
      const targetLecture =
        lectures.find((l) => l.id === resp.targetLectureId) ||
        lectures.find((l) => l.subjectId === targetSubId);

      if (!targetLecture) {
        const normalizedSlides = resp.slides.map((s, idx) => normalizeSlide(s, idx + 1));
        const subObj = subjects.find((s) => s.id === targetSubId);
        const created: LectureData = {
          id: slugifyId(`${targetSubId}-lec-1`, 'lec'),
          subjectId: targetSubId,
          lectureNumber: 1,
          title: `${subObj?.nameEn || 'Course'} - Lecture 1`,
          titleAr: `المحاضرة 1 — ${subObj?.nameAr || ''}`,
          partInfo: `${normalizedSlides.length} سلايدات متتابعة`,
          description: 'شرح منظم ومفصل لمحتوى المحاضرة.',
          slides: normalizedSlides,
        };
        await persistLecture(created);
        setSelectedSubjectId(targetSubId);
        return {
          summary: `تم إنشاء "${created.titleAr}" وإضافة ${normalizedSlides.length} سلايد.`,
          subjectId: targetSubId,
        };
      }

      let updatedSlides = [...targetLecture.slides];
      if (resp.actionType === 'add_slides') {
        const startNum =
          updatedSlides.reduce((max, s) => Math.max(max, s.slideNumber), 0) + 1;
        const appended = resp.slides.map((s, idx) => normalizeSlide(s, startNum + idx));
        updatedSlides = [...updatedSlides, ...appended];
      } else {
        for (const incoming of resp.slides) {
          const normalized = normalizeSlide(incoming, incoming.slideNumber || 1);
          const idx = updatedSlides.findIndex(
            (s) => s.slideNumber === normalized.slideNumber
          );
          if (idx >= 0) {
            updatedSlides[idx] = { ...normalized, id: updatedSlides[idx].id };
          } else {
            updatedSlides.push(normalized);
          }
        }
      }

      updatedSlides.sort((a, b) => a.slideNumber - b.slideNumber);
      const updatedLecture: LectureData = {
        ...targetLecture,
        partInfo: `${updatedSlides.length} سلايدات متتابعة`,
        slides: updatedSlides,
      };
      await persistLecture(updatedLecture);
      setSelectedSubjectId(updatedLecture.subjectId);
      return {
        summary:
          resp.actionType === 'add_slides'
            ? `تمت إضافة ${resp.slides.length} سلايد إلى "${updatedLecture.titleAr}".`
            : `تم تعديل المحتوى داخل "${updatedLecture.titleAr}".`,
        subjectId: updatedLecture.subjectId,
      };
    }

    if (resp.actionType === 'delete_lecture') {
      const targetLecture =
        lectures.find((l) => l.id === resp.targetLectureId) ||
        lectures.find((l) => l.subjectId === targetSubId);
      if (targetLecture) {
        await removeLecture(targetLecture);
        return {
          summary: `تم حذف "${targetLecture.titleAr}" بنجاح.`,
          subjectId: targetLecture.subjectId,
        };
      }
      return { summary: 'لم يتم العثور على المحاضرة المطلوب حذفها.' };
    }

    return { summary: '' };
  };

  // -------------------------------------------------------------------------
  // Send Command to ChatGPT-Style AI Assistant (/api/admin/assistant)
  // -------------------------------------------------------------------------
  const handleSendChat = async (customText?: string) => {
    const text = (customText ?? chatInput).trim();
    if (!text || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customText) setChatInput('');
    setChatLoading(true);

    try {
      const catalogSummary = {
        activeSubjectId: selectedSubjectId,
        subjects: subjects.map((s) => ({
          id: s.id,
          nameAr: s.nameAr,
          nameEn: s.nameEn,
          code: s.code,
        })),
        lectures: lectures.map((l) => ({
          id: l.id,
          subjectId: l.subjectId,
          lectureNumber: l.lectureNumber,
          titleAr: l.titleAr,
          title: l.title,
          slides: l.slides.map((s) => ({
            slideNumber: s.slideNumber,
            title: s.title,
          })),
        })),
      };

      const historyPayload = messages.slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch('/api/admin/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          currentCatalog: catalogSummary,
          history: historyPayload,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'تعذّر الاتصال بالمساعد الذكي.');
      }

      const aiResp = data as AdminAssistantResponse;
      const isActionable = aiResp.actionType && aiResp.actionType !== 'chat_only';

      if (isActionable && autoApply) {
        const result = await executeAssistantAction(aiResp);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: aiResp.replyAr || 'تم تنفيذ طلبك بنجاح.',
            actionSummary: result.summary,
            applied: true,
            targetSubjectId: result.subjectId,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: aiResp.replyAr || 'جهّزت لك التعديل المطلوب، اضغط تنفيذ للنشر.',
            applied: false,
            pendingAction: isActionable ? aiResp : undefined,
            targetSubjectId: aiResp.subjectId,
          },
        ]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text:
            err instanceof Error
              ? err.message
              : 'حدث خطأ أثناء تنفيذ الأمر. يمكنك الإضافة يدوياً أو باللصق السريع من تبويب إدارة المحتوى.',
          error: true,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleApplyPendingMessage = async (msgId: string, action: AdminAssistantResponse) => {
    try {
      const result = await executeAssistantAction(action);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? {
                ...m,
                applied: true,
                actionSummary: result.summary,
                targetSubjectId: result.subjectId,
                pendingAction: undefined,
              }
            : m
        )
      );
    } catch {
      showToast('error', 'تعذّر تنفيذ التعديل. حاول مرة أخرى.');
    }
  };

  // Subject Form Handlers (Create / Edit)
  const openCreateSubject = () => {
    setSubjectFormMode('create');
    setEditingSubjectId(null);
    setSubNameAr('');
    setSubNameEn('');
    setSubCode('');
    setSubDesc('');
    setSubIcon('BookMarked');
  };

  const openEditSubject = (sub: Subject) => {
    setSubjectFormMode('edit');
    setEditingSubjectId(sub.id);
    setSubNameAr(sub.nameAr);
    setSubNameEn(sub.nameEn);
    setSubCode(sub.code);
    setSubDesc(sub.description);
    setSubIcon(sub.iconName || 'BookMarked');
  };

  const handleSubjectFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subNameAr.trim()) return;

    const existing = editingSubjectId
      ? subjects.find((s) => s.id === editingSubjectId)
      : undefined;

    const sub: Subject = {
      id:
        existing?.id ||
        slugifyId(subNameEn.trim() || subNameAr.trim(), 'sub').replace(/-/g, '_'),
      nameAr: subNameAr.trim(),
      nameEn: subNameEn.trim() || subNameAr.trim(),
      code: (subCode.trim() || 'COURSE 101').toUpperCase().slice(0, 32),
      color: existing?.color || 'from-blue-600 to-indigo-700',
      badgeBg: existing?.badgeBg || 'bg-blue-50 border-blue-200',
      badgeText: existing?.badgeText || 'text-blue-700',
      iconName: subIcon,
      lecturesCount: existing?.lecturesCount || 0,
      description: subDesc.trim() || `مقرر ${subNameAr.trim()} للشرح والمذاكرة.`,
    };
    const existingIdx = existing ? subjects.findIndex((s) => s.id === existing.id) : undefined;
    await persistSubject(sub, existingIdx);
    setSelectedSubjectId(sub.id);
    setSubjectFormMode('closed');
  };

  const copyLink = async (target: 'student' | 'admin') => {
    const url = target === 'admin' ? getAdminPanelUrl() : getStudentHomeUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2000);
    } catch {
      showToast('info', url);
    }
  };

  const activeSubject =
    subjects.find((s) => s.id === selectedSubjectId) || subjects[0];

  const subjectLectures = lectures
    .filter((l) => l.subjectId === selectedSubjectId)
    .filter((l) => {
      const q = contentSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        l.titleAr.toLowerCase().includes(q) ||
        l.title.toLowerCase().includes(q) ||
        l.slides.some(
          (s) =>
            s.title.toLowerCase().includes(q) || s.slideText.toLowerCase().includes(q)
        )
      );
    });

  // Real quantitative stats across catalog
  const totalSlidesCount = lectures.reduce((sum, l) => sum + l.slides.length, 0);
  const totalTermsCount = lectures.reduce(
    (sum, l) =>
      sum + l.slides.reduce((sSum, s) => sSum + (s.terminology?.length || 0), 0),
    0
  );

  const studentHomeUrl = getStudentHomeUrl();
  const adminPanelUrl = getAdminPanelUrl();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* TOP BAR CONTRACT (3 Clean Zones, Single Row, Zero Clutter) */}
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Title + Mobile Menu */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="فتح قائمة المواد"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            لوحة التحكم
          </span>
        </div>

        {/* Zone 2: Interactive Workspace Segmented Switch */}
        <nav
          aria-label="أقسام لوحة التحكم"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80 shrink-0 overflow-x-auto"
        >
          <button
            type="button"
            onClick={() => setActiveTab('assistant')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'assistant'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>المساعد الذكي</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('content')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'content'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>إدارة المحتوى</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('tools')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'tools'
                ? 'bg-white text-slate-900 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings2 className="w-4 h-4" />
            <span className="hidden sm:inline">النشر والنسخ الاحتياطي</span>
            <span className="sm:hidden">الأدوات</span>
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenStudentApp(selectedSubjectId)}
            className="px-3 sm:px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="hidden sm:inline">فتح تطبيق الطلاب</span>
            <span className="sm:hidden">التطبيق</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Non-blocking Cloud Publish Bar (Zero Password — 1-Click Google Sync) */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        {isCloudAdmin ? (
          <div className="flex items-center gap-2 text-emerald-700 font-semibold">
            <Cloud className="w-4 h-4 shrink-0" />
            <span>
              النشر السحابي المباشر مفعّل ({currentUser?.email}) — أي تعديل هنا يصل لكل الطلاب فور عمل ريفريش
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <CloudOff className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              وضع التعديل الفوري (بدون كلمة سر): أضف وعدّل الآن فوراً، واضغط الزر المجاور لتفعيل التحديث السحابي لكل الطلاب.
            </span>
          </div>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {isCloudAdmin ? (
            <>
              <button
                type="button"
                disabled={syncingPending}
                onClick={() => syncAllCatalogToCloud()}
                className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncingPending ? 'animate-spin' : ''}`} />
                <span>
                  {pendingLocalCount > 0
                    ? `مزامنة ${pendingLocalCount} تعديلات`
                    : 'مزامنة الكل للسحابة'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => signOutAdmin()}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>فصل</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={handleConnectCloud}
              className="px-3.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {authBusy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Cloud className="w-3.5 h-3.5" />
              )}
              <span>تفعيل النشر لكل الطلاب (ضغطة جوجل)</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          className={`px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-semibold border-b flex items-center justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-blue-50 border-blue-200 text-blue-800'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-current opacity-60 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* WORKSPACE BODY (Sidebar + Main Viewport) */}
      <div className="flex-1 flex min-h-0 relative">
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          />
        )}

        {/* RIGHT SIDEBAR (272px Desktop) */}
        <aside
          className={`fixed lg:static inset-y-0 right-0 z-50 w-72 bg-white border-l border-slate-200 flex flex-col transition-transform duration-200 ${
            mobileSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600 tabular-nums">
              المواد الدراسية ({subjects.length})
            </span>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
            {subjects.map((sub) => {
              const isSelected = sub.id === selectedSubjectId;
              return (
                <div
                  key={sub.id}
                  className={`rounded-xl border transition-colors ${
                    isSelected
                      ? 'bg-blue-50 border-blue-200'
                      : 'bg-white border-transparent hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 px-3 py-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSubjectId(sub.id);
                        setMobileSidebarOpen(false);
                      }}
                      className="flex-1 min-w-0 text-right"
                    >
                      <div
                        className={`text-sm truncate ${
                          isSelected ? 'font-bold text-blue-900' : 'font-medium text-slate-800'
                        }`}
                      >
                        {sub.nameAr}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate font-mono">
                        {sub.code} · {sub.lecturesCount} محاضرة
                      </div>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditSubject(sub)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-700 hover:bg-white"
                        title="تعديل المادة"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {subjects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSubjectId(sub.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white"
                          title="حذف المادة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {confirmDeleteSubjectId === sub.id && (
                    <div className="px-3 pb-2.5 flex items-center justify-between gap-2 text-xs border-t border-slate-200/70 pt-2">
                      <span className="text-red-700 font-semibold">حذف المادة؟</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => removeSubject(sub)}
                          className="px-2 py-1 rounded bg-red-600 text-white font-bold"
                        >
                          تأكيد
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSubjectId(null)}
                          className="px-2 py-1 rounded border border-slate-200 bg-white text-slate-600"
                        >
                          إلغاء
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Inline Create / Edit Subject Form */}
            {subjectFormMode !== 'closed' ? (
              <form
                onSubmit={handleSubjectFormSubmit}
                className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="text-xs font-bold text-slate-800">
                  {subjectFormMode === 'edit' ? 'تعديل بيانات المادة' : 'إضافة مادة جديدة'}
                </div>
                <input
                  type="text"
                  required
                  placeholder="اسم المادة بالعربي"
                  value={subNameAr}
                  onChange={(e) => setSubNameAr(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <input
                  type="text"
                  dir="ltr"
                  placeholder="Course Name (EN)"
                  value={subNameEn}
                  onChange={(e) => setSubNameEn(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    placeholder="Code (OB 101)"
                    value={subCode}
                    onChange={(e) => setSubCode(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                  />
                  <select
                    value={subIcon}
                    onChange={(e) => setSubIcon(e.target.value)}
                    className="px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                  >
                    {SUBJECT_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  placeholder="وصف مختصر للمادة"
                  value={subDesc}
                  onChange={(e) => setSubDesc(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs"
                />
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    className="flex-1 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-bold hover:bg-blue-800"
                  >
                    {subjectFormMode === 'edit' ? 'حفظ التعديل' : 'حفظ المادة'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubjectFormMode('closed')}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-white"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={openCreateSubject}
                className="w-full mt-2 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 text-slate-600 hover:text-blue-700 hover:border-blue-400 hover:bg-blue-50/40 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة مادة جديدة</span>
              </button>
            )}
          </div>

          {/* Direct Links Box (Student URL & Admin URL) */}
          <div className="p-3.5 border-t border-slate-200 bg-slate-50/70 space-y-2">
            <div className="text-[11px] font-bold text-slate-500">الروابط السريعة</div>
            <button
              type="button"
              onClick={() => copyLink('student')}
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 flex items-center justify-between gap-2 transition-colors"
            >
              <span className="truncate">نسخ رابط تطبيق الطلاب</span>
              {copiedTarget === 'student' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
            </button>
            <button
              type="button"
              onClick={() => copyLink('admin')}
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 flex items-center justify-between gap-2 transition-colors"
            >
              <span className="truncate">نسخ رابط لوحة التحكم (/admin)</span>
              {copiedTarget === 'admin' ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              )}
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT VIEWPORT */}
        <main className="flex-1 min-w-0 flex flex-col">
          {activeTab === 'assistant' && (
            /* TAB 1: CHATGPT-STYLE AI COMMAND STUDIO */
            <div className="flex-1 flex flex-col max-w-4xl w-full mx-auto px-4 sm:px-6 py-5 min-h-[calc(100vh-8rem)]">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <h1 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    المساعد الذكي لإدارة المنصة
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    المادة النشطة حالياً: <strong className="text-slate-800">{activeSubject?.nameAr}</strong> · اكتب أمرك أو الصق شرح الدكتور بالكامل
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoApply}
                      onChange={(e) => setAutoApply(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                    />
                    <span>تنفيذ تلقائي</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setMessages([WELCOME_MESSAGE])}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>محادثة جديدة</span>
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto py-5 space-y-5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-start' : 'justify-end'}`}
                  >
                    <div
                      className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed space-y-3 ${
                        msg.role === 'user'
                          ? 'bg-blue-700 text-white'
                          : msg.error
                          ? 'bg-red-50 border border-red-200 text-red-900'
                          : 'bg-white border border-slate-200 text-slate-800'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{msg.text}</div>

                      {msg.actionSummary && msg.applied && (
                        <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-emerald-700">
                            {msg.actionSummary}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenStudentApp(msg.targetSubjectId)}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-bold hover:bg-slate-800 flex items-center gap-1 whitespace-nowrap shrink-0"
                            >
                              <span>معاينة عند الطلاب</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (msg.targetSubjectId) {
                                  setSelectedSubjectId(msg.targetSubjectId);
                                }
                                setActiveTab('content');
                              }}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 whitespace-nowrap shrink-0"
                            >
                              تعديل يدوي
                            </button>
                          </div>
                        </div>
                      )}

                      {msg.pendingAction && !msg.applied && (
                        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleApplyPendingMessage(msg.id, msg.pendingAction!)
                            }
                            className="px-4 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold whitespace-nowrap shrink-0"
                          >
                            موافق — نفّذ وانشر الآن
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex justify-end">
                    <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm text-slate-600 flex items-center gap-2.5">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-700" />
                      <span>جاري تنسيق الشرح والترجمة والمصطلحات وتنفيذ الأمر...</span>
                    </div>
                  </div>
                )}

                {messages.length <= 1 && (
                  <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {STARTER_PROMPTS.map((prompt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setChatInput(prompt)}
                        className="text-right p-3.5 rounded-xl bg-white border border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 text-xs sm:text-sm text-slate-700 leading-relaxed transition-colors"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              <div className="pt-3 border-t border-slate-200">
                <div className="bg-white border border-slate-300 focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/15 rounded-2xl p-2.5 flex items-end gap-2 transition-all">
                  <textarea
                    rows={2}
                    placeholder="اكتب أمرك هنا (مثلاً: ضيف محاضرة 2 في الاقتصاد...) أو الصق شرح المحاضرة بالكامل..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendChat();
                      }
                    }}
                    className="flex-1 resize-y max-h-56 min-h-[48px] bg-transparent px-2 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={chatLoading || !chatInput.trim()}
                    onClick={() => handleSendChat()}
                    className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold flex items-center gap-1.5 transition-colors disabled:opacity-40 whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>إرسال</span>
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-1">
                  <span>Enter للإرسال · Shift+Enter لسطر جديد</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowBulkPaste(true)}
                      className="font-semibold text-slate-700 hover:text-blue-700 hover:underline"
                    >
                      استيراد باللصق السريع (بدون AI)
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorState({ mode: 'create_lecture' })}
                      className="font-semibold text-blue-700 hover:underline"
                    >
                      + إضافة محاضرة بالأزرار
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'content' && (
            /* TAB 2: COMPLETE DIRECT CONTENT MANAGER (Every Button, Zero Quota) */
            <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
              {/* Real Catalog Overview Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs text-slate-500 font-medium">إجمالي المواد</div>
                  <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                    {subjects.length}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs text-slate-500 font-medium">إجمالي المحاضرات</div>
                  <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                    {lectures.length}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs text-slate-500 font-medium">إجمالي السلايدات</div>
                  <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                    {totalSlidesCount}
                  </div>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4">
                  <div className="text-xs text-slate-500 font-medium">المصطلحات المترجمة</div>
                  <div className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                    {totalTermsCount}
                  </div>
                </div>
              </div>

              {/* Subject Header & All Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <div className="text-xs text-slate-500 font-medium">
                    {activeSubject?.code} · {activeSubject?.nameEn}
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                    محاضرات مادة {activeSubject?.nameAr}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditorState({ mode: 'create_lecture' })}
                    className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة محاضرة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowBulkPaste(true)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <FileText className="w-4 h-4 text-blue-700" />
                    <span>لصق محاضرة سريعة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenStudentApp(selectedSubjectId)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>معاينة</span>
                  </button>
                </div>
              </div>

              {/* Live Search Filter */}
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="ابحث داخل محاضرات وسلايدات هذه المادة..."
                  value={contentSearch}
                  onChange={(e) => setContentSearch(e.target.value)}
                  className="w-full pr-10 pl-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {/* Lectures List or Empty State */}
              {subjectLectures.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-base font-bold text-slate-900">
                      {contentSearch.trim()
                        ? 'لا توجد نتائج مطابقة للبحث'
                        : `لا توجد محاضرات في مادة ${activeSubject?.nameAr} حتى الآن`}
                    </h2>
                    <p className="text-sm text-slate-500 max-w-md mx-auto">
                      يمكنك إضافة محاضرة بالأزرار أو باللصق السريع مجاناً بلا حدود، أو إرسال نصها للمساعد الذكي لينسّقها بالكامل.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditorState({ mode: 'create_lecture' })}
                      className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>إضافة محاضرة يدوياً</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBulkPaste(true)}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      لصق محاضرة سريعة
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('assistant')}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold whitespace-nowrap shrink-0"
                    >
                      المساعد الذكي
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {subjectLectures.map((lecture) => (
                    <section
                      key={lecture.id}
                      className="bg-white border border-slate-200 rounded-2xl overflow-hidden"
                    >
                      {/* Lecture Header Row */}
                      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5 min-w-0">
                          <div className="text-xs text-slate-500 flex items-center gap-2">
                            <span className="font-bold text-blue-700 tabular-nums">
                              محاضرة {lecture.lectureNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{lecture.slides.length} سلايد</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{lecture.partInfo}</span>
                          </div>
                          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                            {lecture.titleAr}
                          </h2>
                          <div className="text-xs text-slate-500 dir-ltr text-right">
                            {lecture.title}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditorState({ mode: 'add_slide', lecture })}
                            className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>إضافة سلايد</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setEditorState({ mode: 'edit_lecture', lecture })
                            }
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>تعديل</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateLecture(lecture)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                            title="تكرار المحاضرة بالكامل"
                          >
                            <CopyPlus className="w-3.5 h-3.5" />
                            <span>تكرار</span>
                          </button>
                          {confirmDeleteLectureId === lecture.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => removeLecture(lecture)}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold whitespace-nowrap shrink-0"
                              >
                                تأكيد الحذف
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteLectureId(null)}
                                className="px-2 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600"
                              >
                                إلغاء
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteLectureId(lecture.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                              title="حذف المحاضرة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Slides List with Reorder, Duplicate, Edit, Delete */}
                      {lecture.slides.length === 0 ? (
                        <div className="px-5 py-6 text-center text-xs text-slate-500">
                          لا توجد سلايدات في هذه المحاضرة بعد — اضغط "إضافة سلايد" فوق.
                        </div>
                      ) : (
                        <div className="divide-y divide-slate-100">
                          {lecture.slides.map((slide, sIdx) => {
                            const slideKey = `${lecture.id}-${slide.slideNumber}-${slide.id}`;
                            return (
                              <div
                                key={slideKey}
                                className="px-5 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                              >
                                <div className="min-w-0 flex items-center gap-3">
                                  <span className="text-xs font-mono font-bold text-slate-500 tabular-nums w-9 shrink-0">
                                    #{slide.slideNumber}
                                  </span>
                                  <div className="min-w-0">
                                    <div className="text-sm font-semibold text-slate-900 truncate">
                                      {slide.title}
                                    </div>
                                    <div className="text-xs text-slate-500 truncate tabular-nums">
                                      {slide.terminology?.length || 0} مصطلح ·{' '}
                                      {slide.sentenceTranslations?.length || 0} ترجمة ·{' '}
                                      {slide.comparisons?.length || 0} مقارنة ·{' '}
                                      {slide.faqs?.length || 0} سؤال
                                    </div>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    disabled={sIdx === 0}
                                    onClick={() => handleMoveSlide(lecture, sIdx, 'up')}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-white disabled:opacity-25"
                                    title="نقل السلايد لأعلى"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={sIdx === lecture.slides.length - 1}
                                    onClick={() => handleMoveSlide(lecture, sIdx, 'down')}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-white disabled:opacity-25"
                                    title="نقل السلايد لأسفل"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDuplicateSlide(lecture, slide)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-700 hover:bg-white"
                                    title="تكرار السلايد"
                                  >
                                    <CopyPlus className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditorState({
                                        mode: 'edit_slide',
                                        lecture,
                                        slide,
                                      })
                                    }
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-white text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0"
                                  >
                                    تعديل
                                  </button>

                                  {confirmDeleteSlideKey === slideKey ? (
                                    <div className="flex items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteSlide(lecture, slide)}
                                        className="px-2 py-1 rounded-lg bg-red-600 text-white text-xs font-bold"
                                      >
                                        حذف
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setConfirmDeleteSlideKey(null)}
                                        className="px-2 py-1 rounded-lg border border-slate-200 text-xs"
                                      >
                                        إلغاء
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteSlideKey(slideKey)}
                                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                                      title="حذف السلايد"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tools' && (
            /* TAB 3: STANDALONE LINKS, CLOUD SYNC & FREE JSON BACKUP */
            <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
              <div className="pb-4 border-b border-slate-200">
                <h1 className="text-xl font-extrabold text-slate-900">
                  الروابط المستقلة والنسخ الاحتياطي والنشر السحابي
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                  تحكم كامل في روابطك وحفظ نسخة احتياطية من كل المحاضرات ونشرها مجاناً لكل الطلاب.
                </p>
              </div>

              {/* Standalone Links Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-bold text-slate-900">روابط المنصة المباشرة</h2>
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-700">
                        رابط لوحة التحكم المستقلة (خاص بك)
                      </div>
                      <div className="text-xs font-mono text-blue-700 truncate dir-ltr text-right mt-0.5">
                        {adminPanelUrl}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyLink('admin')}
                      className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      {copiedTarget === 'admin' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedTarget === 'admin' ? 'تم النسخ' : 'نسخ رابط الإدارة'}</span>
                    </button>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-700">
                        رابط تطبيق المذاكرة (للطلاب)
                      </div>
                      <div className="text-xs font-mono text-slate-700 truncate dir-ltr text-right mt-0.5">
                        {studentHomeUrl}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyLink('student')}
                      className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      {copiedTarget === 'student' ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedTarget === 'student' ? 'تم النسخ' : 'نسخ رابط الطلاب'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Cloud Sync Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-slate-900">
                    النشر السحابي المباشر (Firebase Firestore المجاني)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    ارفع كل المواد والمحاضرات الحالية للسحابة بضغطة واحدة لتصل لجميع الطلاب بمجرد عمل ريفريش.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={syncingPending || authBusy}
                  onClick={() => syncAllCatalogToCloud()}
                  className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
                >
                  <Cloud className="w-4 h-4" />
                  <span>
                    {syncingPending ? 'جاري النشر للسحابة...' : 'نشر كل المحتوى للسحابة الآن'}
                  </span>
                </button>
              </div>

              {/* Free Backup & Restore Card */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    النسخ الاحتياطي واستعادة المحاضرات (JSON مجاني)
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    احفظ نسخة كاملة من كل المواد والمحاضرات على جهازك أو استورد نسخة قديمة بضغطة زر.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>تصدير نسخة احتياطية (JSON)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileImportRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Upload className="w-4 h-4" />
                    <span>استيراد نسخة احتياطية</span>
                  </button>
                  <input
                    ref={fileImportRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImportBackup}
                    className="hidden"
                  />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Full Tabbed Manual Lecture / Slide Editor Modal */}
      {editorState && (
        <SlideEditorModal
          mode={editorState.mode}
          subjects={subjects}
          defaultSubjectId={selectedSubjectId}
          existingLecture={editorState.lecture}
          existingSlide={editorState.slide}
          onSaveLecture={persistLecture}
          onClose={() => setEditorState(null)}
        />
      )}

      {/* Zero-Quota Quick Bulk Paste Modal */}
      {showBulkPaste && (
        <QuickBulkPasteModal
          subjects={subjects}
          defaultSubjectId={selectedSubjectId}
          existingLecturesCount={subjectLectures.length}
          onSaveLecture={persistLecture}
          onClose={() => setShowBulkPaste(false)}
        />
      )}
    </div>
  );
};
