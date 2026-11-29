import { Subject, LectureData } from '../types';

export const INITIAL_SUBJECTS: Subject[] = [
  {
    id: 'political_science',
    nameAr: 'علوم سياسية',
    nameEn: 'Political Science',
    code: 'POLS 101',
    color: 'from-amber-600 to-orange-700',
    badgeBg: 'bg-amber-50 border-amber-200',
    badgeText: 'text-amber-700',
    iconName: 'Landmark',
    lecturesCount: 0,
    description: 'النظم السياسية، الدولة والسلطة، الدساتير والمؤسسات، والعلاقات الدولية.',
  },
  {
    id: 'math_1',
    nameAr: 'رياضيات 1',
    nameEn: 'Mathematics 1',
    code: 'MATH 101',
    color: 'from-emerald-600 to-teal-700',
    badgeBg: 'bg-emerald-50 border-emerald-200',
    badgeText: 'text-emerald-700',
    iconName: 'Calculator',
    lecturesCount: 0,
    description: 'الدوال والتفاضل، المعادلات الجبرية، المصفوفات والمحددات، والتطبيقات الإدارية.',
  },
  {
    id: 'accounting',
    nameAr: 'محاسبة',
    nameEn: 'Principles of Accounting',
    code: 'ACCT 101',
    color: 'from-cyan-600 to-blue-700',
    badgeBg: 'bg-cyan-50 border-cyan-200',
    badgeText: 'text-cyan-700',
    iconName: 'ReceiptText',
    lecturesCount: 0,
    description: 'الدورة المحاسبية، قيود اليومية، ميزان المراجعة، والقوائم المالية (الدخل والمركز المالي).',
  },
  {
    id: 'business_admin_1',
    nameAr: 'إدارة أعمال 1',
    nameEn: 'Business Administration 1',
    code: 'BUSN 101',
    color: 'from-purple-600 to-indigo-700',
    badgeBg: 'bg-purple-50 border-purple-200',
    badgeText: 'text-purple-700',
    iconName: 'Briefcase',
    lecturesCount: 0,
    description: 'وظائف الإدارة (التخطيط، التنظيم، التوجيه، الرقابة)، ريادة الأعمال، وبيئة منظمات الأعمال.',
  },
  {
    id: 'economics',
    nameAr: 'اقتصاد',
    nameEn: 'Economics',
    code: 'ECON 101',
    color: 'from-blue-600 to-indigo-700',
    badgeBg: 'bg-blue-50 border-blue-200',
    badgeText: 'text-blue-700',
    iconName: 'TrendingUp',
    lecturesCount: 1,
    description: 'مبادئ علم الاقتصاد، الندرة والموارد، الاختيار، وفروع الاقتصاد الجزئي والكلي.',
  },
  {
    id: 'law',
    nameAr: 'قانون',
    nameEn: 'Principles of Law',
    code: 'LAW 101',
    color: 'from-rose-600 to-red-700',
    badgeBg: 'bg-rose-50 border-rose-200',
    badgeText: 'text-rose-700',
    iconName: 'Scale',
    lecturesCount: 0,
    description: 'النظرية العامة للقانون، القاعدة القانونية وخصائصها، مصادر القانون، وتطبيق القانون وتفسيره.',
  },
];

