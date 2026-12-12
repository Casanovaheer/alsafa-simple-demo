/* ============================================================
   SAMPLE CONTENT for the Articles, What's new and Alsafa Wednesday pages.
   General health information only, written for patients. The complex's doctors
   review and replace every piece before launch. News items and offers are invented examples.
   ============================================================ */
APP.content = {
  /* ---------- مقالات / Articles ---------- */
  // cat = a specialty id from config.js, doc = the (sample) doctor who wrote it
  // body blocks: ['p', text] paragraph · ['h', text] sub-heading · ['ul', [items]] list
  articles: [
    {
      id: 'flu', cat: 'general', doc: 'abdullah', mins: 3, days: 3, icon: 'shield',
      title: { ar: 'لقاح الإنفلونزا: من يحتاجه ومتى؟', en: 'Flu vaccine: who needs it, and when?' },
      sum: { ar: 'جرعة واحدة كل سنة تحميك في الشتاء. هذا ما تحتاج تعرفه قبل ما تجي.', en: 'One shot a year covers you for the winter. What to know before you come in.' },
      body: {
        ar: [
          ['p', 'الإنفلونزا مو زكام عادي. ممكن تسبب حرارة عالية وتعباً يبعدك عن دوامك أسبوعاً كاملاً، وعند بعض الناس تتطور إلى التهاب رئوي.'],
          ['h', 'من يحتاج اللقاح؟'],
          ['ul', ['كل شخص عمره 6 أشهر فأكثر.', 'كبار السن فوق 65 سنة.', 'الحامل في أي شهر من الحمل.', 'مرضى السكري والضغط والربو وأمراض القلب.', 'العاملون في القطاع الصحي.']],
          ['h', 'متى آخذه؟'],
          ['p', 'الأفضل في بداية الموسم، خلال سبتمبر وأكتوبر. إذا فاتك، خذه الآن، فالإنفلونزا تبقى منتشرة حتى آخر الشتاء. يحتاج جسمك قرابة أسبوعين بعد الجرعة لتكتمل المناعة.'],
          ['h', 'ليش كل سنة؟'],
          ['p', 'فيروس الإنفلونزا يتغيّر، واللقاح يُحدَّث كل موسم حسب السلالات المنتشرة. ومناعة جرعة السنة الماضية تضعف مع الوقت.'],
          ['p', 'الأعراض بعد اللقاح عادة خفيفة: ألم مكان الإبرة أو حرارة بسيطة تروح خلال يوم أو يومين.']
        ],
        en: [
          ['p', 'Flu is not a common cold. It can bring a high fever and leave you off work for a week, and in some people it turns into pneumonia.'],
          ['h', 'Who needs the vaccine?'],
          ['ul', ['Everyone aged 6 months and over.', 'Adults over 65.', 'Pregnant women, at any stage.', 'People with diabetes, high blood pressure, asthma or heart disease.', 'Health workers.']],
          ['h', 'When should I get it?'],
          ['p', 'Early in the season is best, in September or October. If you missed that, get it now: flu keeps spreading until the end of winter. Your body needs about two weeks after the shot to build protection.'],
          ['h', 'Why every year?'],
          ['p', 'The flu virus changes, and the vaccine is updated each season to match the strains going around. Protection from last year\'s shot also fades.'],
          ['p', 'Side effects are usually mild: a sore arm or a slight fever that passes in a day or two.']
        ]
      }
    },
    {
      id: 'hba1c', cat: 'internal', doc: 'noura', mins: 3, days: 9, icon: 'activity',
      title: { ar: 'تحليل السكر التراكمي: وش تعني النتيجة؟', en: 'The HbA1c test: what your result means' },
      sum: { ar: 'رقم واحد يعطيك صورة عن سكرك في آخر ثلاثة أشهر.', en: 'One number that shows your blood sugar over the last three months.' },
      body: {
        ar: [
          ['p', 'السكر التراكمي (HbA1c) يقيس متوسط السكر في دمك خلال آخر شهرين إلى ثلاثة. لذلك ما يتأثر بوجبة أكلتها أمس، ولا يحتاج صيام.'],
          ['h', 'كيف تقرأ النتيجة؟'],
          ['ul', ['أقل من 5.7%: طبيعي.', 'من 5.7% إلى 6.4%: مرحلة ما قبل السكري. وهي فرصتك توقف المرض قبل أن يبدأ، بالأكل والحركة وإنقاص الوزن.', '6.5% فأكثر: يدل على السكري، ويؤكده الطبيب بتحليل ثانٍ.']],
          ['h', 'كم مرة أفحصه؟'],
          ['p', 'إذا كان سكرك منضبطاً، تكفي غالباً مرتان في السنة. وإذا تغيّر علاجك أو كانت النتيجة فوق هدفك، كل 3 أشهر. طبيبك يحدد هدفك، وهو عند كثير من مرضى السكري أقل من 7%.'],
          ['p', 'النتيجة وحدها ما تكفي للتشخيص. اعرضها على طبيبك.']
        ],
        en: [
          ['p', 'HbA1c measures your average blood sugar over the last two to three months. So yesterday\'s dinner does not change it, and you do not need to fast.'],
          ['h', 'Reading the result'],
          ['ul', ['Below 5.7%: normal.', '5.7% to 6.4%: prediabetes. This is your chance to stop diabetes before it starts, with food, movement and weight loss.', '6.5% or higher: points to diabetes. Your doctor confirms it with a second test.']],
          ['h', 'How often should I test?'],
          ['p', 'If your sugar is under control, twice a year is usually enough. If your treatment changed or you are above your target, every 3 months. Your doctor sets the target; for many people with diabetes it is below 7%.'],
          ['p', 'A result on its own is not a diagnosis. Show it to your doctor.']
        ]
      }
    },
    {
      id: 'fever', cat: 'peds', doc: 'fahad', mins: 4, days: 15, icon: 'thermo',
      title: { ar: 'حرارة طفلك: متى تراجع الطبيب؟', en: "Your child's fever: when to see a doctor" },
      sum: { ar: 'أغلب الحرارة عند الأطفال سببها عدوى بسيطة. هذه العلامات تعني أن عليك المراجعة.', en: 'Most fevers in children come from a minor infection. These signs mean you should come in.' },
      body: {
        ar: [
          ['p', 'الحرارة 38 درجة فأكثر تعني أن جسم طفلك يقاوم عدوى. الحرارة نفسها ليست المرض، والأهم هو حال الطفل: يلعب ويشرب، أو خامل؟'],
          ['h', 'راجع الطبيب فوراً إذا:'],
          ['ul', ['عمر طفلك أقل من 3 أشهر وحرارته 38 أو أكثر.', 'صار نعساناً بشكل غير طبيعي أو صعب تصحّيه.', 'تنفّسه سريع أو صعب.', 'ظهر طفح جلدي ما يختفي إذا ضغطت عليه بكأس زجاجي.', 'قلّ البول بوضوح، أو جف فمه وما تنزل دموعه.', 'استمرت الحرارة أكثر من 3 أيام.', 'جاءته تشنجات.']],
          ['h', 'في البيت'],
          ['ul', ['أعطه سوائل كثيرة على دفعات صغيرة.', 'لبّسه ملابس خفيفة ولا تغطّه ببطانيات ثقيلة.', 'أعطه خافض الحرارة بالجرعة المكتوبة حسب وزنه.', 'لا تعطِ الأطفال الأسبرين.']]
        ],
        en: [
          ['p', 'A temperature of 38°C or more means your child\'s body is fighting an infection. The fever itself is not the illness. What matters is how your child is: playing and drinking, or floppy?'],
          ['h', 'See a doctor straight away if:'],
          ['ul', ['Your baby is under 3 months old with a temperature of 38°C or more.', 'Your child is unusually sleepy or hard to wake.', 'Breathing is fast or hard work.', 'A rash appears that does not fade when you press a glass on it.', 'They pass much less urine, or have a dry mouth and no tears.', 'The fever lasts more than 3 days.', 'They have a fit (seizure).']],
          ['h', 'At home'],
          ['ul', ['Give plenty of fluids in small sips.', 'Dress them lightly; no heavy blankets.', 'Give fever medicine at the dose written for their weight.', 'Never give aspirin to children.']]
        ]
      }
    },
    {
      id: 'bp', cat: 'internal', doc: 'khalid', mins: 3, days: 22, icon: 'heart',
      title: { ar: 'قياس الضغط في البيت بالطريقة الصحيحة', en: 'Taking your blood pressure at home, the right way' },
      sum: { ar: 'خطوات بسيطة تخلي قراءة جهازك المنزلي أقرب للحقيقة.', en: 'Simple steps that make your home reading closer to the truth.' },
      body: {
        ar: [
          ['p', 'قراءة الضغط تتغيّر مع الحركة والقهوة والتوتر. لو قسته بطريقة خاطئة ممكن تطلع أعلى من حقيقتها بوضوح، وتقلق بلا داعي.'],
          ['h', 'قبل القياس'],
          ['ul', ['لا قهوة ولا تدخين ولا رياضة قبلها بنصف ساعة.', 'فرّغ مثانتك.', 'اجلس مرتاحاً 5 دقائق، ظهرك مسنود ورجلاك على الأرض بدون ما تحط رجل على رجل.']],
          ['h', 'أثناء القياس'],
          ['ul', ['لفّ الكُم على ذراع مكشوفة، وخلّ ذراعك على الطاولة بمستوى قلبك.', 'لا تتكلم.', 'خذ قراءتين بينهما دقيقة، وسجّل الاثنتين مع الوقت.']],
          ['p', 'إذا تكررت قراءاتك في البيت 135/85 أو أكثر، اعرضها على طبيبك. وإذا وصلت 180/120 مع صداع شديد أو ألم في الصدر أو ضيق نفس، اتصل بـ 997 فوراً.']
        ],
        en: [
          ['p', 'Blood pressure changes with movement, coffee and stress. Measured the wrong way, a reading can come out clearly higher than it really is and worry you for nothing.'],
          ['h', 'Before you measure'],
          ['ul', ['No coffee, smoking or exercise in the half hour before.', 'Empty your bladder.', 'Sit for 5 minutes with your back supported and both feet flat on the floor, legs uncrossed.']],
          ['h', 'While you measure'],
          ['ul', ['Put the cuff on a bare arm, resting on a table at heart level.', 'Don\'t talk.', 'Take two readings a minute apart and write both down with the time.']],
          ['p', 'If your home readings keep coming out at 135/85 or higher, show them to your doctor. If one reaches 180/120 with a bad headache, chest pain or shortness of breath, call 997 straight away.']
        ]
      }
    },
    {
      id: 'teeth', cat: 'dental', doc: 'majed', mins: 2, days: 30, icon: 'tooth',
      title: { ar: 'عادات بسيطة تحمي أسنانك من التسوس', en: 'Small habits that keep tooth decay away' },
      sum: { ar: 'التسوس يمكن منعه في أغلب الحالات. ابدأ الليلة.', en: 'Most tooth decay can be prevented. Start tonight.' },
      body: {
        ar: [
          ['p', 'التسوس يبدأ من بكتيريا تتغذى على السكر وتفرز أحماضاً تذيب طبقة المينا. والخبر الطيب أنك تقدر تمنعه في أغلب الحالات.'],
          ['ul', ['نظّف أسنانك مرتين يومياً لمدة دقيقتين بمعجون فيه فلورايد، وآخر مرة قبل النوم.', 'بعد التنظيف ابصق المعجون ولا تمضمض بالماء، ليبقى الفلورايد على أسنانك.', 'نظّف بين الأسنان بالخيط مرة يومياً.', 'قلّل المشروبات المحلاة والعصائر بين الوجبات.', 'زر طبيب الأسنان للفحص والتنظيف كل 6 أشهر، أو حسب ما يحدده لك.']],
          ['h', 'للأطفال'],
          ['p', 'ابدأ من أول سن. معجون بحجم حبة الأرز حتى عمر 3 سنوات، ثم بحجم حبة البازلاء. وساعد طفلك في التنظيف حتى يتقنه بنفسه.']
        ],
        en: [
          ['p', 'Decay starts with bacteria that feed on sugar and make acids that dissolve tooth enamel. The good news: you can prevent most of it.'],
          ['ul', ['Brush twice a day for two minutes with fluoride toothpaste, the last time just before bed.', 'After brushing, spit the toothpaste out but don\'t rinse with water, so the fluoride stays on your teeth.', 'Clean between your teeth with floss once a day.', 'Cut down on sugary drinks and juice between meals.', 'See the dentist for a check-up and clean every 6 months, or as often as they tell you.']],
          ['h', 'For children'],
          ['p', 'Start with the first tooth. A smear the size of a grain of rice up to age 3, then a pea-sized amount. Help your child brush until they can do it well alone.']
        ]
      }
    },
    {
      id: 'folic', cat: 'women', doc: 'reem', mins: 2, days: 38, icon: 'pill',
      title: { ar: 'حمض الفوليك: ابدئي قبل الحمل', en: 'Folic acid: start before you are pregnant' },
      sum: { ar: 'حبة صغيرة يومياً تحمي جنينك في أسابيعه الأولى.', en: 'One small tablet a day protects your baby in the first weeks.' },
      body: {
        ar: [
          ['p', 'حمض الفوليك فيتامين يحمي الجنين من عيوب الأنبوب العصبي، مثل السنسنة المشقوقة. هذه العيوب تحدث في الأسابيع الأولى من الحمل، وكثير من النساء ما يعرفن بالحمل وقتها.'],
          ['h', 'كم ومتى؟'],
          ['ul', ['400 ميكروغرام يومياً.', 'ابدئي قبل الحمل بشهر على الأقل إذا كنتِ تخططين له.', 'استمري حتى نهاية الأسبوع الثاني عشر من الحمل.']],
          ['p', 'بعض الحالات تحتاج جرعة أعلى، مثل مريضة السكري، أو من سبق لها حمل بجنين عنده عيب في الأنبوب العصبي، أو من تستخدم أدوية الصرع. اسألي طبيبتك قبل أن تبدئي.']
        ],
        en: [
          ['p', 'Folic acid is a vitamin that protects the baby from neural tube defects such as spina bifida. These happen in the first weeks of pregnancy, often before a woman knows she is pregnant.'],
          ['h', 'How much, and when?'],
          ['ul', ['400 micrograms a day.', 'Start at least a month before you try to get pregnant.', 'Keep taking it until the end of week 12.']],
          ['p', 'Some women need a higher dose: those with diabetes, those who had a pregnancy affected by a neural tube defect, or those taking epilepsy medicines. Ask your doctor before you start.']
        ]
      }
    }
  ],

  /* ---------- جديدنا / What's new ---------- */
  // type: service | offer | doctor | notice · until: last day of an offer (days from today), optional
  news: [
    { id: 'n1', type: 'service', days: 1, icon: 'shield',
      title: { ar: 'لقاح الإنفلونزا متوفر الآن في الفرعين', en: 'Flu vaccine now available at both branches' },
      text: { ar: 'بدون موعد، من 9 الصباح إلى 9 المساء. أحضر هويتك أو إقامتك.', en: 'No appointment needed, 9 am to 9 pm. Bring your ID or iqama.' } },
    { id: 'n2', type: 'offer', days: 4, until: 19, icon: 'tooth',
      title: { ar: 'خصم 20% على تنظيف الأسنان وتلميعها', en: '20% off a dental clean and polish' },
      text: { ar: 'طوال شهر ديسمبر في عيادة الأسنان بالفرعين.', en: 'All of December at the dental clinic, both branches.' } },
    { id: 'n3', type: 'doctor', days: 8, icon: 'steth', doctor: 'sara',
      title: { ar: 'انضمت د. سارة الحربي لعيادة البشرة', en: 'Dr. Sara Al-Harbi joins the skin clinic' },
      text: { ar: 'في فرع المنتزه الشرقي، أيام السبت والثلاثاء. تستقبل حالات حب الشباب والإكزيما والتصبغات.', en: 'At the Al Muntazah branch on Saturdays and Tuesdays, for acne, eczema and pigmentation.' } },
    { id: 'n4', type: 'service', days: 12, icon: 'flask',
      title: { ar: 'سحب التحاليل من بيتك', en: 'Blood tests taken at your home' },
      text: { ar: 'فريق الرعاية المنزلية يزورك ويسحب العينة، والنتيجة توصلك على جوالك.', en: 'Our home care team visits, takes the sample, and the result comes to your phone.' } },
    { id: 'n5', type: 'notice', days: 18, icon: 'pin',
      title: { ar: 'مواقف جديدة خلف فرع النقرة', en: 'New parking behind the An Naqrah branch' },
      text: { ar: 'أضفنا 40 موقفاً، والدخول من الشارع الخلفي.', en: 'We added 40 spaces. The entrance is from the back street.' } }
  ],

  /* ---------- أربعاء الصفا / Alsafa Wednesday ---------- */
  // weeks[0] is this week's question, the rest are past weeks (newest first).
  // votes = sample counts for each option, in order.
  weeks: [
    { id: 'w4', doc: 'abdullah', correct: 1, votes: [64, 151, 87],
      from: { ar: 'مراجعة من فرع النقرة', en: 'A patient at An Naqrah' },
      q: { ar: 'هل المضاد الحيوي يعالج الإنفلونزا؟', en: 'Do antibiotics treat the flu?' },
      opts: [{ ar: 'نعم، يقضي عليها', en: 'Yes, they kill it' }, { ar: 'لا، ما يفيد معها', en: "No, they don't help" }, { ar: 'فقط إذا الحرارة عالية', en: 'Only with a high fever' }],
      a: { ar: 'الإنفلونزا سببها فيروس، والمضاد الحيوي يقتل البكتيريا فقط. فما يقصّر مدة المرض ولا يخفف الأعراض، وأخذه بدون حاجة يعرّضك لآثاره الجانبية ويساعد البكتيريا على مقاومته. الراحة والسوائل وخافض الحرارة تكفي أغلب الناس، والطبيب قد يصف مضاداً للفيروسات لمن هم أكثر عرضة للمضاعفات. راجعنا إذا صعب عليك التنفس أو رجعت الحرارة بعد ما تحسنت.',
           en: 'Flu is caused by a virus, and antibiotics only kill bacteria. They will not shorten the illness or ease the symptoms, and taking them when you don\'t need them brings side effects and helps bacteria resist them. Rest, fluids and fever medicine are enough for most people; a doctor may prescribe an antiviral for those at higher risk. Come and see us if breathing gets hard or the fever comes back after you felt better.' } },
    { id: 'w3', doc: 'majed', correct: 1, votes: [40, 198, 77],
      from: { ar: 'أم لطفلين', en: 'A mother of two' },
      q: { ar: 'كم مرة في اليوم ينظف الطفل أسنانه؟', en: 'How many times a day should a child brush?' },
      opts: [{ ar: 'مرة واحدة تكفي', en: 'Once is enough' }, { ar: 'مرتين، وآخرها قبل النوم', en: 'Twice, the last one before bed' }, { ar: 'بعد كل وجبة', en: 'After every meal' }],
      a: { ar: 'مرتين يومياً لمدة دقيقتين، والمرة الأهم قبل النوم لأن اللعاب يقل أثناء النوم. للطفل تحت 3 سنوات معجون بفلورايد بحجم حبة الأرز، ومن 3 إلى 6 سنوات بحجم حبة البازلاء، والوالدان يساعدانه حتى يتقن التنظيف بنفسه.',
           en: 'Twice a day for two minutes, and the bedtime brush matters most because there is less saliva while we sleep. Under 3, use fluoride toothpaste the size of a grain of rice; from 3 to 6, a pea-sized amount. Parents should help until the child can brush well alone.' } },
    { id: 'w2', doc: 'noura', correct: 2, votes: [133, 61, 102],
      from: { ar: 'مراجع من فرع المنتزه', en: 'A patient at Al Muntazah' },
      q: { ar: 'هل أصوم قبل تحليل السكر التراكمي؟', en: 'Do I need to fast before an HbA1c test?' },
      opts: [{ ar: 'نعم، 8 ساعات', en: 'Yes, 8 hours' }, { ar: 'نعم، 12 ساعة', en: 'Yes, 12 hours' }, { ar: 'لا يحتاج صيام', en: 'No fasting needed' }],
      a: { ar: 'السكر التراكمي يقيس متوسط آخر شهرين إلى ثلاثة، فما يتأثر بآخر وجبة ولا يحتاج صيام. الصيام 8 ساعات مطلوب لتحليل السكر الصائم وبعض تحاليل الدهون. إذا طلب طبيبك أكثر من تحليل في نفس الزيارة، اسأله هل تصوم.',
           en: 'HbA1c is an average of the last two to three months, so your last meal does not change it and you don\'t need to fast. An 8-hour fast is needed for a fasting glucose test and some cholesterol tests. If your doctor orders several tests at once, ask whether you should fast.' } },
    { id: 'w1', doc: 'fahad', correct: 1, votes: [92, 179],
      from: { ar: 'أبو عبدالله', en: 'Abu Abdullah' },
      q: { ar: 'هل شرب الماء البارد يسبب الزكام؟', en: 'Does drinking cold water give you a cold?' },
      opts: [{ ar: 'نعم', en: 'Yes' }, { ar: 'لا', en: 'No' }],
      a: { ar: 'الزكام سببه فيروسات تنتقل من شخص لآخر باليد والرذاذ، وليس الماء البارد. ينتشر أكثر في الشتاء لأننا نقضي وقتاً أطول في أماكن مغلقة مع غيرنا. غسل اليدين أهم وقاية.',
           en: 'Colds are caused by viruses passed from person to person on hands and in droplets, not by cold water. They spread more in winter because we spend more time indoors together. Washing your hands is the best protection.' } }
  ],

  // questions patients sent in for coming Wednesdays (seeded so the reception list is not empty)
  asks: [
    { h: 3, name: { ar: 'نوف العنزي', en: 'Nouf Al-Anazi' }, q: { ar: 'هل يصلح أعطي طفلي عسل وعمره 8 شهور؟', en: 'Can I give my 8-month-old honey?' } },
    { h: 11, name: { ar: 'سلطان المطيري', en: 'Sultan Al-Mutairi' }, q: { ar: 'هل القهوة ترفع الضغط؟', en: 'Does coffee raise blood pressure?' } },
    { h: 26, name: null, q: { ar: 'متى أبدأ فحص الثدي بالماموجرام؟', en: 'When should I start having mammograms?' } },
    { h: 40, name: { ar: 'فيصل الدوسري', en: 'Faisal Al-Dosari' }, q: { ar: 'هل أحتاج فيتامين د مع إن الشمس عندنا قوية؟', en: 'Do I need vitamin D when we get so much sun?' } },
    { h: 55, name: { ar: 'لمى الغامدي', en: 'Lama Al-Ghamdi' }, q: { ar: 'كم ساعة نوم يحتاجها ولدي المراهق؟', en: 'How many hours of sleep does my teenager need?' } }
  ]
};
