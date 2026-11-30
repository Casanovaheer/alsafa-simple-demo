/* ============================================================
   MANAGEMENT SYSTEM: sample setup (30 Nov 2026 request).
   Every price, device, stock item, staff name and insurer link here is an example
   for the demo. The complex gives us the real lists before the build.
   ============================================================ */
APP.sys = {
  // VAT: 15%. Private healthcare for Saudi citizens is zero-rated (the state bears it).
  // Confirm the exact treatment with the complex's accountant before launch.
  vat: 0.15,
  citizenZero: true,
  vatNo: '300000000000003', // sample number, not Alsafa's
  invPrefix: 'INV-26',

  // Services and sample prices (SAR). dev = the device the service uses. stock = what it uses up.
  services: [
    { id: 'gp',      spec: 'general',  price: 150, name: { ar: 'كشف طب عام', en: 'GP consultation' },
      stock: { gloves: 2 } },
    { id: 'hba1c',   spec: 'general',  price: 60,  name: { ar: 'تحليل السكر التراكمي', en: 'HbA1c test' },
      stock: { gloves: 2, tubes: 1 } },
    { id: 'int',     spec: 'internal', price: 300, name: { ar: 'كشف استشاري باطنة', en: 'Internal medicine consultation' },
      stock: { gloves: 2 } },
    { id: 'ecg',     spec: 'internal', price: 120, dev: 'ecg', name: { ar: 'تخطيط القلب', en: 'ECG' },
      stock: { electrodes: 10 } },
    { id: 'obs',     spec: 'women',    price: 300, name: { ar: 'كشف نساء وولادة', en: "Women's health consultation" },
      stock: { gloves: 2 } },
    { id: 'us',      spec: 'women',    price: 250, dev: 'us', name: { ar: 'أشعة صوتية (سونار)', en: 'Ultrasound scan' },
      stock: { usgel: 1 } },
    { id: 'ped',     spec: 'peds',     price: 200, name: { ar: 'كشف أطفال', en: 'Paediatric consultation' },
      stock: { gloves: 2 } },
    { id: 'neb',     spec: 'peds',     price: 80,  dev: 'neb', name: { ar: 'جلسة بخار', en: 'Nebuliser session' },
      stock: { nebmask: 1, salb: 1 } },
    { id: 'derm',    spec: 'derm',     price: 250, name: { ar: 'كشف جلدية', en: 'Dermatology consultation' },
      stock: { gloves: 2 } },
    { id: 'laser',   spec: 'derm',     price: 600, dev: 'laser', approval: true, name: { ar: 'جلسة ليزر', en: 'Laser session' },
      stock: { lasergel: 1, gloves: 2 } },
    { id: 'dent',    spec: 'dental',   price: 150, name: { ar: 'كشف أسنان', en: 'Dental check-up' },
      stock: { gloves: 2 } },
    { id: 'clean',   spec: 'dental',   price: 300, name: { ar: 'تنظيف أسنان', en: 'Dental cleaning' },
      stock: { gloves: 2 } },
    { id: 'fill',    spec: 'dental',   price: 400, approval: true, name: { ar: 'حشوة تجميلية', en: 'Composite filling' },
      stock: { composite: 1, gloves: 2 } },
    { id: 'xray',    spec: 'dental',   price: 80,  dev: 'xray', name: { ar: 'أشعة أسنان', en: 'Dental X-ray' },
      stock: {} }
  ],

  devices: [
    { id: 'laser', branch: 1, room: 'D-3', name: { ar: 'جهاز الليزر', en: 'Laser' } },
    { id: 'us',    branch: 2, room: 'W-2', name: { ar: 'جهاز السونار', en: 'Ultrasound' } },
    { id: 'ecg',   branch: 1, room: 'I-1', name: { ar: 'جهاز تخطيط القلب', en: 'ECG machine' } },
    { id: 'xray',  branch: 1, room: 'T-2', name: { ar: 'أشعة الأسنان', en: 'Dental X-ray' } },
    { id: 'neb',   branch: 1, room: 'P-1', name: { ar: 'جهاز البخار', en: 'Nebuliser' } }
  ],
  rooms: { khalid: 'I-1', noura: 'I-4', fahad: 'P-1', reem: 'W-1', sara: 'D-2', abdullah: 'G-1', majed: 'T-1' },

  // Stock: qty on hand, min = reorder level, cost per unit (SAR), exp = days until expiry from today
  stock: [
    { id: 'gloves',     cat: 'cons', qty: 1400, min: 400, cost: 0.35, exp: 540, unit: { ar: 'قفاز', en: 'glove' },        name: { ar: 'قفازات فحص (مقاس M)', en: 'Exam gloves (M)' } },
    { id: 'tubes',      cat: 'lab',  qty: 120,  min: 80,  cost: 1.8,  exp: 210, unit: { ar: 'أنبوب', en: 'tube' },        name: { ar: 'أنابيب سحب دم', en: 'Blood collection tubes' } },
    { id: 'electrodes', cat: 'cons', qty: 260,  min: 200, cost: 0.6,  exp: 300, unit: { ar: 'قطعة', en: 'piece' },        name: { ar: 'أقطاب تخطيط القلب', en: 'ECG electrodes' } },
    { id: 'usgel',      cat: 'cons', qty: 9,    min: 6,   cost: 14,   exp: 420, unit: { ar: 'عبوة', en: 'bottle' },       name: { ar: 'جل السونار', en: 'Ultrasound gel' } },
    { id: 'lasergel',   cat: 'cons', qty: 7,    min: 10,  cost: 22,   exp: 45,  unit: { ar: 'عبوة', en: 'tube' },         name: { ar: 'جل تبريد الليزر', en: 'Laser cooling gel' } },
    { id: 'nebmask',    cat: 'cons', qty: 34,   min: 20,  cost: 6,    exp: 700, unit: { ar: 'قناع', en: 'mask' },         name: { ar: 'أقنعة البخار للأطفال', en: 'Paediatric nebuliser masks' } },
    { id: 'salb',       cat: 'med',  qty: 48,   min: 30,  cost: 2.5,  exp: 38,  unit: { ar: 'أمبولة', en: 'nebule' },      name: { ar: 'سالبيوتامول محلول للبخار', en: 'Salbutamol nebules' } },
    { id: 'composite',  cat: 'dent', qty: 14,   min: 8,   cost: 45,   exp: 260, unit: { ar: 'سرنجة', en: 'syringe' },     name: { ar: 'مادة الحشو التجميلي', en: 'Composite resin' } },
    { id: 'para',       cat: 'med',  qty: 220,  min: 100, cost: 0.9,  exp: 380, unit: { ar: 'علبة', en: 'box' },          name: { ar: 'باراسيتامول 500 ملغ', en: 'Paracetamol 500 mg' } },
    { id: 'amox',       cat: 'med',  qty: 64,   min: 60,  cost: 9,    exp: 150, unit: { ar: 'علبة', en: 'box' },          name: { ar: 'أموكسيسيلين 500 ملغ', en: 'Amoxicillin 500 mg' } },
    { id: 'omep',       cat: 'med',  qty: 80,   min: 40,  cost: 7,    exp: 52,  unit: { ar: 'علبة', en: 'box' },          name: { ar: 'أوميبرازول 20 ملغ', en: 'Omeprazole 20 mg' } },
    { id: 'cetir',      cat: 'med',  qty: 95,   min: 40,  cost: 5,    exp: 600, unit: { ar: 'علبة', en: 'box' },          name: { ar: 'سيتريزين 10 ملغ', en: 'Cetirizine 10 mg' } },
    { id: 'chx',        cat: 'dent', qty: 26,   min: 15,  cost: 12,   exp: 330, unit: { ar: 'عبوة', en: 'bottle' },       name: { ar: 'غسول كلورهيكسيدين 0.12%', en: 'Chlorhexidine mouthwash 0.12%' } },
    { id: 'syringe',    cat: 'cons', qty: 380,  min: 150, cost: 0.4,  exp: 900, unit: { ar: 'حقنة', en: 'syringe' },     name: { ar: 'حقن 5 مل', en: 'Syringes 5 ml' } }
  ],
  stockCats: { cons: { ar: 'مستهلكات', en: 'Consumables' }, med: { ar: 'أدوية', en: 'Medicines' }, lab: { ar: 'مختبر', en: 'Lab' }, dent: { ar: 'أسنان', en: 'Dental' } },
  suppliers: { cons: { ar: 'مورد المستلزمات الطبية (مثال)', en: 'Medical supplies vendor (example)' }, med: { ar: 'مستودع الأدوية (مثال)', en: 'Pharma warehouse (example)' }, lab: { ar: 'مورد المختبر (مثال)', en: 'Lab vendor (example)' }, dent: { ar: 'مورد مستلزمات الأسنان (مثال)', en: 'Dental vendor (example)' } },

  // Medicines the doctor can prescribe. freq = usual frequency, days = usual length. The doctor changes both.
  drugs: [
    { id: 'para',  freq: 'prn', days: 3, name: { ar: 'باراسيتامول 500 ملغ أقراص', en: 'Paracetamol 500 mg tablets' } },
    { id: 'ibu',   freq: 'tid', days: 3, name: { ar: 'إيبوبروفين 400 ملغ أقراص (بعد الأكل)', en: 'Ibuprofen 400 mg tablets (after food)' } },
    { id: 'amox',  freq: 'tid', days: 7, name: { ar: 'أموكسيسيلين 500 ملغ كبسولات', en: 'Amoxicillin 500 mg capsules' } },
    { id: 'metf',  freq: 'bid', days: 30, name: { ar: 'ميتفورمين 500 ملغ أقراص', en: 'Metformin 500 mg tablets' } },
    { id: 'amlo',  freq: 'od',  days: 30, name: { ar: 'أملوديبين 5 ملغ أقراص', en: 'Amlodipine 5 mg tablets' } },
    { id: 'omep',  freq: 'od',  days: 14, name: { ar: 'أوميبرازول 20 ملغ قبل الفطور', en: 'Omeprazole 20 mg before breakfast' } },
    { id: 'cetir', freq: 'od',  days: 7, name: { ar: 'سيتريزين 10 ملغ أقراص', en: 'Cetirizine 10 mg tablets' } },
    { id: 'salbi', freq: 'prn', days: 30, name: { ar: 'بخاخ سالبيوتامول 100 ميكروغرام', en: 'Salbutamol inhaler 100 mcg' } },
    { id: 'hydro', freq: 'bid', days: 7, name: { ar: 'كريم هيدروكورتيزون 1%', en: 'Hydrocortisone 1% cream' } },
    { id: 'clind', freq: 'bid', days: 30, name: { ar: 'جل كلينداميسين 1%', en: 'Clindamycin 1% gel' } },
    { id: 'chx',   freq: 'bid', days: 14, name: { ar: 'غسول كلورهيكسيدين 0.12%', en: 'Chlorhexidine 0.12% mouthwash' } }
  ],

  // ICD-10 (WHO) codes for the diagnosis picker
  dx: [
    { code: 'Z00.0', name: { ar: 'فحص طبي عام', en: 'General medical examination' } },
    { code: 'J06.9', name: { ar: 'التهاب حاد في الجهاز التنفسي العلوي', en: 'Acute upper respiratory infection, unspecified' } },
    { code: 'E11.9', name: { ar: 'السكري من النوع الثاني بدون مضاعفات', en: 'Type 2 diabetes mellitus without complications' } },
    { code: 'I10',   name: { ar: 'ارتفاع ضغط الدم الأساسي', en: 'Essential (primary) hypertension' } },
    { code: 'E78.5', name: { ar: 'ارتفاع دهون الدم', en: 'Hyperlipidaemia, unspecified' } },
    { code: 'K21.9', name: { ar: 'ارتجاع المريء بدون التهاب', en: 'Gastro-oesophageal reflux disease without oesophagitis' } },
    { code: 'D50.9', name: { ar: 'فقر الدم بسبب نقص الحديد', en: 'Iron deficiency anaemia, unspecified' } },
    { code: 'H66.9', name: { ar: 'التهاب الأذن الوسطى', en: 'Otitis media, unspecified' } },
    { code: 'J45.9', name: { ar: 'الربو', en: 'Asthma, unspecified' } },
    { code: 'N39.0', name: { ar: 'التهاب المسالك البولية', en: 'Urinary tract infection, site not specified' } },
    { code: 'Z34.9', name: { ar: 'متابعة حمل طبيعي', en: 'Supervision of normal pregnancy, unspecified' } },
    { code: 'L70.0', name: { ar: 'حب الشباب', en: 'Acne vulgaris' } },
    { code: 'L20.9', name: { ar: 'الإكزيما التأتبية', en: 'Atopic dermatitis, unspecified' } },
    { code: 'K02.9', name: { ar: 'تسوس الأسنان', en: 'Dental caries, unspecified' } },
    { code: 'K05.1', name: { ar: 'التهاب اللثة المزمن', en: 'Chronic gingivitis' } }
  ],

  // Insurance companies the complex might work with (examples)
  insurers: [
    { id: 'bupa', share: 0.8, name: { ar: 'بوبا العربية', en: 'Bupa Arabia' } },
    { id: 'taw',  share: 0.8, name: { ar: 'التعاونية', en: 'Tawuniya' } },
    { id: 'medg', share: 0.75, name: { ar: 'ميدغلف', en: 'MedGulf' } },
    { id: 'raj',  share: 0.8, name: { ar: 'الراجحي تكافل', en: 'Al Rajhi Takaful' } }
  ],
  rejectReasons: ['no_approval', 'policy_expired', 'not_covered', 'missing_doc'],

  // Staff accounts (sample names) and what each role sees
  users: [
    { id: 'owner',  role: 'owner',  name: { ar: 'المدير العام', en: 'General manager' } },
    { id: 'muna',   role: 'recep',  branch: 1, name: { ar: 'منى (استقبال)', en: 'Muna (reception)' } },
    { id: 'hind',   role: 'recep',  branch: 2, name: { ar: 'هند (استقبال)', en: 'Hind (reception)' } },
    { id: 'doc',    role: 'doctor', name: { ar: 'الطبيب', en: 'Doctor' } },
    { id: 'acc',    role: 'acct',   name: { ar: 'سامي (محاسب)', en: 'Sami (accounts)' } },
    { id: 'store',  role: 'store',  name: { ar: 'ياسر (مخزون)', en: 'Yasser (stock)' } }
  ],
  roles: {
    owner:  ['owner', 'board', 'doctor', 'patients', 'finance', 'insurance', 'stock', 'auto', 'wa', 'calls', 'reports', 'team'],
    recep:  ['board', 'patients', 'finance', 'wa', 'calls'],
    doctor: ['doctor', 'patients'],
    acct:   ['finance', 'insurance', 'reports'],
    store:  ['stock']
  },

  // What the system does on its own. Each rule can be switched off by the owner.
  rules: ['confirm', 'remind24', 'remind2', 'refill', 'noshow', 'invoice', 'claim', 'stock', 'po', 'expiry', 'rate', 'lowrate', 'follow', 'weekly']
};