export const INITIAL_LECTURES: LectureData[] = [
  {
    id: 'econ-lec-1',
    subjectId: 'economics',
    lectureNumber: 1,
    title: 'The Fundamentals of Economics',
    titleAr: 'أساسيات علم الاقتصاد (المحاضرة 1)',
    partInfo: 'Part 1 of 3: Slides 1 to 5 (السلايدات من 1 إلى 5)',
    description: 'تغطي السلايدات من 1 إلى 5: عنوان المادة، أهداف المحاضرة، تعريف علم الاقتصاد، رغبات الإنسان غير المحدودة، ومفهوم الندرة (Scarcity).',
    slides: [
      {
        id: 1,
        slideNumber: 1,
        title: 'Title Slide: The Fundamentals of Economics',
        slideText: 'The Fundamentals of Economics',
        sentenceTranslations: [
          {
            english: 'The Fundamentals of Economics',
            arabic: 'أساسيات علم الاقتصاد',
          },
        ],
        lecturerExplanationEn: 'This is the title slide. It tells you the course starts from the basic ideas of economics before any graphs or equations.',
        lecturerExplanationAr: 'هذا سلايد العنوان؛ يوضح أن المقرر يبدأ من المفاهيم الأساسية لعلم الاقتصاد قبل الدخول في أي رسومات بيانية أو معادلات رياضية.',
        lecturerExplanation: 'This is the title slide. It tells you the course starts from the basic ideas of economics before any graphs or equations.',
        aiExplanation: {
          points: [
            {
              en: '"Fundamentals" is a plural noun meaning the basic principles of a subject. The word "the" points to the specific basics this course will cover.',
              ar: 'كلمة Fundamentals اسم جمع يعبر عن القواعد والمبادئ الجوهرية لأي علم، وأداة التعريف the تحدد الأساسيات الخاصة بهذا المنهج بعينه.',
            },
            {
              en: '"Economics" is the name of the whole subject. In this lecture the doctor builds the base: what economics is, why it exists (scarcity), what resources are, and its two main branches (micro and macro).',
              ar: 'كلمة Economics هي اسم العلم الأكاديمي كاملاً، وفي هذه المحاضرة يبني الدكتور الأساس: ما هو الاقتصاد، سبب وجوده وهو الندرة، ما هي الموارد، والفرعان الرئيسيان الجزئي والكلي.',
            },
            {
              en: 'Think of this lecture as the "map" of the course. Every later topic (demand, supply, GDP, inflation) sits on these basics.',
              ar: 'اعتبر هذه المحاضرة الخريطة التأسيسية للمنهج؛ فكل موضوع قادم كالعرض والطلب والناتج المحلي والتضخم يرتكز مباشرة على هذه الأساسيات.',
            },
          ],
          summary: 'تعد هذه المحاضرة بمثابة الخريطة التأسيسية لكامل المقرر؛ فكل موضوع قادم يرتكز مباشرة على هذه الأساسيات.',
        },
        extraImportantInfo: [
          {
            en: 'The word "economy" comes from the Greek "oikonomia": oikos = house, nomos = management or rule. So it originally meant "household management".',
            ar: 'كلمة Economy مشتقة من الكلمة اليونانية oikonomia: حيث oikos تعني منزلاً، و nomos تعني إدارة أو تدبيراً، فكان معناها الأصلي تدبير شؤون المنزل.',
          },
          {
            en: 'Adam Smith\'s book "The Wealth of Nations" (1776) is considered the start of modern economics.',
            ar: 'كتاب "ثروة الأمم" لآدم سميث عام 1776 يُعتبر البداية الحقيقية لعلم الاقتصاد الحديث.',
          },
          {
            en: 'Alfred Marshall\'s "Principles of Economics" (1890) helped replace the older name "political economy" with "economics" (source: standard economics history texts).',
            ar: 'كتاب "مبادئ الاقتصاد" لألفرد مارشال (1890) ساهم في استبدال الاسم القديم "الاقتصاد السياسي" بكلمة "علم الاقتصاد".',
          },
        ],
        terminology: [
          {
            term: 'Economics',
            arabic: 'الاقتصاد (كعلم ودراسة أكاديمية)',
            phonetic: '/ˌiːkəˈnɒmɪks/',
            pronunciationAr: 'إيكونوميكس',
            note: 'اسم العلم والمجال الدراسي الأكاديمي بالكامل',
            similarMeaningList: [
              { word: 'economy', translationAr: 'النظام الاقتصادي الفعلي لدولة (الإنتاج والوظائف والأسعار)' },
              { word: 'finance', translationAr: 'الإدارة والعلوم المالية والمصرفية' },
              { word: 'political economy', translationAr: 'الاقتصاد السياسي (الاسم التاريخي القديم لعلم الاقتصاد)' },
            ],
            similarFormList: [
              { word: 'economy', translationAr: 'اقتصاد / النظام ككل' },
              { word: 'economic', translationAr: 'اقتصادي (صفة ترتبط باقتصاد الدولة والمال العام)' },
              { word: 'economical', translationAr: 'مُوفّر للفلوس وغير مسرف (مثل سيارة موفرة للوقود)' },
              { word: 'economist', translationAr: 'عالم أو خبير اقتصادي متخصص' },
              { word: 'economize', translationAr: 'يقتصد / يُرشّد الاستهلاك والإنفاق' },
              { word: 'economies', translationAr: 'اقتصادات (جمع اقتصاد)' },
            ],
          },
          {
            term: 'Fundamentals',
            arabic: 'الأساسيات / المبادئ الجوهرية والقواعد الأولى',
            phonetic: '/ˌfʌndəˈmentlz/',
            pronunciationAr: 'فَندَمِنتلز',
            note: 'اسم جمع يعبر عن القواعد والمبادئ التي يُبنى عليها أي علم أو نظام',
            similarMeaningList: [
              { word: 'basics', translationAr: 'الأساسيات الأولية البدائية' },
              { word: 'essentials', translationAr: 'الأمور الضرورية والجوهرية' },
              { word: 'principles', translationAr: 'المبادئ والقواعد الراسخة' },
              { word: 'foundations', translationAr: 'الأسس والأصول المتينة' },
              { word: 'rudiments', translationAr: 'الأوليات والمبادئ الابتدائية' },
            ],
            similarFormList: [
              { word: 'fundamental', translationAr: 'جوهري / أساسي ورئيسي (صفة)' },
              { word: 'fundamentally', translationAr: 'بشكل جوهري / أساساً من حيث المبدأ' },
              { word: 'fundament', translationAr: 'القاعدة والأساس المتين' },
              { word: 'fund', translationAr: 'صندوق مالي أو تمويل نقدي (معنى مالي مختلف تماماً)' },
            ],
          },
        ],
        vocabulary: [
          {
            term: 'the',
            arabic: 'أداة تعريف (الـ)',
            phonetic: '/ðə/',
            pronunciationAr: 'ذَ',
            note: 'أداة التعريف للإشارة لشيء محدد ومقصود',
            similarMeaningList: [
              { word: 'definite article', translationAr: 'أداة التعريف النحوية في اللغة الإنجليزية' },
            ],
            similarFormList: [
              { word: 'this', translationAr: 'هذا (اسم إشارة للقريب)' },
              { word: 'that', translationAr: 'ذلك (اسم إشارة للبعيد)' },
            ],
          },
          {
            term: 'of',
            arabic: 'من / الخاصة بـ (حرف ربط وإضافة)',
            phonetic: '/ɒv/',
            pronunciationAr: 'أوڤ',
            note: 'حرف جر يفيد الملكية أو النسبة والربط بين الكلمات',
            similarMeaningList: [
              { word: 'belonging to', translationAr: 'تابع لـ أو عائد ملكيته إلى' },
              { word: 'relating to', translationAr: 'متعلق بـ أو خاص بـ' },
            ],
            similarFormList: [
              { word: 'off', translationAr: 'بعيداً أو منطفئ (نطق ومعنى مختلف تماماً)' },
            ],
          },
        ],
        comparisons: [
          {
            title: 'Key differences & comparisons: المصطلحات الاقتصادية المتشابهة',
            items: [
              {
                concept: 'Economics',
                description: 'The science / subject (العلم والمجال الدراسي الأكاديمي).',
                example: 'Economics is a social science (علم الاقتصاد علم اجتماعي).',
              },
              {
                concept: 'Economy',
                description: 'The real system of a country: production, jobs, prices (النظام الفعلي لدولة ما وما يشمله من إنتاج ووظائف وأسعار).',
                example: 'The Egyptian economy is growing (الاقتصاد المصري ينمو).',
              },
              {
                concept: 'Economist',
                description: 'The person who studies economics (العالم أو الخبير الاقتصادي المتخصص).',
                example: 'Adam Smith was a famous economist (آدم سميث كان اقتصادياً شهيراً).',
              },
              {
                concept: 'Economic (adj)',
                description: 'Related to the economy (اقتصادي، مرتبط بأمور النظام الاقتصادي والمال العام).',
                example: 'an economic crisis (أزمة اقتصادية في الدولة).',
              },
              {
                concept: 'Economical (adj)',
                description: 'Saving money, not wasteful, cost-effective (موفّر، غير مسرف، قليل التكلفة).',
                example: 'an economical car (سيارة موفرة في استهلاك الوقود).',
              },
            ],
          },
        ],
        faqs: [
          {
            question: 'Is economics the same as business or accounting?',
            questionEn: 'Is economics the same as business or accounting?',
            questionAr: 'هل علم الاقتصاد هو نفسه إدارة الأعمال أو المحاسبة؟',
            answer: 'No. Business is about running a company, accounting records money transactions, whereas economics studies how people and societies make choices under scarcity.',
            answerEn: 'No. Business is about running a company, accounting records money, economics studies how people and societies choose under scarcity.',
            answerAr: 'لا؛ إدارة الأعمال تعنى بإدارة الشركات وتشغيلها، والمحاسبة بتسجيل القيود والدفاتر المالية، أما الاقتصاد فيدرس كيف يختار الأفراد والمجتمعات في ظل ندرة الموارد.',
          },
          {
            question: 'Is economics only about money?',
            questionEn: 'Is economics only about money?',
            questionAr: 'هل الاقتصاد يدور حول الفلوس والنقود فقط؟',
            answer: 'No. It is about choices. Money is just one tool people use to make them.',
            answerEn: 'No. It is about choices. Money is just one tool people use to make them.',
            answerAr: 'كلا، هو علم يدرس "الخيارات والقرارات". والنقود مجرد أداة ووسيلة واحدة يستخدمها الناس لتلك المفاضلات.',
          },
        ],
        mcqs: [],
        additionalDetails: 'This title slide has no definitions to memorize. Its job is to introduce the topic. (هذه الشريحة تمهيدية للعنوان، لا تحتوي على تعريفات معقدة للحفظ، بل تهدف لضبط البوصلة للموضوع).',
      },
      {
        id: 2,
        slideNumber: 2,
        title: 'Slide 2: Lecture objectives',
        slideText: 'Lecture objectives\nAt the end of this topic, students should be able to know:\n• The definition of economics\n• Learn some terms related to economics such as scarcity and resources\n• Different branches of economics',
        sentenceTranslations: [
          {
            english: 'Lecture objectives',
            arabic: 'أهداف المحاضرة',
          },
          {
            english: 'At the end of this topic, students should be able to know:',
            arabic: 'في نهاية هذا الموضوع، ينبغي أن يكون الطلاب قادرين على معرفة:',
          },
          {
            english: 'The definition of economics',
            arabic: 'تعريف علم الاقتصاد',
          },
          {
            english: 'Learn some terms related to economics such as scarcity and resources',
            arabic: 'تعلّم بعض المصطلحات المرتبطة بالاقتصاد مثل الندرة والموارد',
          },
          {
            english: 'Different branches of economics',
            arabic: 'فروع علم الاقتصاد المختلفة',
          },
        ],
        lecturerExplanationEn: 'The doctor tells you what you will be tested on: (1) the definition, (2) the key terms (scarcity, resources), (3) the branches. Treat these three bullets as the exam outline for this lecture.',
        lecturerExplanationAr: 'يوضح الدكتور محاور الامتحان بدقة: أولاً تعريف الاقتصاد، ثانياً المصطلحات المفتاحية مثل الندرة والموارد، وثالثاً الفروع؛ اعتبر هذه النقاط الثلاث هيكل المذاكرة للامتحان.',
        lecturerExplanation: 'The doctor tells you what you will be tested on: (1) the definition, (2) the key terms (scarcity, resources), (3) the branches.',
        aiExplanation: {
          points: [
            {
              en: 'Objective 1: The definition of economics. You must be able to write it in your own words (slide 3).',
              ar: 'الهدف الأول: تعريف علم الاقتصاد، ويجب أن تكون قادراً على صياغته بأسلوبك كما في سلايد 3.',
            },
            {
              en: 'Objective 2: The terms scarcity and resources. These are the core words of the lecture (slides 4 to 9).',
              ar: 'الهدف الثاني: مصطلحا الندرة والموارد، وهما عماد المحاضرة في السلايدات التالية.',
            },
            {
              en: 'Objective 3: The branches, meaning microeconomics and macroeconomics (slides 11 and 12).',
              ar: 'الهدف الثالث: فروع الاقتصاد الجزئي والكلي.',
            },
            {
              en: 'Grammar note: "should be able to know" is a little unusual in English. The natural form is "should know" or "should be able to explain". The meaning is the same.',
              ar: 'ملاحظة لغوية: التعبير الطبيعي هو should know أو should be able to explain، والمعنى متطابق.',
            },
          ],
          summary: 'تتطابق الأهداف الثلاثة مع تسلسل السلايدات: الهدف الأول في سلايد 3، والهدف الثاني في سلايدات 4 إلى 10، والهدف الثالث في سلايدات 11 و12.',
        },
        extraImportantInfo: [
          {
            en: 'Learning objectives are usually written with verbs from Bloom\'s taxonomy (remember, understand, apply, analyze). "Know" is the lowest level (remember), so expect questions asking for definitions and lists.',
            ar: 'أهداف التعلم تصاغ عادة وفق تصنيف بلوم؛ وكلمة Know تشير لمستوى التذكر المباشر، لذا توقع أسئلة في التعريفات والقوائم المباشرة.',
          },
          {
            en: 'The objectives map to the lecture: Objective 1 = slide 3, Objective 2 = slides 4 to 10, Objective 3 = slides 11 to 12.',
            ar: 'تتطابق الأهداف الثلاثة مع تسلسل السلايدات: الهدف الأول في سلايد 3، والهدف الثاني في سلايدات 4 إلى 10، والهدف الثالث في سلايدات 11 و12.',
          },
        ],
        terminology: [
          {
            term: 'Scarcity',
            arabic: 'الندرة (المشكلة الاقتصادية المركزية)',
            phonetic: '/ˈskeəsəti/ (UK), /ˈskersəti/ (US)',
            pronunciationAr: 'سكيرسيتي',
            note: 'المشكلة الاقتصادية المركزية: عدم كفاية الموارد المتاحة لتلبية رغبات المجتمع',
            similarMeaningList: [
              { word: 'shortage', translationAr: 'عجز أو نقص مؤقت في كمية سلعة معروضة بالسوق' },
              { word: 'lack', translationAr: 'انعدام أو قلة الشيء وغيابه' },
              { word: 'insufficiency', translationAr: 'عدم كفاية الشيء وعدم تلبيته للطلب' },
              { word: 'rarity', translationAr: 'ندرة عينية (قلة عدد القطع فيزيائياً كالتحف)' },
              { word: 'limitedness', translationAr: 'محدودية ووجود حدود كمية ثابتة' },
            ],
            similarFormList: [
              { word: 'scarce', translationAr: 'نادر ومحدود (صفة)' },
              { word: 'scarcely', translationAr: 'بالكاد أو بصعوبة بالغة (ظرف)' },
              { word: 'scare', translationAr: 'يخيف أو يرعب (فعل مختلف المعنى تماماً)' },
            ],
          },
          {
            term: 'Resources',
            arabic: 'الموارد (مدخلات وعناصر الإنتاج)',
            phonetic: '/rɪˈzɔːsɪz/ or /ˈriːsɔːsɪz/',
            pronunciationAr: 'ريسورسِز',
            note: 'المدخلات وعوامل الإنتاج المتاحة لإنتاج السلع والخدمات',
            similarMeaningList: [
              { word: 'assets', translationAr: 'أصول وممتلكات وموجودات ذات قيمة' },
              { word: 'means', translationAr: 'وسائل وإمكانيات مادية متاحة' },
              { word: 'supplies', translationAr: 'إمدادات ومخزونات ومستلزمات' },
              { word: 'inputs', translationAr: 'مدخلات العملية الإنتاجية' },
              { word: 'factors of production', translationAr: 'عناصر الإنتاج الأربعة: الأرض، العمل، رأس المال، والتنظيم' },
            ],
            similarFormList: [
              { word: 'resource', translationAr: 'مورد واحد (مفرد)' },
              { word: 'resourceful', translationAr: 'شخص واسع الحيلة وذكي ومبتكر للحلول' },
              { word: 'source', translationAr: 'مصدر أو منبع الشيء' },
              { word: 'resort', translationAr: 'منتجع ترفيهي / أو يلجأ إلى (كفعل)' },
            ],
          },
          {
            term: 'Branches',
            arabic: 'الفروع / الأقسام التخصصية',
            phonetic: '/ˈbrɑːntʃɪz/ (UK), /ˈbræntʃɪz/ (US)',
            pronunciationAr: 'برانشِز',
            note: 'المقصود هنا فرعا علم الاقتصاد: الجزئي (Microeconomics) والكلي (Macroeconomics)',
            similarMeaningList: [
              { word: 'divisions', translationAr: 'أقسام وتفريعات تنظيمية' },
              { word: 'fields', translationAr: 'مجالات وحقول علمية تخصصية' },
              { word: 'subfields', translationAr: 'حقول وميادين تخصصية فرعية' },
              { word: 'sections', translationAr: 'أقسام وأجزاء محددة' },
              { word: 'categories', translationAr: 'تصنيفات وفئات موضوعية' },
            ],
            similarFormList: [
              { word: 'branch', translationAr: 'فرع شجرة أو فرع علمي (مفرد)' },
              { word: 'branching', translationAr: 'تفرع وتشعب' },
              { word: 'branch out', translationAr: 'يتفرع ويتوسع في مجالات وأنشطة جديدة' },
            ],
          },
        ],
        vocabulary: [
          {
            term: 'Objectives',
            arabic: 'الأهداف / الغايات المنشودة',
            phonetic: '/əbˈdʒektɪvz/',
            pronunciationAr: 'أوبجكتيفز',
            note: 'الغايات المحددة المراد الوصول إليها بنهاية المحاضرة',
            similarMeaningList: [
              { word: 'aims', translationAr: 'غايات ومقاصد' },
              { word: 'goals', translationAr: 'أهداف عامة' },
              { word: 'targets', translationAr: 'مستهدفات دقيقة ومحددة بالأرقام' },
              { word: 'purposes', translationAr: 'أغراض ومقاصد' },
            ],
            similarFormList: [
              { word: 'objective', translationAr: 'موضوعي ومحايد غير منحاز (صفة)' },
              { word: 'object', translationAr: 'مفعول به / شيء (اسم) أو يعترض (فعل)' },
              { word: 'objection', translationAr: 'اعتراض رسمي' },
              { word: 'objectivity', translationAr: 'الموضوعية والنزاهة والحياد' },
            ],
          },
          {
            term: 'Definition',
            arabic: 'التعريف اللفظي للمصطلح',
            phonetic: '/ˌdefɪˈnɪʃn/',
            pronunciationAr: 'ديفينِشن',
            note: 'شرح وتحديد المعنى الدقيق للكلمة أو المفهوم',
            similarMeaningList: [
              { word: 'meaning', translationAr: 'المعنى الدلالي' },
              { word: 'explanation', translationAr: 'الشرح والتفسير والإيضاح' },
              { word: 'description', translationAr: 'الوصف والتبيان' },
            ],
            similarFormList: [
              { word: 'define', translationAr: 'يُعرّف أو يحدد بدقة (فعل)' },
              { word: 'definite', translationAr: 'محدد وواضح وقطعي' },
              { word: 'definitive', translationAr: 'نهائي وحاسم وفاصل' },
              { word: 'indefinite', translationAr: 'غير محدد أو نكرة في القواعد' },
            ],
          },
          {
            term: 'Related to',
            arabic: 'مرتبط بـ / متصل بـ',
            phonetic: '/rɪˈleɪtɪd tuː/',
            pronunciationAr: 'ريليتد تو',
            note: 'تعبير يدل على الصلة والاقتران بين المفاهيم',
            similarMeaningList: [
              { word: 'connected with', translationAr: 'متصل بـ ومرتبط معه' },
              { word: 'linked to', translationAr: 'مربوط به بشبكة علاقات' },
              { word: 'associated with', translationAr: 'مقترن به ومصاحب له' },
            ],
            similarFormList: [
              { word: 'relate', translationAr: 'يربط أو يسرد حكاية (فعل)' },
              { word: 'relation', translationAr: 'علاقة أو صلة' },
              { word: 'relative', translationAr: 'نسبي (صفة) أو قريب عائلي (اسم)' },
              { word: 'relationship', translationAr: 'علاقة شخصية أو عملية متبادلة' },
            ],
          },
        ],
        comparisons: [
          {
            title: 'Key differences: معاني ومستويات المصطلحات',
            items: [
              {
                concept: 'Objective (اسم / Noun)',
                description: 'Goal, aim, target (الهدف أو الغاية المراد الوصول إليها).',
                example: 'Our main objective is passing the exam (هدفنا الأساسي هو اجتياز الامتحان).',
              },
              {
                concept: 'Objective (صفة / Adjective)',
                description: 'Fair, neutral, not biased (موضوعي، محايد، لا يتأثر بالعواطف أو التحيز الشخصي).',
                example: 'An objective evaluation (تقييم موضوعي ونزيه).',
              },
              {
                concept: 'Definition vs Concept vs Term',
                description: 'Term = the word itself (المصطلح لفظاً). Definition = what the word means (شرح معناه الدقيق). Concept = the big idea behind it (المفهوم والفكرة العامة المجردة).',
              },
            ],
          },
        ],
        faqs: [
          {
            question: 'Do I need to memorize the definition word for word?',
            questionEn: 'Do I need to memorize the definition word for word?',
            questionAr: 'هل أحتاج لحفظ التعريف حرفياً؟',
            answer: 'Better to know the key words: social science, scarce (limited) resources, unlimited human needs. Then write it in your own words.',
            answerEn: 'Better to know the key words: social science, scarce (limited) resources, unlimited human needs. Then write it in your own words.',
            answerAr: 'الأفضل فهم وحفظ الكلمات المفتاحية الأربع ثم صياغة التعريف بأسلوبك الصحيح.',
          },
          {
            question: 'How many branches of economics are in this lecture?',
            questionEn: 'How many branches of economics are in this lecture?',
            questionAr: 'كم عدد فروع الاقتصاد في هذه المحاضرة؟',
            answer: 'Two main branches: Microeconomics and Macroeconomics.',
            answerEn: 'Two: microeconomics and macroeconomics.',
            answerAr: 'فرعان رئيسيان: الاقتصاد الجزئي والاقتصاد الكلي.',
          },
        ],
        mcqs: [],
        additionalDetails: 'Use this slide as a checklist when you revise. If you can explain all three bullets, you have covered the lecture. (استخدم هذه الشريحة كقائمة مراجعة؛ إذا استطعت شرح النقاط الثلاث تكون أتممت المحاضرة بنجاح).',
      },
      {
        id: 3,
        slideNumber: 3,
        title: 'Slide 3: Definition of Economics',
        slideText: '• It is the social science that studies how to use scarce (limited) resources to satisfy the unlimited human needs.\n• Economics examines how Individuals, institutions, and society make choices under conditions of scarcity.\nWhy social science? (because it is related to our social life and tries to Study and explain the human behavior)',
        sentenceTranslations: [
          {
            english: 'It is the social science that studies how to use scarce (limited) resources to satisfy the unlimited human needs.',
            arabic: 'هو العلم الاجتماعي الذي يدرس كيفية استخدام الموارد النادرة (المحدودة) لإشباع الحاجات الإنسانية غير المحدودة.',
          },
          {
            english: 'Economics examines how Individuals, institutions, and society make choices under conditions of scarcity.',
            arabic: 'يدرس علم الاقتصاد كيف يتخذ الأفراد والمؤسسات والمجتمع قراراتهم (اختياراتهم) في ظل ظروف الندرة.',
          },
          {
            english: 'Why social science?',
            arabic: 'لماذا علم اجتماعي؟',
          },
          {
            english: '(because it is related to our social life and tries to Study and explain the human behavior)',
            arabic: '(لأنه مرتبط بحياتنا الاجتماعية ويحاول دراسة وتفسير السلوك الإنساني)',
          },
        ],
        lecturerExplanationEn: 'The doctor gives the official definition and then adds his own note answering "Why social science?". That note is a typical exam question, so memorize it: economics is a social science because it deals with our social life and studies and explains human behavior.',
        lecturerExplanationAr: 'يعطي الدكتور التعريف الرسمي ويضيف ملاحظته الجوهرية الخاصة بالسؤال المفضل في الامتحانات: لماذا يعتبر علماً اجتماعياً؟ لأنه يتصل بحياتنا الاجتماعية ويدرس ويفسر السلوك البشري.',
        lecturerExplanation: 'The doctor gives the official definition and then adds his own note answering "Why social science?".',
        aiExplanation: {
          points: [
            {
              en: 'Keyword 1: "Social science": a science about people and society, not about matter or nature.',
              ar: 'الركيزة الأولى: "Social science": علم إنساني مجتمعي يدرس تصرفات البشر والمجتمع وليس المادة والجماد.',
            },
            {
              en: 'Keyword 2: "Scarce (limited) resources": what we have is not enough for everything we want.',
              ar: 'الركيزة الثانية: "Scarce (limited) resources": موارد نادرة ومحدودة لا تكفي لكل ما نرغب فيه من سلع وخدمات.',
            },
            {
              en: 'Keyword 3: "Unlimited human needs": what we want has no end.',
              ar: 'الركيزة الثالثة: "Unlimited human needs": حاجات ورغبات إنسانية لا نهائية متجددة باستمرار لا تقف عند حد.',
            },
            {
              en: 'Keyword 4: "Use ... to satisfy": economics studies how to use the first to satisfy the second.',
              ar: 'الركيزة الرابعة: "Use ... to satisfy": كيفية استخدام وتوزيع الموارد لإشباع أكبر قدر من تلك الرغبات اللانهائية.',
            },
            {
              en: 'Economics studies choices made at three levels: Individuals (e.g. student pocket money), Institutions (e.g. firm investment), and Society (e.g. healthcare vs defense budget).',
              ar: 'المستويات الثلاثة لاتخاذ القرار: الأفراد (مثل طالب يقرر توزيع مصروفه)، المؤسسات (شركة أو بنك يقرر استثماراته)، والمجتمع (المجتمع والدولة ككل وتقسيم الموازنة بين الصحة والتعليم والدفاع).',
            },
            {
              en: 'Why "choices"? Because resources are limited, choosing one thing means giving up another. That trade-off is the very heart of economics.',
              ar: 'لماذا ركز على "الاختيار"؟ لأن الموارد المحدودة تجبرك على التضحية ببديل، وتلك المفاضلة هي جوهر علم الاقتصاد.',
            },
          ],
          summary: 'الندرة تجبر الجميع على الاختيار؛ والاختيار يعني التضحية ببديل، وهذا هو جوهر علم الاقتصاد.',
        },
        extraImportantInfo: [
          {
            en: 'Lionel Robbins (1932) gave the classic definition: economics is the science that studies human behavior as a relationship between ends (wants) and scarce means that have alternative uses (source: "An Essay on the Nature and Significance of Economic Science").',
            ar: 'تعريف ليونيل روبنز (Lionel Robbins 1932): الاقتصاد هو العلم الذي يدرس السلوك البشري كعلاقة بين الغايات والوسائل النادرة ذات الاستخدامات البديلة.',
          },
          {
            en: 'Economics is a social science, not a natural science: it can rarely run laboratory experiments, so it uses models and assumptions such as "ceteris paribus" (all other things equal) and rational behavior.',
            ar: 'الاقتصاد علم اجتماعي وليس طبيعياً: يصعب إجراء تجارب معملية مغلقة عليه، لذلك يعتمد على نماذج وافتراضات مثل فرضية "ثبات العوامل الأخرى" (Ceteris paribus) وافتراض عقلانية المستهلك.',
          },
          {
            en: 'Other social sciences: sociology, psychology, political science, anthropology.',
            ar: 'العلوم الاجتماعية الأخرى الشقيقة: علم الاجتماع (Sociology)، علم النفس (Psychology)، العلوم السياسية (Political Science)، علم الإنسان (Anthropology).',
          },
          {
            en: 'The slide uses "needs" and "wants" as if they are the same. Strictly: needs are essentials (food, water), wants are desires (a new phone). Wants are the truly unlimited part.',
            ar: 'الفرق الدقيق: الحاجات هي الضروريات للبقاء كالأكل والماء وهي محدودة، أما الرغبات فهي كماليات وتطلعات غير محدودة تتجدد باستمرار.',
          },
        ],
        terminology: [
          {
            term: 'Social science',
            arabic: 'علم اجتماعي (يدرس المجتمع والسلوك البشري)',
            phonetic: '/ˈsəʊʃl ˈsaɪəns/',
            pronunciationAr: 'سوشيال ساينس',
            note: 'يدرس الإنسان وسلوكه والمجتمع، بعكس العلوم الطبيعية كالفيزياء والكيمياء',
            similarMeaningList: [
              { word: 'behavioral science', translationAr: 'علوم سلوكية تدرس أنماط التصرف' },
              { word: 'humanities', translationAr: 'العلوم الإنسانية والآداب' },
            ],
            similarFormList: [
              { word: 'social', translationAr: 'اجتماعي (صفة)' },
              { word: 'society', translationAr: 'المجتمع ككل' },
              { word: 'sociology', translationAr: 'علم الاجتماع الأكاديمي' },
              { word: 'socialize', translationAr: 'يخالط الناس ويندمج اجتماعياً' },
              { word: 'associate', translationAr: 'يقترن بـ أو شريك عمل' },
            ],
          },
          {
            term: 'Scarce / limited',
            arabic: 'نادر / محدود الكمية',
            phonetic: '/skeəs/, /ˈlɪmɪtɪd/',
            pronunciationAr: 'سكيرس / ليميتيد',
            note: 'صفة للموارد التي لا تكفي لإشباع كل رغبات الإنسان في وقت معين',
            similarMeaningList: [
              { word: 'rare', translationAr: 'نادر الوجود والظهور' },
              { word: 'insufficient', translationAr: 'غير كافٍ لتلبية الحاجة' },
              { word: 'restricted', translationAr: 'مقيد ومشروط بضوابط' },
              { word: 'finite', translationAr: 'محدود وله نهاية واضحة' },
              { word: 'short', translationAr: 'قاصر وقليل الكمية' },
            ],
            similarFormList: [
              { word: 'scarcity', translationAr: 'الندرة (اسم)' },
              { word: 'limit', translationAr: 'حد أقصى (اسم) أو يحد (فعل)' },
              { word: 'limitless', translationAr: 'بلا حدود / لا نهائي' },
              { word: 'limitation', translationAr: 'قيد أو قصور أو تحديد' },
            ],
          },
          {
            term: 'Choices',
            arabic: 'اختيارات / قرارات المفاضلة بين البدائل',
            phonetic: '/ˈtʃɔɪsɪz/',
            pronunciationAr: 'تشويسِز',
            note: 'القرارات المتخذة للمفاضلة بين البدائل في ظل محدودية الإمكانيات',
            similarMeaningList: [
              { word: 'options', translationAr: 'خيارات متاحة ومطروحة' },
              { word: 'alternatives', translationAr: 'بدائل يمكن الاختيار بينها' },
              { word: 'decisions', translationAr: 'قرارات مصيرية أو تشغيلية' },
              { word: 'selections', translationAr: 'انتقاءات واختيارات محددة' },
            ],
            similarFormList: [
              { word: 'choice', translationAr: 'اختيار واحد (مفرد)' },
              { word: 'choose', translationAr: 'يختار (فعل مضارع)' },
              { word: 'chose', translationAr: 'اختار (ماضي)' },
              { word: 'chosen', translationAr: 'مُختار (تصريف ثالث)' },
              { word: 'choosy', translationAr: 'شخص صعب الإرضاء ودقيق جداً في انتقاءاته' },
            ],
          },
          {
            term: 'Institutions',
            arabic: 'مؤسسات / هيئات ومنظمات',
            phonetic: '/ˌɪnstɪˈtjuːʃnz/',
            pronunciationAr: 'إنستتيوشنز',
            note: 'تشمل الشركات، المصانع، البنوك، والمؤسسات الحكومية والخاصة',
            similarMeaningList: [
              { word: 'organizations', translationAr: 'منظمات وهيئات ذات هيكل' },
              { word: 'establishments', translationAr: 'منشآت ومؤسسات قائمة' },
              { word: 'bodies', translationAr: 'هيئات ومجالس رسمية' },
              { word: 'agencies', translationAr: 'وكالات وأجهزة حكومية وتنفيذية' },
            ],
            similarFormList: [
              { word: 'institution', translationAr: 'مؤسسة واحدة (مفرد)' },
              { word: 'institute', translationAr: 'معهد تعليمي أو يؤسس كفعل' },
              { word: 'institutional', translationAr: 'مؤسسي ونظامي (صفة)' },
              { word: 'institutionalize', translationAr: 'يحوله إلى عمل مؤسسي مستقر' },
            ],
          },
          {
            term: 'Behavior',
            arabic: 'السلوك والتصرف الإنساني',
            phonetic: '/bɪˈheɪvjə/ (UK: behaviour)',
            pronunciationAr: 'بيهيڤيور',
            note: 'طريقة تصرف الإنسان وقراراته عند مواجهة ندرة الموارد',
            similarMeaningList: [
              { word: 'conduct', translationAr: 'مسلك وسيرة وتصرف' },
              { word: 'actions', translationAr: 'أفعال وتصرفات واقعية' },
              { word: 'manner', translationAr: 'أسلوب وطريقة تصرف' },
            ],
            similarFormList: [
              { word: 'behave', translationAr: 'يتصرف أو يسلك سلوكاً منضبطاً' },
              { word: 'behavioral', translationAr: 'سلوكي (صفة)' },
              { word: 'misbehave', translationAr: 'يسيء التصرف ويخالف' },
            ],
          },
        ],
        vocabulary: [
          {
            term: 'Satisfy',
            arabic: 'يُشبع / يُلبّي الحاجة',
            phonetic: '/ˈsætɪsfaɪ/',
            pronunciationAr: 'ساتِسفاي',
            similarMeaningList: [
              { word: 'fulfill', translationAr: 'يحقق ويُنجز الالتزام' },
              { word: 'meet', translationAr: 'يلبي احتياجاً مطلوباً' },
              { word: 'gratify', translationAr: 'يرضي رغبة نفسية' },
              { word: 'content', translationAr: 'يقنع ويسعد بما لديه' },
            ],
            similarFormList: [
              { word: 'satisfaction', translationAr: 'إشباع ورضا' },
              { word: 'satisfactory', translationAr: 'مُرضٍ ومقبول' },
              { word: 'satisfied', translationAr: 'شخص راضٍ أو شبعان' },
              { word: 'dissatisfy', translationAr: 'يُسخط أو يفشل في الإشباع' },
            ],
          },
          {
            term: 'Examines',
            arabic: 'يدرس / يفحص ويحلل',
            phonetic: '/ɪɡˈzæmɪnz/',
            pronunciationAr: 'إغزامِنز',
            similarMeaningList: [
              { word: 'studies', translationAr: 'يدرس بعناية وتأمل' },
              { word: 'investigates', translationAr: 'يحقق في الأمر ويبحث أسبابه' },
              { word: 'analyzes', translationAr: 'يحلل علمياً ويربط الأسباب بالنتائج' },
              { word: 'inspects', translationAr: 'يعاين ويتفقد بدقة' },
            ],
            similarFormList: [
              { word: 'examine', translationAr: 'يفحص ويدقق (فعل)' },
              { word: 'examination / exam', translationAr: 'امتحان أو فحص دقيق' },
              { word: 'examiner', translationAr: 'الممتحِن أو الفاحص' },
              { word: 'examinee', translationAr: 'الممتحَن أو الخاضع للاختبار' },
            ],
          },
          {
            term: 'Individuals',
            arabic: 'الأفراد (جمع فرد)',
            phonetic: '/ˌɪndɪˈvɪdʒuəlz/',
            pronunciationAr: 'إنديڤيجوالز',
            similarMeaningList: [
              { word: 'persons', translationAr: 'أشخاص' },
              { word: 'people', translationAr: 'أناس وبشر' },
              { word: 'citizens', translationAr: 'مواطنون داخل الدولة' },
            ],
            similarFormList: [
              { word: 'individual', translationAr: 'فرد (اسم) / أو فردي (صفة)' },
              { word: 'individually', translationAr: 'بشكل منفرد ومستقل' },
              { word: 'individuality', translationAr: 'الخصوصية والهوية الفردية' },
              { word: 'indivisible', translationAr: 'غير قابل للتجزئة أو الانقسام' },
            ],
          },
          {
            term: 'Society',
            arabic: 'المجتمع ككل',
            phonetic: '/səˈsaɪəti/',
            pronunciationAr: 'سوسايتي',
            similarMeaningList: [
              { word: 'community', translationAr: 'مجتمع محلي أو فئة مترابطة' },
              { word: 'population', translationAr: 'سكان الدولة كإحصاء' },
              { word: 'people', translationAr: 'الشعب ككتلة واحدة' },
            ],
            similarFormList: [
              { word: 'social', translationAr: 'اجتماعي (صفة)' },
              { word: 'sociable', translationAr: 'شخص ودود ومحب للاختلاط بالناس' },
              { word: 'association', translationAr: 'جمعية أو رابطة أهلية' },
              { word: 'sociology', translationAr: 'علم الاجتماع' },
            ],
          },
          {
            term: 'Conditions',
            arabic: 'ظروف / أوضاع / ملابسات',
            phonetic: '/kənˈdɪʃnz/',
            pronunciationAr: 'كونديشنز',
            similarMeaningList: [
              { word: 'circumstances', translationAr: 'ظروف وملابسات محيطة' },
              { word: 'situation', translationAr: 'موقف أو وضع قائم' },
              { word: 'state', translationAr: 'حالة الشيء الراهنة' },
            ],
            similarFormList: [
              { word: 'condition', translationAr: 'شرط أو حالة (مفرد)' },
              { word: 'conditional', translationAr: 'مشروط بظرف أو قيد' },
            ],
          },
        ],
        comparisons: [
          {
            title: 'Social Science vs Natural Science (العلوم الاجتماعية مقابل العلوم الطبيعية)',
            items: [
              {
                concept: 'موضوع الدراسة (Subject of Study)',
                description: 'العلوم الاجتماعية: الإنسان والمجتمع والسلوك البشري وعلاقات التبادل. العلوم الطبيعية: المادة والطبيعة والقوانين الفيزيائية والكيميائية.',
              },
              {
                concept: 'أمثلة أكاديمية (Examples)',
                description: 'الاجتماعية: الاقتصاد، العلوم السياسية، الاجتماع، القانون. الطبيعية: الفيزياء، الكيمياء، الأحياء، الفلك.',
              },
              {
                concept: 'التجارب المعملية (Experiments)',
                description: 'الاجتماعية: صعبة جداً؛ لا يمكن حبس المجتمع في معمل، لذا نستخدم النماذج وافتراض ثبات العوامل (Ceteris paribus). الطبيعية: تجارب معملية منضبطة في بيئة معزولة.',
              },
              {
                concept: 'طبيعة النتائج والقوانين (Laws)',
                description: 'الاجتماعية: ميول ونزعات سلوكية احتمالية قابلة للتغير. الطبيعية: قوانين دقيقة وحتمية وثابتة كالجاذبية.',
              },
            ],
          },
          {
            title: 'Needs vs Wants (الحاجات مقابل الرغبات)',
            items: [
              {
                concept: 'Needs (الحاجات الأساسية)',
                description: 'الضروريات اللازمة للبقاء على قيد الحياة، ومحدودة بطبيعتها (الطعام، الماء النقي، المأوى البسيط، الدواء).',
              },
              {
                concept: 'Wants (الرغبات والكماليات)',
                description: 'التطلعات والكماليات التي تفوق البقاء الأساسي، وهي غير محدودة وتتجدد دائماً (سيارة فارهة، هاتف أحدث موديل، رحلات سياحية).',
              },
            ],
          },
          {
            title: 'Decision Levels: المستويات الثلاثة لاتخاذ القرار',
            items: [
              {
                concept: 'Individuals (الأفراد)',
                description: 'شخص واحد أو أسرة تقرر كيفية توزيع الدخل والمصروف وساعات اليوم المحدودة.',
              },
              {
                concept: 'Institutions (المؤسسات)',
                description: 'الشركات والبنوك والمصانع التي تقرر حجم الإنتاج والتوظيف والاستثمار.',
              },
              {
                concept: 'Society (المجتمع والدولة)',
                description: 'الدولة والمجتمع ككل لتحديد الموازنة العامة والإجابة على (ماذا ننتج؟ كيف ننتج؟ ولمن ننتج؟).',
              },
            ],
          },
        ],
        faqs: [
          {
            question: 'Why is economics a social science and not a natural science?',
            questionEn: 'Why is economics a social science and not a natural science?',
            questionAr: 'لماذا علم الاقتصاد علم اجتماعي وليس علماً طبيعياً؟',
            answer: 'Because it is related to our social life and tries to study and explain human behavior.',
            answerEn: 'Because it is related to our social life and tries to study and explain human behavior.',
            answerAr: 'لأنه مرتبط بحياتنا الاجتماعية ويحاول دراسة وتفسير السلوك الإنساني (إجابة الدكتور المباشرة في السلايد).',
          },
          {
            question: 'Does economics only study money?',
            questionEn: 'Does economics only study money?',
            questionAr: 'هل يدرس الاقتصاد النقود والمال فقط؟',
            answer: 'No. It studies choices about any scarce resource: time, energy, land, minerals, or human attention.',
            answerEn: 'No. It studies choices about any scarce resource: time, energy, land, minerals, or human attention.',
            answerAr: 'كلا؛ بل يدرس القرارات والاختيارات حول أي مورد نادر كالمال، الوقت، الأراضي، المجهود، والمواد الخام.',
          },
          {
            question: 'What is the minimum I should write in an exam for the definition?',
            questionEn: 'What is the minimum I should write in an exam for the definition?',
            questionAr: 'ما هو الحد الأدنى للتعريف الذي يجب كتابته في الامتحان؟',
            answer: '"Economics is the social science that studies how to use scarce resources to satisfy unlimited human needs."',
            answerEn: '"Economics is the social science that studies how to use scarce resources to satisfy unlimited human needs."',
            answerAr: '"هو العلم الاجتماعي الذي يدرس كيفية استخدام الموارد النادرة لإشباع الحاجات الإنسانية غير المحدودة."',
          },
        ],
        mcqs: [],
        additionalDetails: 'This is the most important slide of the lecture. The definition, the three decision makers, and the "Why social science?" note are all guaranteed exam material. (هذه أهم شريحة في المحاضرة؛ التعريف، ومستويات القرار الثلاثة، وإجابة لماذا هو علم اجتماعي تتكرر دائماً في الامتحانات).',
      },
      {
        id: 4,
        slideNumber: 4,
        title: 'Slide 4: Unlimited Wants (Visual Image Slide)',
        slideText: '• "Unlimited Wants"\n• "People never get enough. We always want or need more."\n• "Scarcity"\n• "DESIRE"\n• "The basic economic problem we all face is scarcity."\n• "We have unlimited wants"\n• "Resources to satisfy these wants are limited"',
        figureExplanation: 'TOP: a dark blue banner "Unlimited Wants", and under it a yellow band "People never get enough. We always want or need more."\nMIDDLE: a smiley face on the left daydreaming under a palm tree on a tropical island, the big red word "Scarcity" in the center, and a black label "DESIRE" at the right.\nThen the sentence "The basic economic problem we all face is scarcity."\nBOTTOM: an old-style balance scale:\n   LEFT pan: red box = "We have unlimited wants"\n   RIGHT pan: blue box = "Resources to satisfy these wants are limited"\n   The wants side looks heavier, so the scale is not balanced.\n   Bottom left: a drooling smiley (craving). Bottom right: a cartoon man pulling out empty pockets (no money).\nHow to read it: wants (red, heavy) are much more than resources (blue, light). The gap between them is called SCARCITY.',
        sentenceTranslations: [
          {
            english: 'Unlimited Wants',
            arabic: 'رغبات غير محدودة',
          },
          {
            english: 'People never get enough.',
            arabic: 'الناس لا يشبعون أبدًا.',
          },
          {
            english: 'We always want or need more.',
            arabic: 'نحن دائمًا نريد أو نحتاج إلى المزيد.',
          },
          {
            english: 'Scarcity',
            arabic: 'الندرة',
          },
          {
            english: 'DESIRE',
            arabic: 'الرغبة',
          },
          {
            english: 'The basic economic problem we all face is scarcity.',
            arabic: 'المشكلة الاقتصادية الأساسية التي نواجهها جميعًا هي الندرة.',
          },
          {
            english: 'We have unlimited wants',
            arabic: 'لدينا رغبات غير محدودة',
          },
          {
            english: 'Resources to satisfy these wants are limited',
            arabic: 'الموارد اللازمة لإشباع هذه الرغبات محدودة',
          },
        ],
        lecturerExplanationEn: 'The doctor uses a picture to make one idea memorable: our desires never end, but what we have is limited. This mismatch is the economic problem. Remember the balance scale: wants are heavier.',
        lecturerExplanationAr: 'يستخدم الدكتور الرسمة لتثبيت فكرة راسخة: رغباتنا لا تنتهي بينما ما نملكه محدود؛ وهذا الخلل في الميزان هو جوهر المشكلة الاقتصادية، وتذكر دائماً أن كفة الرغبات أثقل من كفة الموارد.',
        lecturerExplanation: 'The doctor uses a picture to make one idea memorable: our desires never end, but what we have is limited.',
        aiExplanation: {
          points: [
            {
              en: 'Human desire is "insatiable": when one want is satisfied, a new one appears (e.g. buying a phone, then wanting the newer version, then accessories, then travel).',
              ar: 'الرغبات البشرية غير قابلة للإشباع النهائي (Insatiable)؛ فكلما حقق الإنسان رغبة ظهرت رغبات جديدة كشراء هاتف ثم الأحدث منه ثم الكماليات والسفر.',
            },
            {
              en: 'The cartoon man with empty pockets shows the other side: money and resources are limited.',
              ar: 'رجل الكارتون ذو الجيوب الفارغة يجسد الواقع المادي الملموس: الدخل والمال والموارد محدودة في أي فترة زمنية.',
            },
            {
              en: 'The two daydreaming and drooling smileys show the feeling of wanting something you cannot fully have.',
              ar: 'الوجوه التعبيرية (السارحة والمشتهية) ترمز لدافع الاشتهاء النفسي الذي يغذي الرغبات المستمرة.',
            },
            {
              en: 'The equation of the slide: unlimited wants + limited resources = scarcity = we must choose.',
              ar: 'معادلة السلايد الذهبية: رغبات غير محدودة + موارد محدودة = ندرة = حتمية الاختيار والمفاضلة.',
            },
            {
              en: 'Notice the order of ideas: Wants → Resources → Scarcity → Choices. This is the logic of the whole lecture.',
              ar: 'التسلسل المنطقي لمحاور المحاضرة: الرغبات ➔ الموارد ➔ الندرة ➔ اتخاذ القرار.',
            },
          ],
          summary: 'المعادلة الأساسية: رغبات غير محدودة + موارد محدودة = ندرة = ضرورة الاختيار.',
        },
        extraImportantInfo: [
          {
            en: 'Economists call this behavioral assumption "non-satiation" (more is always preferred to less in consumer theory).',
            ar: 'افتراض "عدم التشبع" (Non-satiation) في نظرية المستهلك: المستهلك يفضل دائماً المزيد على الأقل من السلع والخدمات.',
          },
          {
            en: 'Maslow\'s hierarchy of needs (1943) explains why wants keep growing: once basic physiological needs are met, humans strive for safety, social belonging, esteem, and self-actualization.',
            ar: 'هرم ماسلو للحاجات (1943): بمجرد إشباع الحاجات الفسيولوجية الأساسية، يتدرج الإنسان في طلب الأمان، ثم الانتماء الاجتماعي، ثم التقدير، ثم تحقيق الذات.',
          },
          {
            en: 'Wants can be shaped by advertising, culture and friends, which is why they are unlimited.',
            ar: 'تتضخم الرغبات وتتغذى بالإعلانات، الثقافة، التكنولوجيا، وضغط الأقران والبيئة المحيطة.',
          },
        ],
        terminology: [
          {
            term: 'Wants',
            arabic: 'الرغبات والكماليات',
            phonetic: '/wɒnts/',
            pronunciationAr: 'وُنتس',
            note: 'التطلعات والكماليات التي يرغب فيها الإنسان بلا نهاية تفوق حاجات البقاء الأساسية',
            similarMeaningList: [
              { word: 'desires', translationAr: 'رغبات وشهوات ملحة' },
              { word: 'wishes', translationAr: 'أمنيات وتطلعات مستقبلية' },
              { word: 'demands', translationAr: 'مطالب واحتياجات معلنة' },
              { word: 'cravings', translationAr: 'شهوات واشتهاء قوي متجدد' },
            ],
            similarFormList: [
              { word: 'want', translationAr: 'يريد أو يرغب (فعل مضارع)' },
              { word: 'wanting', translationAr: 'ناقص أو محتاج لشيء (صفة)' },
            ],
          },
          {
            term: 'Desire',
            arabic: 'الرغبة / الشهوة النفسية لاقتناء الشيء',
            phonetic: '/dɪˈzaɪə/',
            pronunciationAr: 'ديزايَر',
            note: 'المحرك النفسي الداخلي لتوليد وتوسيع الرغبات الإنسانية',
            similarMeaningList: [
              { word: 'wish', translationAr: 'أمنية طيبة' },
              { word: 'craving', translationAr: 'توق شديد واشتهاء' },
              { word: 'longing', translationAr: 'شوق وحنين لشيء' },
              { word: 'urge', translationAr: 'دافع نفسي ورغبة ملحة' },
            ],
            similarFormList: [
              { word: 'desirable', translationAr: 'مرغوب فيه ومطلوب (صفة)' },
              { word: 'desirous', translationAr: 'شخص راغب ومتلهف على الشيء' },
              { word: 'undesirable', translationAr: 'غير مرغوب فيه ومنبوذ' },
            ],
          },
          {
            term: 'Basic economic problem',
            arabic: 'المشكلة الاقتصادية الأساسية (الندرة)',
            phonetic: '/ˈbeɪsɪk ˌiːkəˈnɒmɪk ˈprɒbləm/',
            pronunciationAr: 'بيسيك إيكونوميك بروبلم',
            note: 'هي مشكلة الندرة (Scarcity) الناتجة عن عدم كفاية الموارد المتاحة لتلبية الرغبات غير المحدودة',
            similarMeaningList: [
              { word: 'fundamental problem', translationAr: 'المشكلة الجوهرية الأصيلة' },
              { word: 'central problem', translationAr: 'المشكلة المركزية المحورية' },
              { word: 'core issue', translationAr: 'القضية الجوهرية الأساسية' },
            ],
            similarFormList: [
              { word: 'basic', translationAr: 'أساسي وقاعدي' },
              { word: 'problematic', translationAr: 'مشكوك فيه أو يثير مشكلات' },
            ],
          },
        ],
        vocabulary: [
          {
            term: 'Enough',
            arabic: 'كافٍ / بما يكفي',
            phonetic: '/ɪˈnʌf/',
            pronunciationAr: 'إنَف',
            similarMeaningList: [
              { word: 'sufficient', translationAr: 'كافٍ بالقدر المطلوب تماماً' },
              { word: 'adequate', translationAr: 'مناسب وكافٍ للغرض' },
              { word: 'ample', translationAr: 'وفير ومتاح بسعة' },
            ],
            similarFormList: [
              { word: 'tough', translationAr: 'قاسٍ وصعب (نطق مختلف)' },
              { word: 'rough', translationAr: 'خشن وغير مستوٍ (نطق مختلف)' },
              { word: 'cough', translationAr: 'يسعل (نطق مختلف)' },
            ],
          },
          {
            term: 'Face (verb)',
            arabic: 'يواجه / يجابه',
            phonetic: '/feɪs/',
            pronunciationAr: 'فيس',
            similarMeaningList: [
              { word: 'confront', translationAr: 'يجابه ويقف نداً لند' },
              { word: 'encounter', translationAr: 'يواجه ويلتقي بموقف أو مشكلة' },
              { word: 'meet', translationAr: 'يلتقي أو يجابه تحدياً' },
            ],
            similarFormList: [
              { word: 'face', translationAr: 'وجه الإنسان (اسم)' },
              { word: 'facing', translationAr: 'مواجهة (اسم)' },
              { word: 'facial', translationAr: 'وجهي / خاص بالوجه (صفة)' },
            ],
          },
          {
            term: 'Always',
            arabic: 'دائماً / باستمرار',
            phonetic: '/ˈɔːlweɪz/',
            pronunciationAr: 'أولويز',
            similarMeaningList: [
              { word: 'forever', translationAr: 'إلى الأبد وبلا انقطاع' },
              { word: 'constantly', translationAr: 'باستمرار وعلى وتيرة متواصلة' },
              { word: 'every time', translationAr: 'في كل مرة ومناسبة' },
            ],
          },
        ],
        comparisons: [
          {
            title: 'Unlimited Wants vs Limited Resources (الرغبات غير المحدودة مقابل الموارد المحدودة)',
            items: [
              {
                concept: 'Wants (الرغبات)',
                description: 'Endless, expanding constantly with income and technology; can never be fully satisfied (لا نهاية لها وتتجدد وتتسع مع زيادة الدخل والتكنولوجيا).',
              },
              {
                concept: 'Resources (الموارد)',
                description: 'Fixed and finite at any given point in time: land, labor, capital, raw materials (ثابتة ومحدودة في أي وقت محدد: كالأراضي والعمال والمعدات).',
              },
            ],
          },
          {
            title: 'Scarcity vs Poverty (الندرة مقابل الفقر)',
            items: [
              {
                concept: 'Scarcity (الندرة)',
                description: 'Universal condition affecting everyone and every nation, even the richest like the USA or billionaires (حالة عامة شاملة لكل البشر والدول حتى أغنى الدول كأمريكا والمليارديرات).',
              },
              {
                concept: 'Poverty (الفقر)',
                description: 'A socio-economic condition where an individual lacks income for basic survival needs (حالة اجتماعية تعني عجز الفرد عن توفير الحد الأدنى للضروريات كالطعام والمأوى).',
              },
            ],
          },
        ],
        faqs: [
          {
            question: 'Why does the picture use a balance scale?',
            questionEn: 'Why does the picture use a balance scale?',
            questionAr: 'لماذا استخدم السلايد ميزان ذا كفتين؟',
            answer: 'To show an imbalance: the wants side is heavier than the resources side.',
            answerEn: 'To show an imbalance: the wants side is heavier than the resources side.',
            answerAr: 'لإظهار الخلل وعدم التوازن: كفة الرغبات أثقل وأكبر بكثير من كفة الموارد المتاحة.',
          },
          {
            question: 'Can technology remove scarcity?',
            questionEn: 'Can technology remove scarcity?',
            questionAr: 'هل يستطيع التطور التكنولوجي القضاء على الندرة تماماً؟',
            answer: 'No. While technology increases production capacity and resources, human desires and new wants grow alongside it, so scarcity remains permanent.',
            answerEn: 'No. While technology increases production capacity and resources, human desires and new wants grow alongside it, so scarcity remains permanent.',
            answerAr: 'لا؛ لأن التكنولوجيا كلما زادت الموارد، خلقت رغبات واحتياجات جديدة توازيها أو تفوقها، فالندرة تظل مستمرة.',
          },
          {
            question: 'What does "DESIRE" in the picture mean?',
            questionEn: 'What does "DESIRE" in the picture mean?',
            questionAr: 'ماذا تعني كلمة DESIRE في الرسمة؟',
            answer: 'It represents the psychological driver of unlimited wants: human desire.',
            answerEn: 'It represents the psychological driver of unlimited wants: human desire.',
            answerAr: 'تمثل المنبع النفسي للرغبات غير المحدودة: الرغبة والشهوة الإنسانية المستمرة.',
          },
        ],
        mcqs: [],
        additionalDetails: 'The cartoon details (palm island, drooling face, empty pockets) are illustrations to help memory. The tested idea is "unlimited wants vs limited resources". (تفاصيل الرسومات الكرتونية للتوضيح البصري وتثبيت المعلومة؛ والنقطة الامتحانية هي الصراع بين الرغبات اللانهائية والموارد المحدودة).',
      },
      {
        id: 5,
        slideNumber: 5,
        title: 'Slide 5: Scarcity',
        slideText: '• Is a fundamental problem faced by all economies.\n• Not enough resources are available to produce all the goods and services that people would like to consume.',
        sentenceTranslations: [
          {
            english: 'Is a fundamental problem faced by all economies.',
            arabic: 'هي مشكلة جوهرية تواجه جميع الاقتصادات.',
          },
          {
            english: 'Not enough resources are available to produce all the goods and services that people would like to consume.',
            arabic: 'لا تتوفر موارد كافية لإنتاج جميع السلع والخدمات التي يرغب الناس في استهلاكها.',
          },
        ],
        lecturerExplanationEn: 'The doctor defines scarcity in two lines: (1) it is the basic problem of every economy (rich or poor), (2) its meaning is that resources are not enough to produce everything people want to consume.',
        lecturerExplanationAr: 'يُعرّف الدكتور الندرة في سطرين محددين: أولاً أنها مشكلة عالمية تواجه كل الاقتصادات دون استثناء، وثانياً معناها الدقيق: الموارد المتاحة غير كافية لإنتاج ما يريد الناس استهلاكه.',
        lecturerExplanation: 'The doctor defines scarcity in two lines: (1) it is the basic problem of every economy (rich or poor), (2) its meaning is that resources are not enough to produce everything people want to consume.',
        aiExplanation: {
          points: [
            {
              en: 'Sentence 1: "all economies" means no country escapes scarcity: not the USA, not Egypt, not Saudi Arabia.',
              ar: 'عبارة "جميع الاقتصادات" (All economies) تؤكد الشمولية؛ فلا دولة في العالم تفلت من الندرة، لا أمريكا ولا مصر ولا السعودية ولا الدول النفطية الغنية.',
            },
            {
              en: 'Sentence 2: Scarcity is about production and consumption. Resources are used to produce goods and services. People want to consume them. There are not enough resources to produce all of it.',
              ar: 'الندرة تربط الإنتاج بالاستهلاك: فالموارد مدخلات للإنتاج، والناس يريدون سلعاً وخدمات للاستهلاك، والموارد المتاحة عاجزة عن تلبية كل الرغبات الاستهلاكية.',
            },
            {
              en: 'Important: scarcity is about being limited compared with wants. It does not mean a product is rare or that a country is poor.',
              ar: 'فارق جوهري: الندرة صفة نسبية مقارنة بالرغبات، ولا تعني أن المورد قارب على النفاد أو أن الدولة أفلست أو فقيرة.',
            },
            {
              en: 'Because of scarcity, every society must choose what to produce, and this choice always costs something (opportunity cost).',
              ar: 'لأن الموارد نادرة، يجب على المجتمع اتخاذ قرارات بالاختيار، والاختيار يولد حتماً تكلفة الفرصة البديلة (Opportunity Cost).',
            },
          ],
          summary: 'الندرة تعني محدودية الموارد مقارنة بالرغبات، وتلزم كل مجتمع بالإجابة على الأسئلة الاقتصادية الثلاثة.',
        },
        extraImportantInfo: [
          {
            en: 'Opportunity cost = the value of the next best alternative you give up when you choose. Example: studying 2 hours instead of working means you lose the wage of those 2 hours.',
            ar: 'تكلفة الفرصة البديلة (Opportunity Cost): هي قيمة أفضل بديل تضحي به وتتنازل عنه عند اتخاذ قرار؛ فمذاكرة ساعتين تعني التضحية بأجر ساعتي عمل لو كنت اشتغلت فيهما.',
          },
          {
            en: 'Three basic economic questions every society answers because of scarcity: (1) What to produce? (2) How to produce it? (3) For whom to produce it?',
            ar: 'الأسئلة الاقتصادية الثلاثة التي يجب على كل مجتمع الإجابة عنها بسبب الندرة: (1) ماذا ننتج؟ (What to produce) (2) كيف ننتج؟ (How to produce) (3) لمن ننتج؟ (For whom to produce).',
          },
          {
            en: '"Free goods" (like air at the beach) are not scarce, so they have no price. "Economic goods" are scarce, so they have a price.',
            ar: 'السلع الحرة (Free goods) كالهواء وأشعة الشمس ليست نادرة ولا سعر لها، أما السلع الاقتصادية (Economic goods) فهي نادرة وتتطلب جهداً وموارد لذا يكون لها ثمن وسعر في السوق.',
          },
        ],
        terminology: [
          {
            term: 'Economy / economies',
            arabic: 'اقتصاد / اقتصادات (النظام الاقتصادي الوطني)',
            phonetic: '/ɪˈkɒnəmi/, /ɪˈkɒnəmiz/',
            pronunciationAr: 'إيكونومي / إيكونوميز',
            note: 'النظام الاقتصادي الشامل للدولة الذي يضم الإنتاج والاستهلاك والتوزيع',
            similarMeaningList: [
              { word: 'system', translationAr: 'نظام مؤسسي شامل' },
              { word: 'market system', translationAr: 'نظام السوق الحر وآليات العرض والطلب' },
              { word: 'national economy', translationAr: 'الاقتصاد الوطني والقومي للدولة' },
            ],
            similarFormList: [
              { word: 'economics', translationAr: 'علم الاقتصاد كفرع ومادة دراسية' },
              { word: 'economic', translationAr: 'اقتصادي (صفة ترتبط بالدولة)' },
              { word: 'economist', translationAr: 'خبير أو عالم اقتصادي متخصص' },
            ],
          },
          {
            term: 'Goods',
            arabic: 'السلع (المنتجات المادية الملموسة)',
            phonetic: '/ɡʊdz/',
            pronunciationAr: 'جودز',
            note: 'أشياء ملموسة فيزيائياً (Tangible) يمكن لمسها وتخزينها ونقلها (مثل الهاتف، الخبز، السيارة)',
            similarMeaningList: [
              { word: 'products', translationAr: 'منتجات مصنعة ومجهزة' },
              { word: 'commodities', translationAr: 'سلع أولية أساسية كالبترول والقمح' },
              { word: 'merchandise', translationAr: 'بضائع تجارية معروضة للبيع بالمتاجر' },
            ],
            similarFormList: [
              { word: 'good', translationAr: 'صالح / طيب وممتاز (صفة)' },
              { word: 'goodness', translationAr: 'الجودة والفضل والخير' },
              { word: 'goodwill', translationAr: 'شهرة المحل وحسن النية والسمعة التجارية' },
            ],
          },
          {
            term: 'Services',
            arabic: 'الخدمات (الأنشطة غير الملموسة)',
            phonetic: '/ˈsɜːvɪsɪz/',
            pronunciationAr: 'سيرڤيسِز',
            note: 'أنشطة غير ملموسة (Intangible) تُستهلك في نفس لحظة إنتاجها (مثل التعليم، الكشف الطبي، الاستشارة القانونية)',
            similarMeaningList: [
              { word: 'assistance', translationAr: 'مساعدة وعون مقدم للغير' },
              { word: 'work done for others', translationAr: 'عمل وجهد منجز للغير بمقابل' },
              { word: 'intangible tasks', translationAr: 'مهام وأنشطة غير ملموسة فيزيائياً' },
            ],
            similarFormList: [
              { word: 'service', translationAr: 'خدمة واحدة (مفرد)' },
              { word: 'serve', translationAr: 'يخدم أو يقدم خدمة (فعل)' },
              { word: 'server', translationAr: 'خادم أو نادل في مطعم' },
              { word: 'servant', translationAr: 'خادم منزلي' },
            ],
          },
          {
            term: 'Consume',
            arabic: 'يستهلك / يستخدم لإشباع رغبة',
            phonetic: '/kənˈsjuːm/ (UK), /kənˈsuːm/ (US)',
            pronunciationAr: 'كونسيوم',
            note: 'استخدام السلع والخدمات بهدف إشباع الحاجات والرغبات الإنسانية',
            similarMeaningList: [
              { word: 'use up', translationAr: 'يستنفد ويستخدم المورد بالكامل' },
              { word: 'eat', translationAr: 'يأكل ويتناول الغذاء' },
              { word: 'spend', translationAr: 'ينفق أموالاً ويصرف' },
              { word: 'utilize', translationAr: 'يستغل وينتفع بالخدمة أو السلعة' },
            ],
            similarFormList: [
              { word: 'consumer', translationAr: 'مستهلك (شخص)' },
              { word: 'consumption', translationAr: 'الاستهلاك (العملية الاقتصادية)' },
              { word: 'consumable', translationAr: 'سلعة قابلة للاستهلاك الفوري' },
            ],
          },
          {
            term: 'Produce (verb)',
            arabic: 'يُنتج / يصنع ويولّد',
            phonetic: '/prəˈdjuːs/',
            pronunciationAr: 'بروديوس',
            note: 'تحويل الموارد وعوامل الإنتاج الأولية إلى سلع وخدمات صالحة للاستهلاك',
            similarMeaningList: [
              { word: 'make', translationAr: 'يصنع ويجهز' },
              { word: 'manufacture', translationAr: 'يصنع صناعياً في مصنع' },
              { word: 'create', translationAr: 'يبتكر ويخلق منفعة' },
              { word: 'generate', translationAr: 'يولّد وينتج قيمة اقتصادية' },
            ],
            similarFormList: [
              { word: 'product', translationAr: 'مُنتَج مادي جاهز' },
              { word: 'production', translationAr: 'عملية الإنتاج الصناعي أو الزراعي' },
              { word: 'producer', translationAr: 'المُنتِج أو الصانع' },
              { word: 'productive', translationAr: 'إنتاجي وذو كفاءة ومردود' },
              { word: 'produce (noun)', translationAr: 'محاصيل زراعية وخضار بنطق /ˈprɒdjuːs/' },
            ],
          },
        ],
        vocabulary: [
          {
            term: 'Fundamental',
            arabic: 'جوهري / أساسي ورئيسي',
            phonetic: '/ˌfʌndəˈmentl/',
            pronunciationAr: 'فَندَمنتل',
            similarMeaningList: [
              { word: 'basic', translationAr: 'أساسي وقاعدي' },
              { word: 'essential', translationAr: 'ضروري لا غنى عنه' },
              { word: 'central', translationAr: 'مركزي ومحوري' },
              { word: 'core', translationAr: 'صميمي وجوهري' },
            ],
            similarFormList: [
              { word: 'fundamentals', translationAr: 'الأساسيات والمبادئ الأولى' },
              { word: 'fundamentally', translationAr: 'بشكل أساسي وجوهري' },
            ],
          },
          {
            term: 'Available',
            arabic: 'متاح / متوفر وقابل للاستخدام',
            phonetic: '/əˈveɪləbl/',
            pronunciationAr: 'أڤيلابل',
            similarMeaningList: [
              { word: 'accessible', translationAr: 'في المتناول ويمكن الوصول إليه بسهولة' },
              { word: 'obtainable', translationAr: 'يمكن الحصول عليه واقتناؤه' },
              { word: 'ready', translationAr: 'جاهز للاستعمال الفوري' },
            ],
            similarFormList: [
              { word: 'avail', translationAr: 'جدوى ونفع وفائدة' },
              { word: 'availability', translationAr: 'التوافر والإتاحة' },
              { word: 'unavailable', translationAr: 'غير متوفر وغير متاح' },
            ],
          },
          {
            term: 'Would like to',
            arabic: 'يرغب في / يود أن',
            phonetic: '/wʊd laɪk tuː/',
            pronunciationAr: 'وُد لايك تو',
            similarMeaningList: [
              { word: 'want to', translationAr: 'يريد أن' },
              { word: 'wish to', translationAr: 'يتمنى أن' },
              { word: 'desire to', translationAr: 'يرغب بشدة في أن' },
            ],
          },
        ],
        comparisons: [
          {
            title: 'Scarcity vs Shortage vs Poverty vs Rarity (مقارنة رباعية هامة في الامتحان)',
            items: [
              {
                concept: 'Scarcity (الندرة)',
                description: 'A permanent universal condition: resources are limited compared to human wants. Affects every economy on earth (صفة دائمة وأبدية؛ الموارد أقل من الرغبات، وتؤثر في كل اقتصادات الأرض).',
              },
              {
                concept: 'Shortage (العجز / النقص المؤقت)',
                description: 'A temporary market situation where quantity demanded exceeds quantity supplied at the prevailing price (وضع مؤقت في السوق عندما تزيد الكمية المطلوبة عن المعروضة عند سعر محدد).',
              },
              {
                concept: 'Poverty (الفقر)',
                description: 'A social status characterized by inadequate income to secure essential survival needs (حالة اجتماعية واقتصادية تعني عدم كفاية الدخل لتأمين الحد الأدنى من ضروريات البقاء).',
              },
              {
                concept: 'Rarity (الندرة العينية)',
                description: 'Few units physically exist. If nobody desires it, it is rare but not economically scarce (قلة عدد النسخ الموجودة؛ وإذا لم يرغب بها أحد فليست نادرة بالمعنى الاقتصادي).',
              },
            ],
          },
          {
            title: 'Goods vs Services (السلع مقابل الخدمات)',
            items: [
              {
                concept: 'Goods (السلع المادية)',
                description: 'Tangible physical products; can be stored, inventoried, and touched (منتجات مادية ملموسة يمكن لمسها وتخزينها كالهواتف والسيارات والخبز).',
              },
              {
                concept: 'Services (الخدمات)',
                description: 'Intangible actions or activities performed for others; consumed simultaneously upon delivery (أنشطة غير ملموسة تقدم للغير وتستهلك لحظة إنتاجها كالتعليم والكشف الطبي).',
              },
            ],
          },
        ],
        faqs: [
          {
            question: 'Is scarcity the same as shortage?',
            questionEn: 'Is scarcity the same as shortage?',
            questionAr: 'هل الندرة هي نفسها العجز أو النقص المؤقت؟',
            answer: 'No. Scarcity is permanent and universal. Shortage is temporary and tied to a specific market price.',
            answerEn: 'No. Scarcity is permanent and universal. Shortage is temporary and tied to a specific market price.',
            answerAr: 'كلا؛ الندرة دائمة وشاملة لكل المجتمعات، أما العجز فهو وضع مؤقت في السوق لسلعة معينة عند سعر محدد.',
          },
          {
            question: 'Do rich countries face scarcity?',
            questionEn: 'Do rich countries face scarcity?',
            questionAr: 'هل تعاني الدول الغنية من مشكلة الندرة؟',
            answer: 'Yes. Even the wealthiest country cannot produce everything all its citizens could ever want.',
            answerEn: 'Yes. Even the wealthiest country cannot produce everything all its citizens could ever want.',
            answerAr: 'نعم؛ حتى أغنى الدول تواجه الندرة لأنها لا تستطيع تلبية جميع الرغبات اللامحدودة لمواطنيها.',
          },
          {
            question: 'Does scarcity mean the resource is about to run out?',
            questionEn: 'Does scarcity mean the resource is about to run out?',
            questionAr: 'هل تعني الندرة أن المورد قارب على النفاد والانتهاء؟',
            answer: 'Not necessarily. It simply means limited in comparison with human desires.',
            answerEn: 'Not necessarily. It simply means limited in comparison with human desires.',
            answerAr: 'ليس بالضرورة؛ المعنى الدقيق هو أنه محدود بالنسبة لما يرغب الناس في استهلاكه.',
          },
        ],
        mcqs: [],
        additionalDetails: 'Keep this central chain in mind: Unlimited wants + limited resources → scarcity → choice → opportunity cost. (احفظ هذه السلسلة الذهبية: رغبات غير محدودة + موارد محدودة ➔ ندرة ➔ اختيار ➔ تكلفة فرصة بديلة).',
      },
    ],
  },
];
