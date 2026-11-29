export type SubjectId = string;

export interface MCQQuestion {
  id: string;
  question: string;
  questionEn?: string;
  options: {
    key: 'a' | 'b' | 'c' | 'd';
    text: string;
  }[];
  correctAnswer: 'a' | 'b' | 'c' | 'd';
  explanation: string;
}

export interface SimilarWordItem {
  word: string;
  translationAr: string;
  note?: string;
}

export interface TermItem {
  term: string;
  arabic: string;
  phonetic: string;
  pronunciationAr: string;
  similarMeaning?: string;
  similarForm?: string;
  similarMeaningList?: SimilarWordItem[];
  similarFormList?: SimilarWordItem[];
  note?: string;
}

export interface ComparisonItem {
  title: string;
  items: {
    concept: string;
    description: string;
    example?: string;
  }[];
}

export interface BilingualItem {
  en?: string;
  ar: string;
}

export interface FAQItem {
  question: string;
  questionEn?: string;
  questionAr?: string;
  answer: string;
  answerEn?: string;
  answerAr?: string;
}

export interface SlideData {
  id: number;
  slideNumber: number;
  title: string;
  slideText: string;
  sentenceTranslations: {
    english: string;
    arabic: string;
  }[];
  lecturerExplanation: string;
  lecturerExplanationEn?: string;
  lecturerExplanationAr?: string;
  aiExplanation: {
    points: (string | BilingualItem)[];
    summary?: string;
  };
  extraImportantInfo: (string | BilingualItem)[];
  terminology: TermItem[];
  vocabulary: TermItem[];
  comparisons: ComparisonItem[];
  faqs: FAQItem[];
  mcqs: MCQQuestion[];
  figureExplanation?: string;
  additionalDetails?: string;
}

export interface LectureData {
  id: string;
  subjectId: SubjectId;
  lectureNumber: number;
  title: string;
  titleAr: string;
  partInfo: string;
  description: string;
  slides: SlideData[];
  createdAt?: string;
  isUserAdded?: boolean;
}

export interface Subject {
  id: SubjectId;
  nameAr: string;
  nameEn: string;
  code: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  iconName: string;
  lecturesCount: number;
  description: string;
}

export type AdminActionType =
  | 'create_lecture'
  | 'add_slides'
  | 'update_slide'
  | 'delete_lecture'
  | 'create_subject'
  | 'chat_only';

export interface AdminAssistantResponse {
  replyAr: string;
  actionType: AdminActionType;
  subjectId?: string;
  targetLectureId?: string;
  lecture?: Partial<LectureData>;
  slides?: Partial<SlideData>[];
  subject?: Partial<Subject>;
}
