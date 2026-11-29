import React, { useState } from 'react';
import { LectureData, SlideData, Subject } from '../../types';
import { normalizeSlide, slugifyId } from '../../utils/catalogStore';
import { X, FileText, CheckCircle2 } from 'lucide-react';

interface QuickBulkPasteModalProps {
  subjects: Subject[];
  defaultSubjectId: string;
  existingLecturesCount: number;
  onSaveLecture: (lecture: LectureData) => Promise<void>;
  onClose: () => void;
}

/**
 * Pure client-side instant parser (0 AI quota, works 100% free & offline forever).
 * Splits pasted text by "SLIDE X:" / "سلايد X" markers or blank-line sections.
 */
function parseRawSlidesOffline(rawText: string): SlideData[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  // Split on slide headings like "🔹 SLIDE 1:" or "SLIDE 1:" or "سلايد 1:"
  const slideRegex = /(?:^|\n)(?:[^\n]{0,4}\s*)?(?:SLIDE|سلايد)\s*(\d+)\s*[:\-–]?\s*([^\n]*)/gi;
  const matches = Array.from(normalized.matchAll(slideRegex));

  if (matches.length > 0) {
    return matches.map((m, idx) => {
      const start = (m.index ?? 0) + m[0].length;
      const end = idx + 1 < matches.length ? (matches[idx + 1].index ?? normalized.length) : normalized.length;
      const slideNum = Number(m[1]) || idx + 1;
      const heading = (m[2] || '').trim() || `Slide ${slideNum}`;
      const body = normalized.slice(start, end).trim();

      const lines = body
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);

      const sentenceTranslations: { english: string; arabic: string }[] = [];
      const points: { en?: string; ar: string }[] = [];

      for (const line of lines) {
        const eqMatch = line.match(/^[•\-\*]?\s*"?([^"=]+)"?\s*=\s*"?([^"]+)"?$/);
        if (eqMatch) {
          sentenceTranslations.push({
            english: eqMatch[1].trim(),
            arabic: eqMatch[2].trim(),
          });
        } else if (/[\u0600-\u06FF]/.test(line)) {
          points.push({ ar: line.replace(/^[•\-\*]\s*/, '') });
        }
      }

      return normalizeSlide(
        {
          id: Date.now() + idx,
          slideNumber: slideNum,
          title: heading,
          slideText: body || heading,
          sentenceTranslations,
          lecturerExplanationAr: points[0]?.ar || '',
          lecturerExplanation: lines[0] || heading,
          aiExplanation: { points: points.slice(1) },
        },
        slideNum
      );
    });
  }

  // Fallback: split by double newlines into slides
  const blocks = normalized
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return blocks.map((block, idx) => {
    const firstLine = block.split('\n')[0].trim().slice(0, 120);
    return normalizeSlide(
      {
        id: Date.now() + idx,
        slideNumber: idx + 1,
        title: firstLine || `Slide ${idx + 1}`,
        slideText: block,
        lecturerExplanationAr: /[\u0600-\u06FF]/.test(block) ? block : '',
        lecturerExplanation: block,
      },
      idx + 1
    );
  });
}

export const QuickBulkPasteModal: React.FC<QuickBulkPasteModalProps> = ({
  subjects,
  defaultSubjectId,
  existingLecturesCount,
  onSaveLecture,
  onClose,
}) => {
  const [subjectId, setSubjectId] = useState(defaultSubjectId);
  const [lectureNumber, setLectureNumber] = useState(existingLecturesCount + 1);
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [rawText, setRawText] = useState('');
  const [saving, setSaving] = useState(false);

  const previewSlides = parseRawSlidesOffline(rawText);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (previewSlides.length === 0) return;

    const finalTitleAr = titleAr.trim() || `المحاضرة ${lectureNumber}`;
    const finalTitleEn = titleEn.trim() || `Lecture ${lectureNumber}`;

    const lecture: LectureData = {
      id: slugifyId(`${subjectId}-lec-${lectureNumber}-${finalTitleEn}`, 'lec'),
      subjectId,
      lectureNumber: Math.max(1, Number(lectureNumber) || 1),
      title: finalTitleEn,
      titleAr: finalTitleAr,
      partInfo: `${previewSlides.length} سلايدات متتابعة`,
      description: `محاضرة مستوردة مباشرة (${previewSlides.length} سلايدات).`,
      slides: previewSlides,
    };

    setSaving(true);
    try {
      await onSaveLecture(lecture);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-700" />
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
              استيراد محاضرة سريعة باللصق (مجاني 100% بدون حدود)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleImport} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">المادة</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameAr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                رقم المحاضرة
              </label>
              <input
                type="number"
                min={1}
                max={200}
                value={lectureNumber}
                onChange={(e) => setLectureNumber(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                عنوان المحاضرة بالعربي
              </label>
              <input
                type="text"
                placeholder="مثال: المحاضرة 2 — العرض والطلب"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              عنوان المحاضرة بالإنجليزي (اختياري)
            </label>
            <input
              type="text"
              dir="ltr"
              placeholder="e.g., Supply and Demand"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              الصق نص المحاضرة هنا (افصل السلايدات بـ SLIDE 1: أو سلايد 1: أو بسطر فارغ)
            </label>
            <textarea
              rows={8}
              dir="auto"
              placeholder={`SLIDE 1: Supply & Demand - العرض والطلب\n"Demand" = "الطلب"\nالطلب يعبر عن رغبة وقدرة المستهلك...\n\nSLIDE 2: Law of Demand - قانون الطلب\n...`}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-sans focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {previewSlides.length > 0 && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">
                تم التعرف تلقائياً على {previewSlides.length} سلايدات جاهزة للإضافة الفورية (ويمكنك تعديل أي سلايد بعدها).
              </span>
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving || previewSlides.length === 0}
              className="px-5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold disabled:opacity-40"
            >
              {saving ? 'جاري الاستيراد...' : `إضافة المحاضرة (${previewSlides.length} سلايد)`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
