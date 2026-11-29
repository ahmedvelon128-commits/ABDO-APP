import { Subject, LectureData, SlideData } from '../types';
import { INITIAL_SUBJECTS, INITIAL_LECTURES } from '../data/courses';

const LOCAL_SUBJECTS_KEY = 'ush_admin_subjects_v1';
const LOCAL_LECTURES_KEY = 'ush_admin_lectures_v1';
const LOCAL_DELETED_LECTURES_KEY = 'ush_admin_deleted_lectures_v1';
const LOCAL_DELETED_SUBJECTS_KEY = 'ush_admin_deleted_subjects_v1';

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getLocalSubjects(): Subject[] {
  return safeReadJson<Subject[]>(LOCAL_SUBJECTS_KEY, []);
}

export function getLocalLectures(): LectureData[] {
  return safeReadJson<LectureData[]>(LOCAL_LECTURES_KEY, []);
}

export function getDeletedLectureIds(): string[] {
  return safeReadJson<string[]>(LOCAL_DELETED_LECTURES_KEY, []);
}

export function getDeletedSubjectIds(): string[] {
  return safeReadJson<string[]>(LOCAL_DELETED_SUBJECTS_KEY, []);
}

export function saveLocalSubject(subject: Subject): void {
  const existing = getLocalSubjects().filter((s) => s.id !== subject.id);
  safeWriteJson(LOCAL_SUBJECTS_KEY, [...existing, subject]);
  const deleted = getDeletedSubjectIds().filter((id) => id !== subject.id);
  safeWriteJson(LOCAL_DELETED_SUBJECTS_KEY, deleted);
}

export function removeLocalSubject(subjectId: string): void {
  const existing = getLocalSubjects().filter((s) => s.id !== subjectId);
  safeWriteJson(LOCAL_SUBJECTS_KEY, existing);
  const deleted = Array.from(new Set([...getDeletedSubjectIds(), subjectId]));
  safeWriteJson(LOCAL_DELETED_SUBJECTS_KEY, deleted);
}

export function saveLocalLecture(lecture: LectureData): void {
  const existing = getLocalLectures().filter((l) => l.id !== lecture.id);
  safeWriteJson(LOCAL_LECTURES_KEY, [...existing, lecture]);
  const deleted = getDeletedLectureIds().filter((id) => id !== lecture.id);
  safeWriteJson(LOCAL_DELETED_LECTURES_KEY, deleted);
}

export function removeLocalLecture(lectureId: string): void {
  const existing = getLocalLectures().filter((l) => l.id !== lectureId);
  safeWriteJson(LOCAL_LECTURES_KEY, existing);
  const deleted = Array.from(new Set([...getDeletedLectureIds(), lectureId]));
  safeWriteJson(LOCAL_DELETED_LECTURES_KEY, deleted);
}

export function clearLocalPendingOverrides(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(LOCAL_SUBJECTS_KEY);
    window.localStorage.removeItem(LOCAL_LECTURES_KEY);
    window.localStorage.removeItem(LOCAL_DELETED_LECTURES_KEY);
    window.localStorage.removeItem(LOCAL_DELETED_SUBJECTS_KEY);
  } catch {
    // Ignore
  }
}

export function hasLocalPendingChanges(): boolean {
  return (
    getLocalSubjects().length > 0 ||
    getLocalLectures().length > 0 ||
    getDeletedLectureIds().length > 0 ||
    getDeletedSubjectIds().length > 0
  );
}

/**
 * Merges bundled default catalog + live Firestore catalog + local admin overrides,
 * then recalculates live lecturesCount for every subject.
 */
