import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  getDocFromServer,
  collection,
  getDocs,
  query,
  where,
  orderBy,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { Subject, LectureData } from './types';

const app = initializeApp(firebaseConfig);

function createFirestoreDb() {
  try {
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreDb();
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_BOOTSTRAP_EMAIL = 'ahmedvelon128@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection to Firestore on startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  testConnection();
}

// ---------------------------------------------------------------------------
// Auth Helpers (One-Click Google Login for Admin Cloud Publishing — No Password)
// ---------------------------------------------------------------------------
export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export function isVerifiedAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return (user.email || '').toLowerCase() === ADMIN_BOOTSTRAP_EMAIL.toLowerCase();
}

// ---------------------------------------------------------------------------
// Strict Payload Sanitizers (Synchronized 1:1 with firebase-blueprint.json & firestore.rules)
// ---------------------------------------------------------------------------
function stripUndefinedDeep<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return value;
}

function clampString(val: string | undefined, fallback: string, minLen: number, maxLen: number): string {
  const trimmed = (val || '').trim();
  const base = trimmed.length >= minLen ? trimmed : fallback;
  return base.slice(0, maxLen);
}

function sanitizeSubjectId(id: string): string {
  const clean = id
    .toLowerCase()
    .replace(/[^a-z0-9_\-]+/g, '_')
    .slice(0, 64);
  return clean.length >= 2 ? clean : `sub_${Date.now().toString(36)}`;
}

function sanitizeLectureId(id: string): string {
  const clean = id.replace(/[^a-zA-Z0-9_\-]+/g, '-').slice(0, 64);
  return clean.length >= 2 ? clean : `lec-${Date.now().toString(36)}`;
}

