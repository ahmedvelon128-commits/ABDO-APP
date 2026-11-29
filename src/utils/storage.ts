import { LectureData } from '../types';
import { INITIAL_LECTURES } from '../data/courses';

const LECTURES_STORAGE_KEY = 'university_study_hub_lectures_v1';
const FLASHCARD_PROGRESS_KEY = 'university_study_hub_flashcards_v1';
const QUIZ_HISTORY_KEY = 'university_study_hub_quiz_history_v1';

export function getSavedLectures(): LectureData[] {
  if (typeof window === 'undefined') return INITIAL_LECTURES;

  try {
    const raw = localStorage.getItem(LECTURES_STORAGE_KEY);
    if (!raw) return INITIAL_LECTURES;
    const parsed = JSON.parse(raw) as LectureData[];
    // Ensure all initial lectures exist, and append user added ones
    const initialIds = new Set(INITIAL_LECTURES.map(l => l.id));
    const userLectures = parsed.filter(l => !initialIds.has(l.id));
    return [...INITIAL_LECTURES, ...userLectures];
  } catch {
    return INITIAL_LECTURES;
  }
}

export function saveNewLecture(newLecture: LectureData): LectureData[] {
  if (typeof window === 'undefined') return INITIAL_LECTURES;

  try {
    const existing = getSavedLectures();
    const updated = [...existing.filter(l => l.id !== newLecture.id), newLecture];
    localStorage.setItem(LECTURES_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return getSavedLectures();
  }
}

export function getFlashcardMastery(): Record<string, 'mastered' | 'review'> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(FLASHCARD_PROGRESS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveFlashcardMastery(termKey: string, status: 'mastered' | 'review') {
  if (typeof window === 'undefined') return;
  try {
    const current = getFlashcardMastery();
    current[termKey] = status;
    localStorage.setItem(FLASHCARD_PROGRESS_KEY, JSON.stringify(current));
  } catch {
    // ignore storage error
  }
}

export function getQuizHistory(): Array<{ timestamp: number; score: number; total: number; subject: string }> {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(QUIZ_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveQuizScore(subject: string, score: number, total: number) {
  if (typeof window === 'undefined') return;
  try {
    const history = getQuizHistory();
    history.unshift({
      timestamp: Date.now(),
      score,
      total,
      subject,
    });
    localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
  } catch {
    // ignore
  }
}