export function buildMergedCatalog(
  remoteSubjects: Subject[] | null,
  remoteLectures: LectureData[] | null
): { subjects: Subject[]; lectures: LectureData[] } {
  const deletedSubIds = new Set(getDeletedSubjectIds());
  const deletedLecIds = new Set(getDeletedLectureIds());

  // 1. Merge subjects (INITIAL -> Remote Firestore -> Local overrides)
  const subjectMap = new Map<string, Subject>();
  for (const s of INITIAL_SUBJECTS) {
    subjectMap.set(s.id, { ...s });
  }
  if (remoteSubjects && remoteSubjects.length > 0) {
    for (const s of remoteSubjects) {
      subjectMap.set(s.id, { ...s });
    }
  }
  for (const s of getLocalSubjects()) {
    subjectMap.set(s.id, { ...s });
  }
  for (const id of deletedSubIds) {
    subjectMap.delete(id);
  }

  // 2. Merge lectures (INITIAL -> Remote Firestore -> Local overrides)
  const lectureMap = new Map<string, LectureData>();
  for (const l of INITIAL_LECTURES) {
    lectureMap.set(l.id, { ...l });
  }
  if (remoteLectures && remoteLectures.length > 0) {
    for (const l of remoteLectures) {
      lectureMap.set(l.id, { ...l });
    }
  }
  for (const l of getLocalLectures()) {
    lectureMap.set(l.id, { ...l });
  }
  for (const id of deletedLecIds) {
    lectureMap.delete(id);
  }

  const mergedLectures = Array.from(lectureMap.values()).sort((a, b) => {
    if (a.subjectId !== b.subjectId) return a.subjectId.localeCompare(b.subjectId);
    return a.lectureNumber - b.lectureNumber;
  });

  // 3. Recompute accurate lecturesCount per subject
  const counts = new Map<string, number>();
  for (const lec of mergedLectures) {
    counts.set(lec.subjectId, (counts.get(lec.subjectId) || 0) + 1);
  }

  const mergedSubjects = Array.from(subjectMap.values()).map((sub) => ({
    ...sub,
    lecturesCount: counts.get(sub.id) || 0,
  }));

  return { subjects: mergedSubjects, lectures: mergedLectures };
}

/**
 * Normalizes a partial SlideData (from AI or manual editor) into a complete, safe SlideData object.
 */
