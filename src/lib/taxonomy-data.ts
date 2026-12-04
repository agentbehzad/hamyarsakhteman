// Unified 5-level taxonomy of Hamyar Sakhteman — single source of truth.
// Level 1 = sector (بخش) | Level 2 = branch (شاخه) | Level 3 = category (دسته)
// Level 4 = service/product group (گروه خدمت) | Level 5 = specialty/model (تخصص)
// commissionRate is defined ONLY on level-2 nodes (Toman per successful lead);
// deeper levels inherit from their ancestors.

export type TaxonomyNode = {
  slug: string;
  name: string;
  icon?: string;
  description?: string;
  commissionRate?: number;
  children?: TaxonomyNode[];
};

export const SERVICE_TAXONOMY: TaxonomyNode[] = [
  // ================= 1) ابنیه و ساخت‌وساز =================
  {
    slug: "abnie",
    name: "ابنیه و ساخت‌وساز",
    icon: "Building2",
    description: "اجرای اسکلت، پی‌ریزی، تخریب و ساخت کل ساختمان از صفر تا تحویل",
    children: [
      {
        slug: "sakhtesaz",
        name: "پیمانکار ساخت‌وساز",
        icon: "Building2",
        commissionRate: 300000,
        description: "پیمانکاران ساخت‌وساز؛ از پی‌ریزی تا تحویل کلید",
        children: [
          {
            slug: "sakhtesaz-maskuni",
            name: "ساخت مسکونی",
            icon: "Building2",
            children: [
              {
                slug: "sakhtesaz-esklet-flzi",
                name: "اسکلت فلزی",
                children: [
                  { slug: "joshkari-esklet-flzi", name: "جوشکاری اسکلت فلزی" },
                  { slug: "nasb-saghf-tirche", name: "نصب سقف تیرچه‌بلوک" },
                  { slug: "ejra-saghf-composite", name: "اجرای سقف کامپوزیت" },
                ],
              },
              {
                slug: "sakhtesaz-esklet-betuni",
                name: "اسکلت بتنی",
                children: [
                  { slug: "qalebi-bandi", name: "قالب‌بندی بتن" },
                  { slug: "armatur-bandi", name: "آرماتوربندی و بتن‌ریزی" },
                ],
              },
            ],
          },
          { slug: "sakhtesaz-tejari", name: "ساخت تجاری و اداری", icon: "Building2" },
          { slug: "sakhtesaz-pirizi", name: "پی‌ریزی و گودبرداری", icon: "Tractor" },
        ],
      },
      {
        slug: "nezarat",
        name: "نظارت و مهندسی",
        icon: "ClipboardCheck",
        commissionRate: 250000,
        description: "مهندس ناظر، محاسبات و رابط فنی",
        children: [
          {
            slug: "nezarat-mohandes-nazer",
            name: "مهندس ناظر",
            icon: "ClipboardCheck",
            children: [
              {
                slug: "nazer-marhalei",
                name: "نظارت مرحله‌ای",
                children: [
                  { slug: "nazer-marhale-avval", name: "نظارت مرحله اول" },
                  { slug: "govah-payan-kar", name: "گواهی پایان‌کار" },
                ],
              },
            ],
          },
          { slug: "nezarat-mohasebat", name: "محاسبات و طراحی سازه", icon: "Building2" },
        ],
      },
      {
        slug: "bil-mekaniki",
        name: "بیل مکانیکی و ماشین‌آلات",
        icon: "Tractor",
        commissionRate: 200000,
        description: "اجاره بیل مکانیکی، لودر و گودبرداری",
        children: [
          {
            slug: "bil-ejare",
            name: "اجاره بیل مکانیکی",
            icon: "Tractor",
            children: [
              {
                slug: "bil-anva",
                name: "انواع بیل مکانیکی",
                children: [
                  { slug: "bil-zanjiri", name: "بیل مکانیکی زنجیری" },
                  { slug: "bil-charkh-lastik", name: "بیل مکانیکی چرخ‌لاستیک" },
                ],
              },
            ],
          },
          { slug: "bil-mashinalat", name: "ماشین‌آلات سنگین", icon: "Tractor" },
        ],
      },
      {
        slug: "hamle-nakhale",
        name: "تخریب و حمل نخاله",
        icon: "Truck",
        commissionRate: 150000,
        description: "حمل نخاله و ماشین‌آلات تخریب",
        children: [
          {
            slug: "nakhale-haml",
            name: "حمل نخاله",
            icon: "Truck",
            children: [
              {
                slug: "nakhale-kamyon",
                name: "کامیون و کمپرسی",
                children: [
                  { slug: "khavar-kamprs", name: "خاور کمپرسی" },
                  { slug: "kamyon-kamprs", name: "کامیون کمپرسی" },
                  { slug: "vant-bar", name: "وانت‌بار شهری" },
                ],
              },
            ],
          },
          { slug: "takhrib-sakhteman", name: "تخریب ساختمان", icon: "Hammer" },
        ],
      },
    ],
  },

  // ================= 2) نازک‌کاری و دکوراسیون =================
  {
    slug: "nazokkari",
    name: "نازک‌کاری و دکوراسیون",
    icon: "Paintbrush",
    description: "بازسازی، کاشی، نقاشی، کناف و همه کارهای داخلی ساختمان",
    children: [
      {
        slug: "bazsazi",
        name: "بازسازی",
        icon: "Hammer",
        commissionRate: 250000,
        description: "بازسازی کامل یا جزئی منزل، مغازه و ساختمان اداری",
        children: [
          {
            slug: "bazsazi-manzel",
            name: "بازسازی منزل مسکونی",
            icon: "Hammer",
            children: [
              {
                slug: "bazsazi-ashpazkhane",
                name: "بازسازی آشپزخانه",
                children: [
                  { slug: "bazsazi-kabinet-mdf", name: "کابینت‌سازی MDF" },
                  { slug: "bazsazi-kaf-ashpazkhane", name: "تعویض کف آشپزخانه" },
                  { slug: "bazsazi-nur-ashpazkhane", name: "نورپردازی آشپزخانه" },
                ],
              },
            ],
          },
          { slug: "bazsazi-maghaze", name: "بازسازی مغازه و تجاری", icon: "Building2" },
          { slug: "bazsazi-edari", name: "بازسازی اداری و دفتر", icon: "Box" },
        ],
      },
      {
        slug: "kashi",
        name: "کاشی و سرامیک",
        icon: "LayoutGrid",
        commissionRate: 150000,
        description: "کاشی‌کاری حمام، آشپزخانه و کف‌پوش سرامیک",
        children: [
          { slug: "kashi-hamam-ashpaz", name: "کاشی‌کاری حمام و آشپزخانه", icon: "ShowerHead" },
          {
            slug: "kashi-kaf-porslan",
            name: "کف سرامیک و پرسلان",
            icon: "LayoutGrid",
            children: [
              {
                slug: "kashi-kafsazi",
                name: "کف‌سازی پرسلان",
                children: [
                  { slug: "porslan-60-120", name: "پرسلان ۶۰×۱۲۰" },
                  { slug: "porslan-80-80", name: "پرسلان ۸۰×۸۰" },
                  { slug: "mikro-seman-kaf", name: "میکرو سمان کف" },
                ],
              },
            ],
          },
        ],
      },
      {
        slug: "naghashi",
        name: "نقاشی ساختمان",
        icon: "Paintbrush",
        commissionRate: 100000,
        description: "نقاشی ساختمان، مولتی‌کالر و بافت",
        children: [
          {
            slug: "naghashi-dakheli",
            name: "نقاشی داخلی",
            icon: "Paintbrush",
            children: [
              {
                slug: "naghashi-multicolor",
                name: "مولتی‌کالر و پاتینه",
                children: [
                  { slug: "multicolor-divar", name: "مولتی‌کالر دیوار" },
                  { slug: "patine-baft", name: "پاتینه و بافت" },
                ],
              },
            ],
          },
          { slug: "naghashi-roghi", name: "رنگ روغنی و پلاستیک", icon: "Paintbrush" },
        ],
      },
      {
        slug: "kanaf",
        name: "کناف و گچ‌کاری",
        icon: "PanelTop",
        commissionRate: 120000,
        description: "سقف کناف و دیوارهای دکوراتیو",
        children: [
          {
            slug: "kanaf-saghf",
            name: "سقف کناف",
            icon: "PanelTop",
            children: [
              {
                slug: "kanaf-nur-makhabi",
                name: "نور مخفی کناف",
                children: [
                  { slug: "nur-makhabi-saghf", name: "نور مخفی سقف" },
                  { slug: "nur-makhabi-divar", name: "نور مخفی دیوار" },
                ],
              },
            ],
          },
          { slug: "kanaf-gachkari", name: "گچ‌کاری و سفیدکاری", icon: "Hammer" },
        ],
      },
      {
        slug: "kafpush",
        name: "کف‌پوش و پارکت",
        icon: "Layers",
        commissionRate: 150000,
        description: "اجرای پارکت، لمینت، SPC و موکت ساختمان",
        children: [
          {
            slug: "kafpush-parquet",
            name: "پارکت‌کاری و لمینت‌کاری",
            icon: "Layers",
            children: [
              {
                slug: "kafpush-laminat-kar",
                name: "لمینت‌کاری و پرداخت",
                children: [
                  { slug: "nasb-laminat-kiliki", name: "نصب لمینت کلیکی" },
                  { slug: "rughankari-parquet", name: "روغن‌کاری و پرداخت پارکت" },
                ],
              },
            ],
          },
          { slug: "kafpush-spc-mukat", name: "کف‌پوش SPC و موکت", icon: "Sofa" },
        ],
      },
    ],
  },

  // ================= 3) تأسیسات ساختمان =================
  {
    slug: "tasissat",
    name: "تأسیسات ساختمان",
    icon: "Zap",
    description: "برق، لوله‌کشی، گاز و سیستم گرمایشی و سرمایشی ساختمان",
    children: [
      {
        slug: "bargh",
        name: "برق ساختمان",
        icon: "Zap",
        commissionRate: 120000,
        description: "سیم‌کشی، تابلو برق و برق‌رسانی ساختمان",
        children: [
          {
            slug: "bargh-simkeshi",
            name: "سیم‌کشی ساختمان",
            icon: "Zap",
            children: [
              {
                slug: "simkeshi-anva",
                name: "انواع سیم‌کشی",
                children: [
                  { slug: "simkeshi-tukar", name: "سیم‌کشی توکار" },
                  { slug: "simkeshi-rokar", name: "سیم‌کشی روکار" },
                  { slug: "simkeshi-eslah", name: "اصلاح سیم‌کشی قدیمی" },
                ],
              },
            ],
          },
          { slug: "bargh-tablo", name: "تابلو برق و تجهیزات", icon: "Zap" },
          { slug: "bargh-art", name: "ارت و صاعقه‌گیر", icon: "Zap" },
        ],
      },
      {
        slug: "lulekeshi",
        name: "لوله‌کشی",
        icon: "Droplets",
        commissionRate: 120000,
        description: "تأسیسات آب، فاضلاب و لوله‌کشی ساختمان",
        children: [
          {
            slug: "lulekeshi-ab",
            name: "لوله‌کشی آب",
            icon: "Droplets",
            children: [
              {
                slug: "lule-ab-polimeri",
                name: "لوله‌کشی پلیمری",
                children: [
                  { slug: "nasb-lule-panjlar", name: "لوله‌کشی پنج‌لایه" },
                  { slug: "nasb-lule-propilin", name: "لوله‌کشی پروپیلن" },
                ],
              },
            ],
          },
          { slug: "lulekeshi-fazlab", name: "فاضلاب و هورگیری", icon: "Droplets" },
          { slug: "lulekeshi-shirat", name: "شیرآلات و نشتیابی", icon: "ShowerHead" },
        ],
      },
      {
        slug: "gaz",
        name: "گاز",
        icon: "Flame",
        commissionRate: 100000,
        description: "گازکشی ساختمان، نشتیابی و تجهیزات گاز",
        children: [
          {
            slug: "gaz-keshi",
            name: "گازکشی ساختمان",
            icon: "Flame",
            children: [
              {
                slug: "gaz-keshi-maskuni",
                name: "گازکشی مسکونی",
                children: [
                  { slug: "gaz-keshi-ashpazkhane", name: "گازکشی آشپزخانه" },
                  { slug: "tast-fishar-gaz", name: "تست فشار گاز" },
                ],
              },
            ],
          },
          { slug: "gaz-nashiyabi", name: "نشتیابی و رفع نشتی", icon: "Flame" },
        ],
      },
      {
        slug: "shofaj",
        name: "شوفاژ و پکیج",
        icon: "Thermometer",
        commissionRate: 150000,
        description: "نصب و سرویس شوفاژ، پکیج و رادیاتور",
        children: [
          {
            slug: "shofaj-pakij",
            name: "نصب و سرویس پکیج",
            icon: "Thermometer",
            children: [
              {
                slug: "pakij-nasb-tamir",
                name: "نصب و تعمیر پکیج",
                children: [
                  { slug: "pakij-nasb-divari", name: "نصب پکیج دیواری" },
                  { slug: "pakij-servis-salane", name: "سرویس سالانه پکیج" },
                ],
              },
            ],
          },
          { slug: "shofaj-radiatir", name: "نصب رادیاتور و شوفاژ", icon: "Thermometer" },
          { slug: "shofaj-abgarmkon", name: "آبگرمکن و کولر آبی", icon: "Flame" },
        ],
      },
      {
        slug: "hoshmandsazi",
        name: "هوشمند‌سازی و امنیت",
        icon: "Sparkles",
        commissionRate: 200000,
        description: "خانه هوشمند، دوربین مداربسته و سیستم امنیتی",
        children: [
          {
            slug: "hoshmand-khane",
            name: "خانه هوشمند",
            icon: "Sparkles",
            children: [
              {
                slug: "hoshmand-nur-prde",
                name: "نور و پرده هوشمند",
                children: [
                  { slug: "klid-lamsi-hoshmand", name: "کلید لمسی هوشمند" },
                  { slug: "nur-kontrol-mobail", name: "کنترل نور با موبایل" },
                  { slug: "prde-barghi", name: "پرده برقی" },
                ],
              },
            ],
          },
          {
            slug: "hoshmand-cctv",
            name: "دوربین مداربسته",
            icon: "Sparkles",
            children: [
              {
                slug: "cctv-nasb",
                name: "نصب دوربین مداربسته",
                children: [
                  { slug: "cctv-shabake", name: "دوربین تحت شبکه" },
                  { slug: "cctv-analog", name: "دوربین آنالوگ" },
                ],
              },
            ],
          },
          { slug: "hoshmand-alam-hariq", name: "دزدگیر و اعلام حریق", icon: "Sparkles" },
        ],
      },
    ],
  },

  // ================= 4) نما و محوطه =================
  {
    slug: "nema-mohutse",
    name: "نما و محوطه",
    icon: "Layers",
    description: "اجرای نمای ساختمان، محوطه‌سازی و فضای سبز",
    children: [
      {
        slug: "nema",
        name: "نمای ساختمان",
        icon: "Layers",
        commissionRate: 200000,
        description: "سنگ‌کاری، کامپوزیت و اجرای نمای ساختمان",
        children: [
          {
            slug: "nema-sang",
            name: "نمای سنگ",
            icon: "Layers",
            children: [
              {
                slug: "nema-sangkari",
                name: "سنگ‌کاری نما",
                children: [
                  { slug: "nema-travertin", name: "نمای تراورتن" },
                  { slug: "nema-granit", name: "نمای گرانیت" },
                  { slug: "nema-skup-sang", name: "اسکوپ سنگ نما" },
                ],
              },
            ],
          },
          { slug: "nema-composite", name: "نمای کامپوزیت و شیشه", icon: "Layers" },
        ],
      },
      {
        slug: "mohutse-sazi",
        name: "محوطه‌سازی",
        icon: "TreePine",
        commissionRate: 150000,
        description: "پیاده‌سازی محوطه، سنگ‌فرش و جداول",
        children: [
          {
            slug: "mohutse-sangfarsh",
            name: "سنگ‌فرش و جداول",
            icon: "TreePine",
            children: [
              {
                slug: "mohutse-kaf-sazi",
                name: "کف‌سازی محوطه",
                children: [
                  { slug: "sangfarsh-granit", name: "سنگ‌فرش گرانیت" },
                  { slug: "jadul-guzari", name: "جدول‌گذاری و پاکت" },
                ],
              },
            ],
          },
          { slug: "mohutse-abnama", name: "آبنما، آسفالت و استخر محوطه", icon: "ShowerHead" },
        ],
      },
      {
        slug: "faza-sabz",
        name: "فضای سبز و آبیاری",
        icon: "Leaf",
        commissionRate: 120000,
        description: "طراحی و اجرای فضای سبز و سیستم آبیاری",
        children: [
          {
            slug: "faza-sabz-tarrah",
            name: "طراحی فضای سبز",
            icon: "Leaf",
            children: [
              {
                slug: "faza-sabz-tarrah-manzar",
                name: "طراحی منظر",
                children: [
                  { slug: "tarrah-manzar-vila", name: "طراحی محوطه ویلا" },
                  { slug: "ruf-garden", name: "اجرای روف‌گاردن" },
                ],
              },
            ],
          },
          {
            slug: "faza-sabz-abiyari",
            name: "سیستم آبیاری",
            icon: "Droplets",
            children: [
              {
                slug: "abiyari-qatreh",
                name: "آبیاری قطره‌ای",
                children: [
                  { slug: "abiyari-otomatik", name: "آبیاری قطره‌ای اتوماتیک" },
                  { slug: "abiyari-barani", name: "آبیاری بارانی" },
                ],
              },
            ],
          },
          { slug: "faza-sabz-giah", name: "کاشت چمن و آلاچیق چوبی", icon: "Fence" },
        ],
      },
    ],
  },

  // ================= 5) بازشوها و تجهیزات =================
  {
    slug: "bazshu-tajhiz",
    name: "بازشوها و تجهیزات",
    icon: "DoorOpen",
    description: "درب و پنجره، آسانسور، نورپردازی و تجهیزات داخلی ساختمان",
    children: [
      {
        slug: "asansor",
        name: "آسانسور",
        icon: "ArrowDownUp",
        commissionRate: 300000,
        description: "نصب، سرویس و بازسازی آسانسور",
        children: [
          {
            slug: "asansor-nasb",
            name: "نصب آسانسور",
            icon: "ArrowDownUp",
            children: [
              {
                slug: "asansor-kasheshi",
                name: "آسانسور کششی",
                children: [
                  { slug: "asansor-motor-khane", name: "آسانسور با موتورخانه" },
                  { slug: "asansor-bidun-motor", name: "آسانسور بدون موتورخانه" },
                ],
              },
            ],
          },
          { slug: "asansor-servis-bazsazi", name: "سرویس و بازسازی آسانسور", icon: "ArrowDownUp" },
        ],
      },
      {
        slug: "darb-panjere",
        name: "درب و پنجره",
        icon: "DoorOpen",
        commissionRate: 150000,
        description: "نصب و ساخت درب و پنجره UPVC، آهنی و چوبی",
        children: [
          {
            slug: "darb-upvc",
            name: "پنجره و درب UPVC",
            icon: "DoorOpen",
            children: [
              {
                slug: "upvc-nasb",
                name: "نصب UPVC",
                children: [
                  { slug: "upvc-panjre-dubande", name: "پنجره UPVC دوجداره" },
                  { slug: "upvc-darb-kashishi", name: "درب UPVC کشویی" },
                ],
              },
            ],
          },
          { slug: "darb-ahani", name: "درب آهنی و ریلی", icon: "DoorOpen" },
          { slug: "darb-chubi", name: "درب چوبی و پنجره آلومینیومی", icon: "DoorOpen" },
        ],
      },
      {
        slug: "nurpardazi",
        name: "نورپردازی",
        icon: "Lightbulb",
        commissionRate: 120000,
        description: "نورپردازی داخلی، مخفی و نمای ساختمان",
        children: [
          {
            slug: "nurpardazi-dakheli",
            name: "نورپردازی داخلی",
            icon: "Lightbulb",
            children: [
              {
                slug: "nurpardazi-led",
                name: "روشنایی LED",
                children: [
                  { slug: "nur-khatti-panl", name: "نور خطی و پنل" },
                  { slug: "spat-halujin", name: "اسپات و هالوژن" },
                ],
              },
            ],
          },
          { slug: "nurpardazi-dekoratif", name: "نورپردازی دکوراتیو و نما", icon: "Lamp" },
        ],
      },
      {
        slug: "kabinet",
        name: "کابینت و فضای داخلی",
        icon: "Box",
        commissionRate: 180000,
        description: "طراحی و ساخت کابینت MDF، های‌گلاس و وکیوم",
        children: [
          {
            slug: "kabinet-ashpazkhane",
            name: "کابینت آشپزخانه",
            icon: "Box",
            children: [
              {
                slug: "kabinet-saz",
                name: "کابینت‌سازی سفارشی",
                children: [
                  { slug: "kabinet-higlass", name: "کابینت‌سازی های‌گلاس" },
                  { slug: "kabinet-vakium", name: "کابینت‌سازی وکیوم" },
                  { slug: "safhe-kabinet-korin", name: "صفحه کابینت کورین" },
                ],
              },
            ],
          },
          { slug: "kabinet-otaghkhab", name: "کمد و اتاق خواب", icon: "Sofa" },
        ],
      },
    ],
  },
];

