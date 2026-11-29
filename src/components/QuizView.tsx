import React, { useState, useMemo } from 'react';
import { SlideData, MCQQuestion } from '../types';
import { saveQuizScore } from '../utils/storage';
import {
  GraduationCap,
  CheckCircle,
  XCircle,
  RotateCcw,
  Sparkles,
  Trophy,
  ArrowRight,
  ArrowLeft,
  Check,
} from 'lucide-react';

interface QuizViewProps {
  slides: SlideData[];
  subjectNameAr: string;
}

export const QuizView: React.FC<QuizViewProps> = ({ slides, subjectNameAr }) => {
  // Aggregate all MCQs
  const allQuestions = useMemo(() => {
    const list: (MCQQuestion & { slideNum: number })[] = [];
    slides.forEach((s) => {
      s.mcqs.forEach((m) => {
        list.push({ ...m, slideNum: s.slideNumber });
      });
    });
    return list;
  }, [slides]);

  const [quizMode, setQuizMode] = useState<'all' | 'quick'>('all');
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, 'a' | 'b' | 'c' | 'd'>>({});
  const [isFinished, setIsFinished] = useState(false);

  const activeQuestions = useMemo(() => {
    if (quizMode === 'quick') {
      return allQuestions.slice(0, 5);
    }
    return allQuestions;
  }, [allQuestions, quizMode]);

  const currentQuestion = activeQuestions[currentQIndex];

  const handleSelectAnswer = (key: 'a' | 'b' | 'c' | 'd') => {
    if (isFinished) return;
    setUserAnswers((prev) => ({ ...prev, [currentQuestion.id]: key }));
  };

  const handleNext = () => {
    if (currentQIndex + 1 < activeQuestions.length) {
      setCurrentQIndex((prev) => prev + 1);
    } else {
      finishQuiz();
    }
  };

  const handlePrev = () => {
    if (currentQIndex > 0) {
      setCurrentQIndex((prev) => prev - 1);
    }
  };

  const finishQuiz = () => {
    setIsFinished(true);
    // calculate score
    let correct = 0;
    activeQuestions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    saveQuizScore(subjectNameAr, correct, activeQuestions.length);
  };

  const restartQuiz = () => {
    setUserAnswers({});
    setCurrentQIndex(0);
    setIsFinished(false);
  };

  // Score stats
  const totalCount = activeQuestions.length;
  let correctCount = 0;
  activeQuestions.forEach((q) => {
    if (userAnswers[q.id] === q.correctAnswer) correctCount++;
  });
  const scorePercent = totalCount ? Math.round((correctCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
            <GraduationCap className="w-4 h-4" />
            <span>بنك أسئلة المحاضرة المعتمدة (Doctor's Exam MCQs)</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            اختبار قياس الاستيعاب الفوري ({totalCount} سؤال)
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            جميع الأسئلة التالية مأخوذة حرفياً من شرائح الدكتور وملاحظات الشرح للتدريب على أسئلة الامتحانات.
          </p>
        </div>

        {!isFinished && (
          <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl self-start md:self-auto">
            <button
              onClick={() => {
                setQuizMode('all');
                restartQuiz();
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                quizMode === 'all'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              الامتحان الكامل ({allQuestions.length})
            </button>
            <button
              onClick={() => {
                setQuizMode('quick');
                restartQuiz();
              }}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${
                quizMode === 'quick'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              تحدي سريع (5 أسئلة)
            </button>
          </div>
        )}
      </div>

      {/* QUIZ IN PROGRESS */}
      {!isFinished ? (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Progress Indicator */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">
                السؤال {currentQIndex + 1} من {activeQuestions.length}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-blue-600 font-medium">
                شريحة {currentQuestion?.slideNum}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {activeQuestions.map((q, idx) => (
                <button
                  key={q.id}
                  onClick={() => setCurrentQIndex(idx)}
                  className={`w-6 h-6 rounded-full text-[11px] font-bold font-mono transition-all ${
                    idx === currentQIndex
                      ? 'bg-blue-600 text-white ring-2 ring-blue-300'
                      : userAnswers[q.id]
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Question Box */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-8 space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-md">
                السؤال رقم {currentQIndex + 1}
              </span>
              <h2 className="text-lg md:text-xl font-bold text-slate-900 leading-snug">
                {currentQuestion.question}
              </h2>
            </div>

            {/* Answer Options */}
            <div className="space-y-3 pt-2">
              {currentQuestion.options.map((opt) => {
                const isSelected = userAnswers[currentQuestion.id] === opt.key;

                return (
                  <button
                    key={opt.key}
                    onClick={() => handleSelectAnswer(opt.key)}
                    className={`w-full text-right p-4 rounded-xl border-2 transition-all flex items-center justify-between text-sm ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/70 text-blue-950 font-bold shadow-2xs'
                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-lg font-mono flex items-center justify-center text-xs font-bold uppercase shrink-0 ${
                          isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {opt.key}
                      </span>
                      <span>{opt.text}</span>
                    </div>
                    {isSelected && <Check className="w-5 h-5 text-blue-600 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Navigation buttons */}
            <div className="pt-6 border-t border-slate-100 flex items-center justify-between">
              <button
                disabled={currentQIndex === 0}
                onClick={handlePrev}
                className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5"
              >
                <ArrowRight className="w-4 h-4" />
                <span>السابق</span>
              </button>

              <button
                onClick={handleNext}
                className="px-6 py-2.5 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors flex items-center gap-1.5 shadow-2xs"
              >
                <span>
                  {currentQIndex + 1 === activeQuestions.length ? 'إنهاء وحساب النتيجة' : 'التالي'}
                </span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* QUIZ SUMMARY & REVIEW */
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Result Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-2xs">
              <Trophy className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {scorePercent >= 85
                  ? 'ممتاز جداً! استيعاب كامل للمحاضرة 🎉'
                  : scorePercent >= 60
                  ? 'أداء جيد! ينصح بمراجعة النقاط غير الصحيحة 👍'
                  : 'تحتاج لإعادة قراءة الشرح ومراجعة المصطلحات 📚'}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                حصلت على {correctCount} من إجمالي {totalCount} أسئلة ({scorePercent}%)
              </p>
            </div>

            <div className="pt-2 flex justify-center gap-3">
              <button
                onClick={restartQuiz}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors inline-flex items-center gap-2 shadow-2xs"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة الاختبار</span>
              </button>
            </div>
          </div>

          {/* Detailed Question Review */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              مراجعة وتفسير جميع الأسئلة ({activeQuestions.length} سؤال):
            </h3>

            {activeQuestions.map((q, idx) => {
              const userPick = userAnswers[q.id];
              const isCorrect = userPick === q.correctAnswer;

              return (
                <div
                  key={q.id}
                  className={`p-6 rounded-2xl border bg-white space-y-3 ${
                    isCorrect ? 'border-emerald-200' : 'border-rose-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2">
                      <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center text-xs font-mono shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div>
                        <h4 className="font-bold text-sm text-slate-900">{q.question}</h4>
                        <span className="text-[11px] text-slate-400">شريحة {q.slideNum}</span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold shrink-0 ${
                        isCorrect
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" /> صحيحة
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> خاطئة
                        </>
                      )}
                    </span>
                  </div>

                  {/* Options state */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                    {q.options.map((opt) => {
                      const isCorrectAnswer = opt.key === q.correctAnswer;
                      const isUserChoice = opt.key === userPick;

                      let style = 'bg-slate-50 text-slate-600 border-slate-200';
                      if (isCorrectAnswer) {
                        style = 'bg-emerald-50 text-emerald-900 font-bold border-emerald-400';
                      } else if (isUserChoice && !isCorrect) {
                        style = 'bg-rose-50 text-rose-900 line-through border-rose-300';
                      }

                      return (
                        <div
                          key={opt.key}
                          className={`p-2.5 rounded-lg border flex items-center justify-between ${style}`}
                        >
                          <span>
                            ({opt.key}) {opt.text}
                          </span>
                          {isCorrectAnswer && (
                            <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">
                              الإجابة الصحيحة
                            </span>
                          )}
                          {isUserChoice && !isCorrect && (
                            <span className="text-[10px] bg-rose-600 text-white px-1.5 py-0.5 rounded font-bold">
                              إجابتك
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation box */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    <span className="font-bold text-slate-900 block mb-0.5">
                      💡 تفسير الدكتور وسر الإجابة:
                    </span>
                    <p>{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
