import React, { useState } from 'react';
import { Scale, ArrowLeftRight, CheckCircle2, AlertTriangle, Sparkles, HelpCircle } from 'lucide-react';

interface InteractiveModelsProps {
  onGoToSlide?: (slideNum: number) => void;
}

export const InteractiveModels: React.FC<InteractiveModelsProps> = ({ onGoToSlide }) => {
  // Scarcity Balance State
  const [wantsWeight, setWantsWeight] = useState<number>(85);
  const [resourcesWeight, setResourcesWeight] = useState<number>(35);
  const [activeChainStep, setActiveChainStep] = useState<number>(0);
  const [activeDecisionLevel, setActiveDecisionLevel] = useState<'individual' | 'institution' | 'society'>('individual');
  const [selectedOpportunityOption, setSelectedOpportunityOption] = useState<number>(0);

  // Compute tilt angle (negative = left heavier, wants heavier)
  const diff = wantsWeight - resourcesWeight;
  const tiltDeg = Math.min(Math.max(-diff * 0.22, -18), 18);

  const chainSteps = [
    {
      step: 1,
      title: 'رغبات غير محدودة + موارد محدودة',
      titleEn: 'Unlimited Wants + Limited Resources',
      badge: 'المدخلات الأساسية',
      description: 'الإنسان بطبعه كائن متجدد الرغبات (Insatiable desires) لا يشبع أبداً، بينما عناصر الإنتاج والموارد الطبيعية والمالية والوقت محدودة بكميات ثابتة.',
      keyTakeaway: 'النتيجة الحتمية: الموارد تعجز عن تلبية كل ما يرغب فيه البشر.',
    },
    {
      step: 2,
      title: 'المشكلة المركزية: الندرة',
      titleEn: 'The Core Problem: Scarcity',
      badge: 'جوهر علم الاقتصاد',
      description: 'الندرة ليست فقراً وليست عجزاً مؤقتاً، بل هي صفة دائمة وشاملة لكل المجتمعات (All Economies)، تعني أن الموارد غير كافية لإنتاج جميع السلع والخدمات.',
      keyTakeaway: 'سؤال امتحان: هل تواجه الدول الغنية الندرة؟ نعم، جميع الاقتصادات بلا استثناء!',
    },
    {
      step: 3,
      title: 'حتمية الاختيار والمفاضلة',
      titleEn: 'The Necessity of Choice',
      badge: 'مستويات القرار الثلاثة',
      description: 'بما أنه لا يمكننا الحصول على كل شيء، يجب على الأفراد والمؤسسات والمجتمع اتخاذ قرارات بالاختيار بين البدائل المتاحة وترتيب الأولويات.',
      keyTakeaway: 'يدرس علم الاقتصاد كيف يتخذ الأفراد والمؤسسات والمجتمع هذه القرارات.',
    },
    {
      step: 4,
      title: 'تكلفة الفرصة البديلة',
      titleEn: 'Opportunity Cost',
      badge: 'ثمن كل قرار',
      description: 'قيمة أفضل بديل يتم التضحية به عند اتخاذ قرار ما (The value of the next best alternative given up). فكل اختيار له تكلفة ضمنية تم التنازل عنها.',
      keyTakeaway: 'ساعتان مذاكرة تعني التضحية بأجر ساعتي عمل أو الترفيه.',
    },
  ];

  const opportunityScenarios = [
    {
      action: 'مذاكرة ساعتين لمادة الاقتصاد',
      cost: 'التضحية بـ (200 ج.م كأجر عمل جزئي لم تذهب إليه) أو (ساعتي ترفيه وراحة)',
      benefit: 'فهم الأساسيات، حصد درجات الامتحان النهائي، واجتياز المقرر بامتياز',
    },
    {
      action: 'شراء هاتف ذكي حديث بقيمة 20,000 ج.م',
      cost: 'التضحية بالاشتراك في كورسات لغة أو استثمار هذا المبلغ في شهادة بنكية',
      benefit: 'مواكبة التكنولوجيا والاستفادة من سرعة الجهاز الجديد',
    },
    {
      action: 'قرار الدولة بناء مستشفى حكومي جديد',
      cost: 'التضحية بعدم رصف طريق سريع جديد أو عدم بناء 5 مدارس بهذه الميزانية',
      benefit: 'تحسين الرعاية الصحية لآلاف المواطنين في تلك المنطقة',
    },
  ];

  return (
    <div className="space-y-10 py-2">
      {/* SECTION 1: INTERACTIVE SCARCITY BALANCE SCALE */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
              <Scale className="w-4 h-4" />
              <span>محاكاة تفاعلية لسلايد 4 و 5 (Slide 4 & 5 Simulation)</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              ميزان الندرة التفاعلي: الرغبات اللامحدودة مقابل الموارد المحدودة
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              جرّب تحريك مؤشرات الرغبات والموارد لتكتشف بصرياً لماذا تُعد "الندرة" مشكلة أبدية غير قابلة للاختفاء.
            </p>
          </div>
          {onGoToSlide && (
            <button
              onClick={() => onGoToSlide(4)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors shrink-0 self-start md:self-auto"
            >
              <span>الانتقال لشرح سلايد 4</span>
              <span aria-hidden="true">←</span>
            </button>
          )}
        </div>

        {/* Visual Balance Apparatus */}
        <div className="mt-8 bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-xl p-6 md:p-8 border border-slate-200 relative overflow-hidden">
          {/* Status Message */}
          <div className="text-center mb-6">
            <span
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all ${
                diff > 15
                  ? 'bg-rose-100 text-rose-800 border border-rose-200'
                  : diff < -15
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              {diff > 15 ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  حالة الندرة الحقيقية (Scarcity): كفة الرغبات أثقل من كفة الموارد المتاحة!
                </>
              ) : diff < -15 ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  وفرة افتراضية نادرة الحدوث: الموارد تفوق الرغبات اللحظية
                </>
              ) : (
                <>
                  <Scale className="w-3.5 h-3.5" />
                  توازن مؤقت نادر: الرغبات تكاد تعادل الموارد
                </>
              )}
            </span>
          </div>

          {/* SVG Animated Scale */}
          <div className="relative w-full max-w-lg mx-auto h-64 flex items-center justify-center">
            <svg
              className="w-full h-full"
              viewBox="0 0 500 240"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Stand Base */}
              <polygon points="210,230 290,230 270,180 230,180" fill="#334155" />
              {/* Vertical Pole */}
              <rect x="245" y="40" width="10" height="150" rx="3" fill="#475569" />
              {/* Top Pivot Center */}
              <circle cx="250" cy="45" r="9" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />

              {/* Tilting Lever Beam */}
              <g
                style={{
                  transform: `rotate(${tiltDeg}deg)`,
                  transformOrigin: '250px 45px',
                  transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {/* Horizontal Beam */}
                <rect x="70" y="42" width="360" height="7" rx="3.5" fill="#1E293B" />

                {/* Left Pan Attachment (Wants) */}
                <line x1="100" y1="46" x2="80" y2="135" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                <line x1="100" y1="46" x2="120" y2="135" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                <path d="M 60 140 Q 100 160 140 140 Z" fill="#EF4444" opacity="0.9" />
                <rect x="75" y="105" width="50" height="30" rx="4" fill="#DC2626" />
                <text x="100" y="124" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle">
                  WANTS
                </text>
                <text x="100" y="175" fill="#991B1B" fontSize="11" fontWeight="bold" textAnchor="middle">
                  رغبات غير محدودة ({wantsWeight}%)
                </text>

                {/* Right Pan Attachment (Resources) */}
                <line x1="400" y1="46" x2="380" y2="135" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                <line x1="400" y1="46" x2="420" y2="135" stroke="#64748B" strokeWidth="2" strokeDasharray="3 3" />
                <path d="M 360 140 Q 400 160 440 140 Z" fill="#2563EB" opacity="0.9" />
                <rect x="375" y="105" width="50" height="30" rx="4" fill="#1D4ED8" />
                <text x="400" y="124" fill="#FFFFFF" fontSize="9" fontWeight="bold" textAnchor="middle">
                  RESOURCES
                </text>
                <text x="400" y="175" fill="#1E40AF" fontSize="11" fontWeight="bold" textAnchor="middle">
                  موارد محدودة ({resourcesWeight}%)
                </text>
              </g>
            </svg>
          </div>

          {/* Interactive Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 pt-6 border-t border-slate-200">
            {/* Wants Slider */}
            <div className="bg-white p-4 rounded-xl border border-rose-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-rose-700">
                  كفة الرغبات والحاجات (Wants & Desires)
                </span>
                <span className="text-sm font-mono font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">
                  {wantsWeight} نقطة
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={wantsWeight}
                onChange={(e) => setWantsWeight(Number(e.target.value))}
                className="w-full h-2 bg-rose-100 rounded-lg appearance-none cursor-pointer accent-rose-600"
              />
              <div className="flex justify-between text-xs text-slate-600 mt-2">
                <span>حاجات بيولوجية فقط</span>
                <span>تطلعات لا نهائية + كماليات</span>
              </div>
            </div>

            {/* Resources Slider */}
            <div className="bg-white p-4 rounded-xl border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-blue-700">
                  كفة الموارد والإنتاج (Scarce Resources)
                </span>
                <span className="text-sm font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {resourcesWeight} نقطة
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={resourcesWeight}
                onChange={(e) => setResourcesWeight(Number(e.target.value))}
                className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-xs text-slate-600 mt-2">
                <span>موارد شحيحة جداً</span>
                <span>موارد وتقنية متطورة</span>
              </div>
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
            <button
              onClick={() => {
                setWantsWeight(90);
                setResourcesWeight(30);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors font-medium shadow-2xs"
            >
              🔄 تطبيق وضع المحاضرة النموذجي (Wants &gt;&gt; Resources)
            </button>
            <button
              onClick={() => {
                setWantsWeight(50);
                setResourcesWeight(50);
              }}
              className="text-xs px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors font-medium shadow-2xs"
            >
              ⚖️ توازن نظري مستحيل الاستمرار
            </button>
          </div>
        </div>

        {/* 4 Graphic Clues from Doctor's Slide 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-amber-600 block mb-1">🌴 جزيرة الأحلام الاستوائية</span>
            <p className="text-xs text-slate-600 leading-relaxed">
              ترمز في سلايد الدكتور إلى أن الإنسان يحلم دائماً بالراحة والرفاهية والرحلات، فالرغبات الذهنية لا حدود تقيدها.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-rose-600 block mb-1">🤤 الوجه اللعوب المشتهي (Craving)</span>
            <p className="text-xs text-slate-600 leading-relaxed">
              يعبر عن ظاهرة "Non-satiation" في علم الاقتصاد؛ فكلما أُشبعت رغبة، تولدت رغبات جديدة فوراً.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-blue-600 block mb-1">👖 الجيوب الفارغة (Empty Pockets)</span>
            <p className="text-xs text-slate-600 leading-relaxed">
              تذكير صارخ بالواقع المادي: الدخل والوقت والموارد محدودة ويجب توزيعها بدقة فائقة.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-xs font-bold text-purple-600 block mb-1">🏷️ كلمة DESIRE الحمراء</span>
            <p className="text-xs text-slate-600 leading-relaxed">
              هي المحرك النفسي؛ فالرغبات تنبع من طبيعة النفس البشرية وتتضخم بالإعلانات والمجتمع والتكنولوجيا.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE 4-STEP ECONOMIC CHAIN */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 mb-1">
              <ArrowLeftRight className="w-4 h-4" />
              <span>السلسلة المنطقية المتكاملة لمقرر الاقتصاد (The Economic Logic Chain)</span>
            </div>
            <h3 className="text-xl font-bold text-slate-900">
              سلسلة المشكلة الاقتصادية: من الرغبة حتى تكلفة الفرصة البديلة
            </h3>
            <p className="text-sm text-slate-600 mt-1">
              اضغط على أي مرحلة في السلسلة لقراءة تفكيكها الدقيق كما ورد في سلايد الدكتور وملاحظاته.
            </p>
          </div>
        </div>

        {/* Chain Steps Navigation */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-6">
          {chainSteps.map((s, index) => {
            const isActive = activeChainStep === index;
            return (
              <button
                key={s.step}
                onClick={() => setActiveChainStep(index)}
                className={`text-right p-4 rounded-xl border transition-all text-sm ${
                  isActive
                    ? 'border-indigo-600 bg-indigo-50/70 shadow-xs ring-1 ring-indigo-500'
                    : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      isActive ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {s.step}
                  </span>
                  <span className="text-[11px] text-slate-600 font-medium">{s.badge}</span>
                </div>
                <div className="font-bold text-slate-900 line-clamp-1">{s.title}</div>
                <div className="text-[11px] text-slate-600 font-mono mt-0.5 line-clamp-1">
                  {s.titleEn}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Step Detailed Card */}
        <div className="mt-6 p-6 rounded-xl bg-slate-50 border border-slate-200">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full inline-block mb-1">
                المرحلة {chainSteps[activeChainStep].step}: {chainSteps[activeChainStep].badge}
              </span>
              <h4 className="text-lg font-bold text-slate-900">
                {chainSteps[activeChainStep].title}
              </h4>
              <p className="text-xs font-mono text-slate-600">
                {chainSteps[activeChainStep].titleEn}
              </p>
            </div>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed mb-4">
            {chainSteps[activeChainStep].description}
          </p>
          <div className="p-3 bg-white rounded-lg border border-indigo-200 flex items-start gap-2 text-xs text-indigo-900 font-medium">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>{chainSteps[activeChainStep].keyTakeaway}</span>
          </div>
        </div>
      </section>

      {/* SECTION 3: DECISION MAKERS TRIANGLE & OPPORTUNITY COST CALCULATOR */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Decision Makers Triangle */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
            <HelpCircle className="w-4 h-4" />
            <span>سلايد 3: مستويات اتخاذ القرار في علم الاقتصاد</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-4">
            المستويات الثلاثة للقرار تحت ظروف الندرة
          </h3>

          <div className="flex gap-2 p-1 bg-slate-100 rounded-lg mb-4">
            <button
              onClick={() => setActiveDecisionLevel('individual')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
                activeDecisionLevel === 'individual'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1. الأفراد (Individuals)
            </button>
            <button
              onClick={() => setActiveDecisionLevel('institution')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
                activeDecisionLevel === 'institution'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2. المؤسسات (Institutions)
            </button>
            <button
              onClick={() => setActiveDecisionLevel('society')}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-colors ${
                activeDecisionLevel === 'society'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              3. المجتمع (Society)
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
            {activeDecisionLevel === 'individual' && (
              <div>
                <span className="text-xs font-bold text-blue-700 block mb-1">
                  الفرد والأسرة (One Person / Household)
                </span>
                <p className="text-xs text-slate-700 leading-relaxed mb-3">
                  يقرر كيف يقسم وقته اليومي المحدود (دراسة أم عمل أم ترفيه) وكيف ينفق دخله ومصروفه بين الاحتياجات الأساسية كالطعام والمواصلات، وبين الرغبات كشراء جهاز إلكتروني جديد.
                </p>
                <div className="text-[11px] bg-blue-50 text-blue-800 p-2 rounded border border-blue-200 font-medium">
                  مثال المحاضرة: طالب جامعي يقرر كيفية إنفاق مصروفه الشخصي بين الكتب والأنشطة.
                </div>
              </div>
            )}

            {activeDecisionLevel === 'institution' && (
              <div>
                <span className="text-xs font-bold text-purple-700 block mb-1">
                  المؤسسات والشركات والبنوك (Firms & Organizations)
                </span>
                <p className="text-xs text-slate-700 leading-relaxed mb-3">
                  تحدد كمية السلع التي ستنتجها، وعدد العمال الذين ستوظفهم، ومقدار الأموال التي ستستثمرها في البحث والتطوير بدلاً من توزيعها كأرباح نقدية فورية.
                </p>
                <div className="text-[11px] bg-purple-50 text-purple-800 p-2 rounded border border-purple-200 font-medium">
                  مثال: شركة تقرر ما إذا كانت ستبني مصنعاً جديداً أو تطور نظام البرمجيات لديها.
                </div>
              </div>
            )}

            {activeDecisionLevel === 'society' && (
              <div>
                <span className="text-xs font-bold text-emerald-700 block mb-1">
                  المجتمع والدولة ككل (The Whole Nation)
                </span>
                <p className="text-xs text-slate-700 leading-relaxed mb-3">
                  تتخذ القرارات الكبرى في الموازنة العامة وتوزيع الناتج القومي: الإجابة على الأسئلة الثلاثة (ماذا ننتج؟ كيف ننتج؟ ولمن ننتج؟)، والمفاضلة بين الإنفاق على الرعاية الصحية والتعليم مقابل الدفاع الوطني والطرق.
                </p>
                <div className="text-[11px] bg-emerald-50 text-emerald-800 p-2 rounded border border-emerald-200 font-medium">
                  مثال: المفاضلة الكلاسيكية للاقتصاد الكلي "المدافع أم الزبدة" (Guns vs Butter).
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Opportunity Cost Interactive Explorer */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 mb-1">
            <Scale className="w-4 h-4" />
            <span>سلايد 5: مفهوم تكلفة الفرصة البديلة (Opportunity Cost)</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">
            مستكشف قرارات تكلفة الفرصة البديلة
          </h3>
          <p className="text-xs text-slate-600 mb-4">
            كل قرار تختاره يعني بالضرورة التنازل عن خيار آخر هو "تكلفة الفرصة البديلة".
          </p>

          <div className="space-y-2 mb-4">
            {opportunityScenarios.map((sc, i) => (
              <button
                key={i}
                onClick={() => setSelectedOpportunityOption(i)}
                className={`w-full text-right p-3 rounded-lg border text-xs transition-colors flex items-center justify-between ${
                  selectedOpportunityOption === i
                    ? 'border-emerald-600 bg-emerald-50/70 text-slate-900 font-bold'
                    : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                }`}
              >
                <span>{sc.action}</span>
                <span className="text-xs font-mono text-emerald-700">اختيار {i + 1}</span>
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase block mb-0.5">
                ما الذي تكتسبه من هذا الخيار؟ (Benefit)
              </span>
              <p className="text-xs text-slate-800 font-medium">
                {opportunityScenarios[selectedOpportunityOption].benefit}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <span className="text-xs font-bold text-rose-600 block mb-0.5">
                تكلفة الفرصة البديلة التي ضحيت بها: (Opportunity Cost)
              </span>
              <p className="text-xs text-rose-900 font-medium bg-rose-50 p-2 rounded border border-rose-200">
                {opportunityScenarios[selectedOpportunityOption].cost}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
