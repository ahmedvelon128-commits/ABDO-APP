import React, { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Bookmark, Search } from 'lucide-react';

interface ComparisonRow {
  col1: string;
  col2: string;
  col3: string;
  col4?: string;
}

interface ComparisonTable {
  id: string;
  title: string;
  badge: string;
  headers: string[];
  rows: ComparisonRow[];
}

export const ComparisonsView: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const comparisonTables: ComparisonTable[] = [
    {
      id: 'terms-family',
      title: 'عائلة مصطلحات الاقتصاد (Economics / Economy / Economist / Economic / Economical)',
      badge: 'أسئلة لغوية واصطلاحية متكررة',
      headers: ['المصطلح (Term)', 'النوع والمعنى', 'المعنى بالعربية', 'المثال وسياق الاستخدام'],
      rows: [
        {
          col1: 'Economics',
          col2: 'Noun (Science / Academic subject)',
          col3: 'علم الاقتصاد كفرع دراسي',
          col4: 'Economics is a social science that studies choices.',
        },
        {
          col1: 'Economy',
          col2: 'Noun (National real system)',
          col3: 'النظام الاقتصادي لدولة ما (إنتاج، وظائف، أسعار)',
          col4: 'The Egyptian economy faces dynamic growth.',
        },
        {
          col1: 'Economist',
          col2: 'Noun (Person / Scholar)',
          col3: 'الخبير أو العالم الاقتصادي',
          col4: 'Adam Smith and Alfred Marshall are famous economists.',
        },
        {
          col1: 'Economic',
          col2: 'Adjective (Related to the economy)',
          col3: 'اقتصادي (مرتبط بأمور النظام الاقتصادي والمالي)',
          col4: 'An economic crisis / Economic growth.',
        },
        {
          col1: 'Economical',
          col2: 'Adjective (Saving money / Cost-effective)',
          col3: 'مُوفِّر / غير مسرف / ذو جدوى مالية وتوفيرية',
          col4: 'An economical car (uses very little fuel).',
        },
      ],
    },
    {
      id: 'science-types',
      title: 'مقارنة: العلوم الاجتماعية مقابل العلوم الطبيعية (Social vs Natural Sciences)',
      badge: 'سؤال السلايد 3: Why social science?',
      headers: ['وجه المقارنة (Aspect)', 'العلوم الاجتماعية (Social Science)', 'العلوم الطبيعية (Natural Science)'],
      rows: [
        {
          col1: 'موضوع الدراسة (Subject)',
          col2: 'السلوك الإنساني والمجتمع والعلاقات الاجتماعية (Human behavior & social life)',
          col3: 'المادة والطبيعة والكون الفيزيائي والبيولوجي (Matter, nature & physical laws)',
        },
        {
          col1: 'أمثلة أكاديمية (Examples)',
          col2: 'علم الاقتصاد، العلوم السياسية، علم الاجتماع، القانون',
          col3: 'الفيزياء، الكيمياء، الأحياء، الفلك',
        },
        {
          col1: 'إجراء التجارب (Experiments)',
          col2: 'صعبة جداً معملياً؛ يعتمد على النماذج والافتراضات مثل Ceteris Paribus (ثبات العوامل)',
          col3: 'تجارب معملية منضبطة في بيئة خاضعة للتحكم الدقيق (Laboratory testing)',
        },
        {
          col1: 'طبيعة النتائج والقوانين (Results)',
          col2: 'نزعات وميول احتمالية وسلوكية تتغير بتغير الثقافة والزمن',
          col3: 'قوانين حتمية دقيقة وثابتة كقوانين الجاذبية والديناميكا',
        },
      ],
    },
    {
      id: 'scarcity-shortage',
      title: 'المقارنة الرباعية الحاسمة: الندرة vs العجز vs الفقر vs الندرة العينية',
      badge: 'الفرق الأهم في سلايد 4 و 5',
      headers: ['المفهوم (Concept)', 'طبيعة الحالة', 'النطاق والشمول', 'مثال توضيحي دقيق'],
      rows: [
        {
          col1: 'Scarcity (الندرة)',
          col2: 'صفة دائمة وأبدية (Permanent Condition) لعدم كفاية الموارد',
          col3: 'شاملة لكل الاقتصادات (All Economies) والدول الغنية والفقيرة',
          col4: 'حتى لو كنت مليارديراً، وقتك وموارد العالم تظل محدودة مقارنة بكل ما يمكن تخيله.',
        },
        {
          col1: 'Shortage (العجز / النقص)',
          col2: 'حالة سوقية مؤقتة (Temporary Situation) عند سعر معين',
          col3: 'خاصة بسلعة معينة في سوق محدد عندما يفوق الطلب المعروض',
          col4: 'اختفاء سلعة السكر أو الزيت من المحلات لعدة أسابيع ثم عودتها بعد تعديل السعر.',
        },
        {
          col1: 'Poverty (الفقر)',
          col2: 'حالة اجتماعية واقتصادية تعني عدم كفاية الدخل لتأمين الضروريات',
          col3: 'تخص فئات أو دول محددة تعجز عن تلبية الحد الأدنى للمعيشة',
          col4: 'عجز أسرة عن توفير الغذاء الصحي والمأوى الآمن والمياه النظيفة.',
        },
        {
          col1: 'Rarity (الندرة العينية)',
          col2: 'قلة عدد النسخ الموجودة فيزيائياً في العالم',
          col3: 'لا ترتبط بالضرورة بالاقتصاد؛ إذا لم يرغب بها أحد فليس لها قيمة اقتصادية',
          col4: 'لوحة أثرية أو حجر نيزكي نادر لا يوجد منه سوى قطعة واحدة.',
        },
      ],
    },
    {
      id: 'needs-wants',
      title: 'الحاجات الأساسية مقابل الرغبات اللانهائية (Needs vs Wants)',
      badge: 'سلايد 3 و 4',
      headers: ['المعيار', 'الحاجات (Needs)', 'الرغبات (Wants)'],
      rows: [
        {
          col1: 'التعريف',
          col2: 'الضروريات الأساسية التي لا يمكن للإنسان البقاء على قيد الحياة بدونها',
          col3: 'التطلعات والكماليات التي يرغب الإنسان باقتنائها لزيادة رفاهيته',
        },
        {
          col1: 'الحدود والإشباع',
          col2: 'محدودة بطبيعتها الفسيولوجية (كمية محددة من السعرات والماء تكفي للشبع)',
          col3: 'غير محدودة (Unlimited) وتتجدد باستمرار مع التكنولوجيا والوسط الاجتماعي',
        },
        {
          col1: 'أمثلة',
          col2: 'الخبز، الماء النقي، المأوى الأساسي، الدواء الضروري',
          col3: 'أحدث طراز من الآيفون، قضاء عطلة على يخت، حقائب الماركات العالمية',
        },
      ],
    },
    {
      id: 'goods-services',
      title: 'السلع المادية مقابل الخدمات (Goods vs Services)',
      badge: 'سلايد 5',
      headers: ['المعيار', 'السلع (Goods)', 'الخدمات (Services)'],
      rows: [
        {
          col1: 'الطبيعة الفيزيائية',
          col2: 'ملموسة (Tangible products) يمكن مسكها ورؤيتها',
          col3: 'غير ملموسة (Intangible activities) تمثل جهداً أو خبرة مقدمة للغير',
        },
        {
          col1: 'التخزين والنقل',
          col2: 'يمكن تخزينها ونقلها من مكان لآخر وبيعها لاحقاً',
          col3: 'تُستهلك لحظة إنتاجها ولا يمكن وضعها على رفوف المخزن',
        },
        {
          col1: 'أمثلة من المحاضرة',
          col2: 'الهاتف، السيارة، القميص، رغيف الخبز',
          col3: 'شرح الأستاذ الجامعي، الكشف الطبي عند الطبيب، الاستشارة القانونية للمحامي',
        },
      ],
    },
    {
      id: 'free-economic-goods',
      title: 'السلع الحرة مقابل السلع الاقتصادية (Free Goods vs Economic Goods)',
      badge: 'معلومات إضافية مهمة',
      headers: ['المعيار', 'السلع الحرة (Free Goods)', 'السلع الاقتصادية (Economic Goods)'],
      rows: [
        {
          col1: 'صفة الندرة',
          col2: 'ليست نادرة (غير محدودة الكمية ومجانية من الطبيعة)',
          col3: 'نادرة ومحدودة (Scarce) تتطلب موارد لتصنيعها أو استخراجها',
        },
        {
          col1: 'السعر وتكلفة الفرصة',
          col2: 'ليس لها سعر في السوق، وتكلفتها البديلة تساوي صفر',
          col3: 'لها ثمن وسعر موجب، ولها تكلفة فرصة بديلة واضحة',
        },
        {
          col1: 'أمثلة',
          col2: 'الهواء على شاطئ البحر، ضوء الشمس في الحقل',
          col3: 'المياه المعدنية المعبأة، الكهرباء، الوقود، الملابس',
        },
      ],
    },
  ];

  const filtered = comparisonTables.filter(
    (t) =>
      t.title.includes(searchTerm) ||
      t.headers.some((h) => h.includes(searchTerm)) ||
      t.rows.some((r) => Object.values(r).some((v) => v.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  return (
    <div className="space-y-8">
      {/* Search Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 mb-1">
            <ArrowLeftRight className="w-4 h-4" />
            <span>مصفوفة المقارنات والجداول المنظمة لمقرر الاقتصاد (Comparison Matrix)</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            جداول الفروق والمقارنات الشاملة لجميع السلايدات
          </h3>
          <p className="text-xs text-slate-600 mt-1">
            جميع المقارنات التي ركز عليها الدكتور ونقاط التمييز التي تأتي في أسئلة الامتحان بصيغة MCQ وصح وخطأ.
          </p>
        </div>

        {/* Search input */}
        <div className="relative min-w-[260px]">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ابحث في الجداول والمفاهيم..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pr-9 pl-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
          />
        </div>
      </div>

      {/* Tables Grid */}
      <div className="space-y-8">
        {filtered.map((table) => (
          <div
            key={table.id}
            className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden"
          >
            <div className="p-5 border-b border-slate-100 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold text-blue-700 bg-blue-100/70 px-2.5 py-0.5 rounded-full inline-block mb-1">
                  {table.badge}
                </span>
                <h4 className="text-base font-bold text-slate-900">{table.title}</h4>
              </div>
              <span className="text-xs text-slate-400 font-mono">
                {table.rows.length} عناصر مقارنة
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-100/60 text-slate-700 font-bold border-b border-slate-200">
                    {table.headers.map((h, i) => (
                      <th key={i} className="py-3 px-4 first:pr-6 last:pl-6">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {table.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-blue-900 pr-6">
                        {row.col1}
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {row.col2}
                      </td>
                      <td className="py-3.5 px-4 text-slate-800">
                        {row.col3}
                      </td>
                      {row.col4 && (
                        <td className="py-3.5 px-4 text-slate-500 font-mono text-[11px] dir-ltr text-left pl-6">
                          {row.col4}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