export function normalizeSlide(raw: Partial<SlideData>, fallbackNumber: number): SlideData {
  const num =
    typeof raw.slideNumber === 'number' && Number.isFinite(raw.slideNumber) && raw.slideNumber >= 1
      ? Math.round(raw.slideNumber)
      : fallbackNumber;

  const title = (raw.title || `Slide ${num}`).trim();
  const slideText = (raw.slideText || title).trim();

  const sentenceTranslations = Array.isArray(raw.sentenceTranslations)
    ? raw.sentenceTranslations
        .filter((s) => s && (s.english || s.arabic))
        .map((s) => ({
          english: String(s.english || '').trim(),
          arabic: String(s.arabic || '').trim(),
        }))
    : [];

  const lecturerExplanationEn = raw.lecturerExplanationEn
    ? String(raw.lecturerExplanationEn).trim()
    : undefined;
  const lecturerExplanationAr = raw.lecturerExplanationAr
    ? String(raw.lecturerExplanationAr).trim()
    : undefined;
  const lecturerExplanation = String(
    raw.lecturerExplanation || lecturerExplanationEn || lecturerExplanationAr || ''
  ).trim();

  const rawPoints = raw.aiExplanation?.points;
  const aiPoints = Array.isArray(rawPoints)
    ? rawPoints
        .map((p) => {
          if (typeof p === 'string') return { ar: p.trim() };
          if (p && typeof p === 'object') {
            return {
              ...(p.en ? { en: String(p.en).trim() } : {}),
              ar: String(p.ar || p.en || '').trim(),
            };
          }
          return null;
        })
        .filter((p): p is { en?: string; ar: string } => Boolean(p && (p.ar || p.en)))
    : [];

  const extraImportantInfo = Array.isArray(raw.extraImportantInfo)
    ? raw.extraImportantInfo
        .map((item) => {
          if (typeof item === 'string') return { ar: item.trim() };
          if (item && typeof item === 'object') {
            return {
              ...(item.en ? { en: String(item.en).trim() } : {}),
              ar: String(item.ar || item.en || '').trim(),
            };
          }
          return null;
        })
        .filter((item): item is { en?: string; ar: string } => Boolean(item && (item.ar || item.en)))
    : [];

  const normalizeTerms = (list: unknown) =>
    Array.isArray(list)
      ? list
          .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
          .map((t) => ({
            term: String(t.term || '').trim(),
            arabic: String(t.arabic || '').trim(),
            phonetic: String(t.phonetic || '').trim(),
            pronunciationAr: String(t.pronunciationAr || '').trim(),
            ...(t.similarMeaning ? { similarMeaning: String(t.similarMeaning).trim() } : {}),
            ...(t.similarForm ? { similarForm: String(t.similarForm).trim() } : {}),
            ...(Array.isArray(t.similarMeaningList) && t.similarMeaningList.length > 0
              ? {
                  similarMeaningList: t.similarMeaningList
                    .filter((w): w is Record<string, unknown> => Boolean(w && typeof w === 'object'))
                    .map((w) => ({
                      word: String(w.word || '').trim(),
                      translationAr: String(w.translationAr || '').trim(),
                      ...(w.note ? { note: String(w.note).trim() } : {}),
                    }))
                    .filter((w) => w.word),
                }
              : {}),
            ...(Array.isArray(t.similarFormList) && t.similarFormList.length > 0
              ? {
                  similarFormList: t.similarFormList
                    .filter((w): w is Record<string, unknown> => Boolean(w && typeof w === 'object'))
                    .map((w) => ({
                      word: String(w.word || '').trim(),
                      translationAr: String(w.translationAr || '').trim(),
                      ...(w.note ? { note: String(w.note).trim() } : {}),
                    }))
                    .filter((w) => w.word),
                }
              : {}),
            ...(t.note ? { note: String(t.note).trim() } : {}),
          }))
          .filter((t) => t.term || t.arabic)
      : [];

  const faqs = Array.isArray(raw.faqs)
    ? raw.faqs
        .filter((f) => f && (f.question || f.questionAr || f.questionEn))
        .map((f) => ({
          question: String(f.question || f.questionAr || f.questionEn || '').trim(),
          ...(f.questionEn ? { questionEn: String(f.questionEn).trim() } : {}),
          ...(f.questionAr ? { questionAr: String(f.questionAr).trim() } : {}),
          answer: String(f.answer || f.answerAr || f.answerEn || '').trim(),
          ...(f.answerEn ? { answerEn: String(f.answerEn).trim() } : {}),
          ...(f.answerAr ? { answerAr: String(f.answerAr).trim() } : {}),
        }))
    : [];

  const comparisons = Array.isArray(raw.comparisons)
    ? raw.comparisons
        .filter((c) => c && c.title && Array.isArray(c.items))
        .map((c) => ({
          title: String(c.title).trim(),
          items: c.items.map((item) => ({
            concept: String(item.concept || '').trim(),
            description: String(item.description || '').trim(),
            ...(item.example ? { example: String(item.example).trim() } : {}),
          })),
        }))
    : [];

  return {
    id: typeof raw.id === 'number' && Number.isFinite(raw.id) ? raw.id : num,
    slideNumber: num,
    title,
    slideText,
    sentenceTranslations,
    lecturerExplanation,
    ...(lecturerExplanationEn ? { lecturerExplanationEn } : {}),
    ...(lecturerExplanationAr ? { lecturerExplanationAr } : {}),
    aiExplanation: {
      points: aiPoints,
      ...(raw.aiExplanation?.summary
        ? { summary: String(raw.aiExplanation.summary).trim() }
        : {}),
    },
    extraImportantInfo,
    terminology: normalizeTerms(raw.terminology),
    vocabulary: normalizeTerms(raw.vocabulary),
    comparisons,
    faqs,
    mcqs: [],
    ...(raw.figureExplanation ? { figureExplanation: String(raw.figureExplanation).trim() } : {}),
    ...(raw.additionalDetails ? { additionalDetails: String(raw.additionalDetails).trim() } : {}),
  };
}

export function slugifyId(input: string, prefix: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  if (cleaned.length >= 2) return cleaned;
  return `${prefix}-${Date.now().toString(36)}`;
}