export const MATERIAL_TAXONOMY: TaxonomyNode[] = [
  // ================= 6) مصالح پایه و سازه‌ای =================
  {
    slug: "mosale-paye",
    name: "مصالح پایه و سازه‌ای",
    icon: "Package",
    description: "سیمان، گچ، آجر، بلوک، آهن‌آلات و سنگ‌دانه",
    children: [
      {
        slug: "mavad-omumi",
        name: "مصالح عمومی",
        icon: "Package",
        commissionRate: 150000,
        description: "فروشندگان مصالح عمومی ساختمان",
        children: [
          {
            slug: "mavad-abzar",
            name: "ابزار و یراق‌آلات",
            icon: "Wrench",
            children: [
              {
                slug: "abzar-dasti-barqi",
                name: "ابزار دستی و برقی",
                children: [
                  { slug: "mat-o-almase", name: "مته و الماسه" },
                  { slug: "dril-pichgushti", name: "دریل و پیچ‌گوشتی" },
                  { slug: "achar-anbardest", name: "آچار و انبردست" },
                ],
              },
            ],
          },
          { slug: "mavad-malat", name: "ملات و چسب آماده", icon: "Package" },
          { slug: "mavad-haml", name: "ارسال و تحویل مصالح", icon: "Truck" },
        ],
      },
      {
        slug: "seman-o-gach",
        name: "سیمان و گچ",
        icon: "PackageCheck",
        commissionRate: 100000,
        description: "سیمان، گچ و مواد پایه ساختمان",
        children: [
          {
            slug: "seman-anva",
            name: "انواع سیمان",
            icon: "PackageCheck",
            children: [
              {
                slug: "seman-kishei",
                name: "سیمان کیسه‌ای و فله",
                children: [
                  { slug: "seman-tip-2", name: "سیمان تیپ ۲" },
                  { slug: "seman-sefid", name: "سیمان سفید" },
                  { slug: "seman-puzulani", name: "سیمان پوزولانی" },
                ],
              },
            ],
          },
          {
            slug: "gach-anva",
            name: "انواع گچ",
            icon: "PackageCheck",
            children: [
              {
                slug: "gach-karbari",
                name: "گچ‌های کاربردی",
                children: [
                  { slug: "gach-sefidkari", name: "گچ سفیدکاری" },
                  { slug: "gach-mikronize", name: "گچ میکرونیزه" },
                ],
              },
            ],
          },
        ],
      },
      {
        slug: "ajor-o-buluk",
        name: "آجر و بلوک",
        icon: "Boxes",
        commissionRate: 100000,
        description: "آجر، بلوک سفالی و سیفونی",
        children: [
          {
            slug: "ajor-anva",
            name: "انواع آجر",
            icon: "Boxes",
            children: [
              {
                slug: "ajor-sifali",
                name: "آجر سفالی و سیفونی",
                children: [
                  { slug: "ajor-nasuz", name: "آجر نسوز" },
                  { slug: "ajor-nema", name: "آجر نما" },
                  { slug: "ajor-sifuni", name: "آجر سیفونی" },
                ],
              },
            ],
          },
          { slug: "buluk-anva", name: "انواع بلوک و هبلکس", icon: "Boxes" },
        ],
      },
      {
        slug: "maseh-o-sang",
        name: "ماسه و شن",
        icon: "Mountain",
        commissionRate: 100000,
        description: "ماسه، شن، سنگ‌دانه و بتن آماده",
        children: [
          {
            slug: "maseh-shen",
            name: "ماسه، شن و باریک‌باد",
            icon: "Mountain",
            children: [
              {
                slug: "maseh-shen-anva",
                name: "انواع ماسه و شن",
                children: [
                  { slug: "maseh-shoste", name: "ماسه شسته" },
                  { slug: "shen-badami", name: "شن بادامی" },
                  { slug: "maseh-sangi", name: "ماسه‌سنگی" },
                ],
              },
            ],
          },
          { slug: "betun-amade", name: "بتن آماده و سنگ‌دانه", icon: "Mountain" },
        ],
      },
      {
        slug: "ahanalat",
        name: "آهن‌آلات و فولاد",
        icon: "Wrench",
        commissionRate: 100000,
        description: "میلگرد، تیرآهن، قوطی و ورق فلزی",
        children: [
          {
            slug: "ahanalat-milgard",
            name: "میلگرد و فولاد ساختمانی",
            icon: "Wrench",
            children: [
              {
                slug: "milgard-ajdar",
                name: "میلگرد آجدار",
                children: [
                  { slug: "milgard-a2", name: "میلگرد A2" },
                  { slug: "milgard-a3", name: "میلگرد A3" },
                  { slug: "milgard-a4", name: "میلگرد A4" },
                ],
              },
            ],
          },
          {
            slug: "ahanalat-tirahen",
            name: "تیرآهن و پروفیل",
            icon: "Wrench",
            children: [
              {
                slug: "tirahen-quti",
                name: "تیرآهن و قوطی",
                children: [
                  { slug: "tirahen-ipe", name: "تیرآهن IPE" },
                  { slug: "quti-galvani", name: "قوطی گالوانیزه" },
                ],
              },
            ],
          },
          { slug: "ahanalat-varg", name: "ورق و سیلو", icon: "Wrench" },
        ],
      },
    ],
  },

  // ================= 7) مصالح نازک‌کاری و دکوراسیون =================
  {
    slug: "mosale-nazok",
    name: "مصالح نازک‌کاری و دکوراسیون",
    icon: "LayoutGrid",
    description: "کاشی، سنگ، رنگ و کف‌پوش برای مراحل پایانی ساختمان",
    children: [
      {
        slug: "kashi-masale",
        name: "کاشی و سرامیک",
        icon: "LayoutGrid",
        commissionRate: 120000,
        description: "کاشی کف و دیوار، سرامیک و پرسلان",
        children: [
          {
            slug: "kashi-masale-kaf",
            name: "کاشی و سرامیک کف",
            icon: "LayoutGrid",
            children: [
              {
                slug: "kashi-masale-porslan",
                name: "پرسلان و سرامیک",
                children: [
                  { slug: "porslan-mat", name: "پرسلان مات" },
                  { slug: "aslabe-porslan", name: "اسلب پرسلان" },
                  { slug: "seramik-30-30", name: "سرامیک ۳۰×۳۰" },
                ],
              },
            ],
          },
          { slug: "kashi-masale-divar", name: "کاشی دیوار و حلبی", icon: "LayoutGrid" },
        ],
      },
      {
        slug: "sang-masale",
        name: "سنگ ساختمانی",
        icon: "Mountain",
        commissionRate: 120000,
        description: "تراورتن، مرمریت، گرانیت و گابرو",
        children: [
          {
            slug: "sang-masale-travertin",
            name: "تراورتن و سنگ نما",
            icon: "Mountain",
            children: [
              {
                slug: "travertin-anva",
                name: "انواع تراورتن",
                children: [
                  { slug: "travertin-dare-bokhari", name: "تراورتن دره‌بخاری" },
                  { slug: "travertin-haj-abad", name: "تراورتن حاج‌آباد" },
                ],
              },
            ],
          },
          { slug: "sang-masale-marmaryt", name: "مرمریت، گرانیت و آنتیک", icon: "Mountain" },
        ],
      },
      {
        slug: "rang-masale",
        name: "رنگ و پوشش",
        icon: "Paintbrush",
        commissionRate: 80000,
        description: "رنگ ساختمان، بتونه و مواد عایق",
        children: [
          {
            slug: "rang-masale-dakheli",
            name: "رنگ داخلی و پلاستیک",
            icon: "Paintbrush",
            children: [
              {
                slug: "rang-plastik-anva",
                name: "رنگ پلاستیک و اکریلیک",
                children: [
                  { slug: "rang-plastik-sefid", name: "رنگ پلاستیک سفید" },
                  { slug: "rang-akrilik", name: "رنگ اکریلیک" },
                ],
              },
            ],
          },
          { slug: "rang-masale-izugam", name: "رنگ صنعتی، عایق و ایزوگام", icon: "PackageOpen" },
        ],
      },
      {
        slug: "chub-masale",
        name: "چوب و کف‌پوش",
        icon: "Boxes",
        commissionRate: 100000,
        description: "پارکت، لمینت، MDF و ترمووود",
        children: [
          {
            slug: "chub-masale-laminat",
            name: "لمینت و پارکت",
            icon: "Boxes",
            children: [
              {
                slug: "laminat-anva",
                name: "انواع لمینت",
                children: [
                  { slug: "laminat-8-mil", name: "لمینت ۸ میل" },
                  { slug: "laminat-12-mil", name: "لمینت ۱۲ میل" },
                  { slug: "parquet-se-laje", name: "پارکت سه‌لایه" },
                ],
              },
            ],
          },
          { slug: "chub-masale-termovud", name: "ترمووود، MDF و نئوپان", icon: "Boxes" },
        ],
      },
    ],
  },

  // ================= 8) تجهیزات تأسیساتی =================
  {
    slug: "tajhiz-tasissat",
    name: "تجهیزات تأسیساتی",
    icon: "Cable",
    description: "لوله و اتصالات، سیم و کابل و تجهیزات گرمایشی",
    children: [
      {
        slug: "lule-jirag",
        name: "لوله و اتصالات",
        icon: "Cable",
        commissionRate: 80000,
        description: "لوله پروپیلن، پنج‌لایه، پلی‌اتیلن و اتصالات",
        children: [
          {
            slug: "lule-jirag-polimeri",
            name: "لوله‌های پلیمری",
            icon: "Cable",
            children: [
              {
                slug: "lule-panjlar-masale",
                name: "لوله پنج‌لایه و پروپیلن",
                children: [
                  { slug: "lule-panjlar-16", name: "لوله پنج‌لایه سایز ۱۶" },
                  { slug: "lule-propilin", name: "لوله پروپیلن" },
                  { slug: "atsalat-panjlar", name: "اتصالات پنج‌لایه" },
                ],
              },
            ],
          },
          { slug: "lule-jirag-flzi", name: "لوله گالوانیزه و فاضلابی", icon: "Cable" },
        ],
      },
      {
        slug: "sim-o-kabel",
        name: "سیم و کابل",
        icon: "Cable",
        commissionRate: 80000,
        description: "سیم و کابل برق ساختمان به انواع رشته",
        children: [
          {
            slug: "sim-anva",
            name: "انواع سیم برق",
            icon: "Cable",
            children: [
              {
                slug: "sim-afshan-maftuli",
                name: "سیم افشان و مفتولی",
                children: [
                  { slug: "sim-afshan-15", name: "سیم افشان ۱.۵" },
                  { slug: "sim-afshan-25", name: "سیم افشان ۲.۵" },
                  { slug: "sim-maftuli", name: "سیم مفتولی" },
                ],
              },
            ],
          },
          { slug: "kabel-anva", name: "کابل شبکه و جفت‌دار", icon: "Cable" },
        ],
      },
      {
        slug: "garmayeshi-masale",
        name: "تجهیزات گرمایشی و سرمایشی",
        icon: "Thermometer",
        commissionRate: 120000,
        description: "رادیاتور، پکیج، کولر و آبگرمکن",
        children: [
          {
            slug: "garmayeshi-radiatir",
            name: "رادیاتور و شوفاژ",
            icon: "Thermometer",
            children: [
              {
                slug: "radiatir-anva",
                name: "انواع رادیاتور",
                children: [
                  { slug: "radiatir-paneli", name: "رادیاتور پنلی" },
                  { slug: "radiatir-aluminiumi", name: "رادیاتور آلومینیومی" },
                  { slug: "radiatir-huile", name: "رادیاتور حوله‌خشک‌کن" },
                ],
              },
            ],
          },
          { slug: "garmayeshi-pakij-kooler", name: "پکیج، آبگرمکن و کولر گازی", icon: "Flame" },
        ],
      },
    ],
  },
];