// ---------------------------------------------------------------------------
// Public Read Operations (No login required for students)
// ---------------------------------------------------------------------------
export async function fetchPublishedSubjects(): Promise<Subject[] | null> {
  const path = 'subjects';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      orderBy('displayOrder', 'asc')
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        nameAr: data.nameAr,
        nameEn: data.nameEn,
        code: data.code,
        color: data.color,
        badgeBg: data.badgeBg,
        badgeText: data.badgeText,
        iconName: data.iconName,
        lecturesCount: data.lecturesCount,
        description: data.description,
      } as Subject;
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (
      msg.includes('offline') ||
      msg.includes('unavailable') ||
      msg.includes('Failed to get document') ||
      msg.includes('Could not reach') ||
      msg.includes('index')
    ) {
      return null;
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedLectures(): Promise<LectureData[] | null> {
  const path = 'lectures';
  try {
    const q = query(
      collection(db, path),
      where('isPublished', '==', true),
      orderBy('lectureNumber', 'asc')
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        subjectId: data.subjectId,
        lectureNumber: data.lectureNumber,
        title: data.title,
        titleAr: data.titleAr,
        partInfo: data.partInfo,
        description: data.description,
        slides: data.slides,
      } as LectureData;
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (
      msg.includes('offline') ||
      msg.includes('unavailable') ||
      msg.includes('Failed to get document') ||
      msg.includes('Could not reach') ||
      msg.includes('index')
    ) {
      return null;
    }
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------------------------------------------------------------------
// Admin Write Operations (Enforced by firestore.rules isAdmin() + Blueprint Schema)
// ---------------------------------------------------------------------------
export async function upsertSubjectInFirestore(
  subject: Subject,
  displayOrder: number = 10
): Promise<void> {
  const safeId = sanitizeSubjectId(subject.id);
  const path = `subjects/${safeId}`;
  const ref = doc(db, 'subjects', safeId);

  const safeFields = {
    nameAr: clampString(subject.nameAr, 'مادة جامعية', 1, 120),
    nameEn: clampString(subject.nameEn, 'University Course', 1, 120),
    code: clampString(subject.code, 'COURSE 101', 2, 32),
    color: clampString(subject.color, 'from-blue-600 to-indigo-700', 1, 80),
    badgeBg: clampString(subject.badgeBg, 'bg-blue-50 border-blue-200', 1, 80),
    badgeText: clampString(subject.badgeText, 'text-blue-700', 1, 80),
    iconName: clampString(subject.iconName, 'BookMarked', 1, 40),
    lecturesCount: Math.min(500, Math.max(0, Math.round(subject.lecturesCount || 0))),
    description: clampString(subject.description, 'مقرر جامعي متكامل للشرح والمذاكرة.', 1, 500),
    displayOrder: Math.min(100, Math.max(0, Math.round(displayOrder))),
    isPublished: true,
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...safeFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        ...safeFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteSubjectInFirestore(subjectId: string): Promise<void> {
  const safeId = sanitizeSubjectId(subjectId);
  const path = `subjects/${safeId}`;
  try {
    await deleteDoc(doc(db, 'subjects', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertLectureInFirestore(
  lecture: LectureData,
  parentSubject?: Subject,
  parentOrder: number = 10
): Promise<void> {
  const safeId = sanitizeLectureId(lecture.id);
  const safeSubjectId = sanitizeSubjectId(lecture.subjectId);
  const path = `lectures/${safeId}`;

  // Relational Integrity: firestore.rules requires parent /subjects/{subjectId} to exist before create
  const subjectRef = doc(db, 'subjects', safeSubjectId);
  try {
    const subjectSnap = await getDoc(subjectRef);
    if (!subjectSnap.exists() && parentSubject) {
      await upsertSubjectInFirestore({ ...parentSubject, id: safeSubjectId }, parentOrder);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `subjects/${safeSubjectId}`);
  }

  const safeSlides = stripUndefinedDeep((lecture.slides || []).slice(0, 60));
  const safeFields = {
    lectureNumber: Math.min(200, Math.max(1, Math.round(lecture.lectureNumber || 1))),
    title: clampString(lecture.title, `Lecture ${lecture.lectureNumber || 1}`, 1, 200),
    titleAr: clampString(lecture.titleAr, `المحاضرة ${lecture.lectureNumber || 1}`, 1, 200),
    partInfo: clampString(
      lecture.partInfo,
      `${safeSlides.length} سلايدات متتابعة`,
      1,
      200
    ),
    description: clampString(
      lecture.description,
      'شرح تفصيلي ومنظم مطابق لملف الدكتور مع الترجمة والمصطلحات.',
      1,
      1000
    ),
    slides: safeSlides,
    isPublished: true,
  };

  const ref = doc(db, 'lectures', safeId);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...safeFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        id: safeId,
        subjectId: safeSubjectId,
        ...safeFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLectureInFirestore(lectureId: string): Promise<void> {
  const safeId = sanitizeLectureId(lectureId);
  const path = `lectures/${safeId}`;
  try {
    await deleteDoc(doc(db, 'lectures', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Persist study progress for an authenticated verified user (strictly private, zero PII).
 */
export async function saveUserStudyProgress(params: {
  activeSubjectId: string;
  lastSlideNumber: number;
  zoomPercent: number;
  bookmarkedTerms?: string[];
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const path = `study_progress/${user.uid}`;
  const clampedZoom = Math.min(250, Math.max(100, Math.round(params.zoomPercent)));
  const clampedSlide = Math.min(500, Math.max(1, Math.round(params.lastSlideNumber)));
  const safeBookmarks = (params.bookmarkedTerms || [])
    .filter((t): t is string => typeof t === 'string' && t.length > 0 && t.length <= 100)
    .slice(0, 50);

  try {
    await setDoc(
      doc(db, 'study_progress', user.uid),
      {
        userId: user.uid,
        activeSubjectId: params.activeSubjectId.slice(0, 64),
        lastSlideNumber: clampedSlide,
        zoomPercent: clampedZoom,
        bookmarkedTerms: safeBookmarks,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
