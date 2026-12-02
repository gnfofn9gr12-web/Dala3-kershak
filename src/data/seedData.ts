import type {
  AboutContent,
  Category,
  CustomerReview,
  Offer,
  Product,
  RestaurantSettings,
} from '../types/restaurant';

export const BRAND_ASSETS = {
  logoEmblem: '/src/assets/images/dalaa_chef_emblem_1795796432371.jpg',
  heroChefMascot: '/src/assets/images/hero_chef_mascot_1795796434027.jpg',
  dishShawarma: '/src/assets/images/dish_shawarma_syrian_1795796437878.jpg',
  dishKebda: '/src/assets/images/dish_kebda_alexandrian_1795796438662.jpg',
  dishHawawshi: '/src/assets/images/dish_hawawshi_baladi_1795796439369.jpg',
  dishTagine: '/src/assets/images/dish_tagine_popular_1795796440799.jpg',
  dishKoftaKebab: '/src/assets/images/dish_kofta_kebab_1795796440498.jpg',
  dishFriesSauces: '/src/assets/images/dish_fries_sauces_1795796442897.jpg',
  dishDrinksCafe: '/src/assets/images/dish_drinks_cafe_1795796443661.jpg',
  shopSignboard: '/assets/aistudio/IMG_20261127_020127_169_bbf04b0d.jpg',
  printedMenu: '/assets/aistudio/IMG_20261127_020128_107_cd6bc4dc.jpg',
  yumSticker: '/assets/aistudio/IMG_20261127_020127_253_0899f3a0.jpg',
} as const;

export const REMOVED_GRILL_CATEGORY_IDS = ['cat-grills'] as const;

export const REMOVED_GRILL_PRODUCT_IDS = [
  'prod-kebab',
  'prod-shish-tawook',
  'prod-grilled-kofta',
  'prod-mixed-grill',
] as const;

export const REMOVED_GRILL_OFFER_IDS = ['offer-family-grill'] as const;

// Only كبدة، مخ، كفتة، وحواوشي start available by default; admin can toggle any product at any time.
export const CORE_AVAILABLE_PRODUCT_IDS: readonly string[] = [
  'prod-kebda-eskandarani',
  'prod-mokh',
  'prod-kofta-sandwich',
  'prod-hawawshi-dalaa',
  'prod-syrian-kebda-combo',
  'prod-syrian-kofta-combo',
  'prod-syrian-mokh-combo',
];

// Settings populated strictly from the uploaded Dalaa Kershak signboard and user link;
// deliveryFee and workingHours remain configurable placeholders until set by admin.
export const INITIAL_SETTINGS: RestaurantSettings = {
  brandName: 'دلع كرشك',
  slogan: 'أكل شعبي بطعم مختلف',
  managerName: 'حسن مكرم — أبو عبيدة',
  whatsappNumber: '01027996881',
  phoneNumber: '01101066811',
  walletNumber: '01090488448',
  address: 'الوادي الجديد - الخارجة - ش النبوي المهندس - سور نقابة المعلمين',
  mapsUrl: 'https://maps.app.goo.gl/inu67kEkuoWxtHxP6',
  deliveryFee: null,
  workingHours: '',
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
};

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-popular',
    slug: 'popular',
    name: 'مأكولات شعبية',
    tagline: 'كبدة إسكندراني، مخ مقلي، كفتة بلدي، وحواوشي دلع كرشك بطعم زمان',
    image: BRAND_ASSETS.dishKebda,
    sortOrder: 1,
  },
  {
    id: 'cat-syrian',
    slug: 'syrian',
    name: 'ركن سوري',
    tagline: 'سوري أصيل بطعم مميز مع التومية والبطاطس',
    image: BRAND_ASSETS.dishShawarma,
    sortOrder: 2,
  },
  {
    id: 'cat-extras',
    slug: 'extras',
    name: 'إضافات',
    tagline: 'صوصات وإضافات تكمّل الطعم الأصيل',
    image: BRAND_ASSETS.dishFriesSauces,
    sortOrder: 3,
  },
  {
    id: 'cat-drinks',
    slug: 'drinks',
    name: 'مشروبات',
    tagline: 'مشروبات الكافية الساخنة والباردة على مزاجك',
    image: BRAND_ASSETS.dishDrinksCafe,
    sortOrder: 4,
  },
];

// All item prices come directly from the uploaded Dalaa Kershak menu & visual design references.
// Only كبدة، مخ، كفتة، حواوشي are available by default; admin can toggle any item's availability live.
export const INITIAL_PRODUCTS: Product[] = [
  // مأكولات شعبية (exact prices & بلدي / فينو / طلبات variants)
  {
    id: 'prod-kebda-eskandarani',
    categoryId: 'cat-popular',
    name: 'كبدة إسكندراني',
    description:
      'كبدة طازجة مطهوة بالفلفل الأخضر والثوم والكمون والليمون — اختار بلدي أو فينو أو طلب.',
    price: 30,
    variants: [
      { id: 'baladi', label: 'عيش بلدي', price: 30 },
      { id: 'fino', label: 'عيش فينو', price: 20 },
      { id: 'plate', label: 'طلب كامل', price: 75 },
    ],
    image: BRAND_ASSETS.dishKebda,
    isBestSeller: true,
    isAvailable: true,
  },
  {
    id: 'prod-hawawshi-dalaa',
    categoryId: 'cat-popular',
    name: 'حواوشي دلع كرشك',
    description:
      'رغيف حواوشي بلدي مقرمش محشي لحم بلدي متبل بخلطة دلع كرشك مع ميكس جبن سايحة.',
    price: 50,
    variants: [
      { id: 'dalaa', label: 'حواوشي دلع كرشك', price: 50 },
      { id: 'mix', label: 'حواوشي ميكس', price: 40 },
      { id: 'regular', label: 'حواوشي عادي', price: 25 },
    ],
    image: BRAND_ASSETS.dishHawawshi,
    isBestSeller: true,
    isAvailable: true,
  },
  {
    id: 'prod-kofta-sandwich',
    categoryId: 'cat-popular',
    name: 'كفتة بلدي وفينو',
    description: 'ساندوتش أو طلب كفتة بلدي طازجة مع الطحينة والسلطة الخضراء.',
    price: 35,
    variants: [
      { id: 'baladi', label: 'عيش بلدي', price: 35 },
      { id: 'fino', label: 'عيش فينو', price: 30 },
      { id: 'plate', label: 'طلب كامل', price: 80 },
    ],
    image: BRAND_ASSETS.dishKoftaKebab,
    isBestSeller: true,
    isAvailable: true,
  },
  {
    id: 'prod-mokh',
    categoryId: 'cat-popular',
    name: 'مخ مقلي',
    description: 'مخ طازج متبل بالردة والتوابل ومقلي حتى القرمشة مع طحينة وليمون.',
    price: 75,
    variants: [
      { id: 'baladi', label: 'عيش بلدي', price: 75 },
      { id: 'fino', label: 'عيش فينو', price: 40 },
      { id: 'plate', label: 'طلب كامل', price: 200 },
    ],
    image: BRAND_ASSETS.dishKebda,
    isBestSeller: true,
    isAvailable: true,
  },
  {
    id: 'prod-sogoq-sharqi',
    categoryId: 'cat-popular',
    name: 'سجق شرقي بالصلصة',
    description:
      'سجق بلدي متشوح مع صلصة الطماطم الحرشة والفلفل الألوان والتوابل المصرية.',
    price: 35,
    variants: [
      { id: 'baladi', label: 'عيش بلدي', price: 35 },
      { id: 'fino', label: 'عيش فينو', price: 25 },
      { id: 'plate', label: 'طلب كامل', price: 80 },
    ],
    image: BRAND_ASSETS.dishKebda,
    isAvailable: false,
  },
  {
    id: 'prod-boftek',
    categoryId: 'cat-popular',
    name: 'بوفتيك',
    description:
      'شرائح لحم بوفتيك متبلة ومقلية باللون الذهبي المقرمش — بلدي أو فينو أو طلب.',
    price: 60,
    variants: [
      { id: 'baladi', label: 'عيش بلدي', price: 60 },
      { id: 'fino', label: 'عيش فينو', price: 35 },
      { id: 'plate', label: 'طلب كامل', price: 150 },
    ],
    image: BRAND_ASSETS.dishHawawshi,
    isAvailable: false,
  },
  {
    id: 'prod-pane',
    categoryId: 'cat-popular',
    name: 'بانية فراخ',
    description: 'صدور فراخ بانية متبلة ومقرمشة تقدم ساخنة — بلدي أو فينو أو طلب.',
    price: 60,
    variants: [
      { id: 'baladi', label: 'عيش بلدي', price: 60 },
      { id: 'fino', label: 'عيش فينو', price: 35 },
      { id: 'plate', label: 'طلب كامل', price: 150 },
    ],
    image: BRAND_ASSETS.dishShawarma,
    isAvailable: false,
  },
  {
    id: 'prod-shawarma-baladi',
    categoryId: 'cat-popular',
    name: 'شاورما فراخ بلدي وفينو',
    description: 'شاورما فراخ متبلة على الجريل بخلطة البيت مع صوص الطحينة أو التومية.',
    price: 50,
    variants: [
      { id: 'baladi', label: 'عيش بلدي', price: 50 },
      { id: 'fino', label: 'عيش فينو', price: 30 },
      { id: 'plate', label: 'طلب كامل', price: 150 },
    ],
    image: BRAND_ASSETS.dishShawarma,
    isAvailable: false,
  },
  {
    id: 'prod-meat-tagine',
    categoryId: 'cat-popular',
    name: 'طاجن لحمة بالبصل والفلفل',
    description: 'طاجن فخار مصري أصيل باللحم الطري والصلصة المتسبكة على نار هادئة.',
    price: 85,
    image: BRAND_ASSETS.dishTagine,
    isBestSeller: false,
    isAvailable: false,
  },
  {
    id: 'prod-potatoes',
    categoryId: 'cat-popular',
    name: 'بطاطس محمرة',
    description: 'بطاطس ذهبية مقرمشة ساخنة — متوفرة في عيش بلدي أو فينو أو طلب.',
    price: 20,
    variants: [
      { id: 'baladi', label: 'عيش بلدي', price: 20 },
      { id: 'fino', label: 'عيش فينو', price: 15 },
      { id: 'plate', label: 'طلب بطاطس', price: 25 },
    ],
    image: BRAND_ASSETS.dishFriesSauces,
    isAvailable: false,
  },

  // ركن سوري
  {
    id: 'prod-syrian-kebda-combo',
    categoryId: 'cat-syrian',
    name: 'كومبو كبدة سوري',
    description: 'كبدة إسكندراني حرشة داخل خبز الصاج السوري المحمص مع بطاطس وتومية.',
    price: 75,
    image: BRAND_ASSETS.dishShawarma,
    isBestSeller: true,
    isAvailable: true,
  },
  {
    id: 'prod-syrian-kofta-combo',
    categoryId: 'cat-syrian',
    name: 'كومبو كفتة سوري',
    description: 'أصابع كفتة متبلة في خبز سوري محمص مع بطاطس وصوص طحينة وتومية.',
    price: 75,
    image: BRAND_ASSETS.dishShawarma,
    isBestSeller: true,
    isAvailable: true,
  },
  {
    id: 'prod-syrian-mokh-combo',
    categoryId: 'cat-syrian',
    name: 'كومبو مخ سوري',
    description: 'مخ مقلي مقرمش بخلطة دلع كرشك في خبز سوري مع بطاطس وتومية.',
    price: 120,
    image: BRAND_ASSETS.dishShawarma,
    isBestSeller: true,
    isAvailable: true,
  },
  {
    id: 'prod-syrian-shawarma-combo',
    categoryId: 'cat-syrian',
    name: 'كومبو شاورما فراخ سوري',
    description: 'ساندوتش شاورما فراخ سوري محمص مع التومية والمخلل وبطاطس محمرة مقرمشة.',
    price: 100,
    image: BRAND_ASSETS.dishShawarma,
    isBestSeller: false,
    isAvailable: false,
  },
  {
    id: 'prod-syrian-sogoq-combo',
    categoryId: 'cat-syrian',
    name: 'كومبو سجق سوري',
    description: 'سجق شرقي بالصلصة والتوابل داخل ساندوتش سوري ساخن مع بطاطس محمرة.',
    price: 75,
    image: BRAND_ASSETS.dishShawarma,
    isAvailable: false,
  },
  {
    id: 'prod-syrian-pane-combo',
    categoryId: 'cat-syrian',
    name: 'كومبو بانية فراخ سوري',
    description: 'قطع بانية فراخ مقرمشة داخل خبز سوري مع التومية وبطاطس مقرمشة.',
    price: 100,
    image: BRAND_ASSETS.dishShawarma,
    isAvailable: false,
  },
  {
    id: 'prod-syrian-mix-combo',
    categoryId: 'cat-syrian',
    name: 'كومبو ميكس سوري',
    description: 'توليفة ميكس لحوم وفراخ في خبز صاج سوري محمص مع التومية والبطاطس.',
    price: 100,
    image: BRAND_ASSETS.dishShawarma,
    isAvailable: false,
  },
  {
    id: 'prod-syrian-fries-combo',
    categoryId: 'cat-syrian',
    name: 'كومبو بطاطس سوري',
    description: 'ساندوتش بطاطس سوري غني بالتومية والمخلل ومشوح على الجريل.',
    price: 50,
    image: BRAND_ASSETS.dishFriesSauces,
    isAvailable: false,
  },
  {
    id: 'prod-shawarma-meal',
    categoryId: 'cat-syrian',
    name: 'وجبة شاورما عربي',
    description: 'قطع شاورما سوري مقطعة مع بطاطس محمرة وتومية ومخلل سوري.',
    price: 150,
    image: BRAND_ASSETS.dishShawarma,
    isAvailable: false,
  },

  // إضافات
  {
    id: 'prod-extra-tahina',
    categoryId: 'cat-extras',
    name: 'طحينة بلدي',
    description: 'سلطة طحينة بالسمسم والكمون والخل والثوم الطازج (السعر قابل للتعديل من الإدارة).',
    price: null,
    image: BRAND_ASSETS.dishFriesSauces,
    isAvailable: false,
  },
  {
    id: 'prod-extra-toumeya',
    categoryId: 'cat-extras',
    name: 'تومية سوري',
    description: 'صوص تومية سوري كريمي غني مثالي مع السندوتشات والبطاطس.',
    price: null,
    image: BRAND_ASSETS.dishFriesSauces,
    isAvailable: false,
  },
  {
    id: 'prod-extra-green-salad',
    categoryId: 'cat-extras',
    name: 'سلطة خضراء بلدي',
    description: 'سلطة خضراء طازجة بالتتبيلة البلدي والليمون.',
    price: null,
    image: BRAND_ASSETS.dishFriesSauces,
    isAvailable: false,
  },
  {
    id: 'prod-extra-cheddar-sauce',
    categoryId: 'cat-extras',
    name: 'صوص شيدر سايح',
    description: 'صوص جبنة شيدر دافئ وكريمي لإضافة نكهة مميزة لساندوتشك.',
    price: null,
    image: BRAND_ASSETS.dishFriesSauces,
    isAvailable: false,
  },
  {
    id: 'prod-extra-bbq',
    categoryId: 'cat-extras',
    name: 'صوص باربيكيو مدخن',
    description: 'صوص باربيكيو مدخن غني يضيف نكهة مميزة للسندوتشات.',
    price: null,
    image: BRAND_ASSETS.dishFriesSauces,
    isAvailable: false,
  },
  {
    id: 'prod-extra-cheese-mix',
    categoryId: 'cat-extras',
    name: 'إضافة جبن (رومي / شيدر / موتزاريلا)',
    description: 'اختر إضافة الجبنة المفضلة لك داخل الساندوتش أو الحواوشي.',
    price: null,
    image: BRAND_ASSETS.dishFriesSauces,
    isAvailable: false,
  },

  // مشروبات
  {
    id: 'prod-drink-tea',
    categoryId: 'cat-drinks',
    name: 'شاي',
    description: 'شاي مصري مظبوط بالنعناع الطازج أو سادة.',
    price: 10,
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-turkish-coffee',
    categoryId: 'cat-drinks',
    name: 'قهوة تركي',
    description: 'قهوة تركي بوش تقيل على مزاجك (سادة، مظبوط، زيادة).',
    price: 20,
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-french-coffee',
    categoryId: 'cat-drinks',
    name: 'قهوة فرنساوي',
    description: 'قهوة فرنساوي باللبن الكريمي والمذاق الناعم.',
    price: 30,
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-nescafe-black',
    categoryId: 'cat-drinks',
    name: 'نسكافيه بلاك',
    description: 'نسكافيه بلاك ساخن بنكهة غنية ومنعشة.',
    price: 20,
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-nescafe-3in1',
    categoryId: 'cat-drinks',
    name: 'نسكافيه 3×1',
    description: 'كوب نسكافيه 3×1 دافئ وسريع التحضير.',
    price: 25,
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-coffee-mix',
    categoryId: 'cat-drinks',
    name: 'كوفي ميكس',
    description: 'كوفي ميكس ساخن ومظبوط (عادي 25 ج.م أو باللبن 30 ج.م).',
    price: 25,
    variants: [
      { id: 'regular', label: 'كوفي ميكس عادي', price: 25 },
      { id: 'milk', label: 'كوفي ميكس باللبن', price: 30 },
    ],
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-nescafe-milk',
    categoryId: 'cat-drinks',
    name: 'نسكافيه باللبن',
    description: 'نسكافيه غني بالحليب الدافئ والفوم الناعم.',
    price: 30,
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-cappuccino',
    categoryId: 'cat-drinks',
    name: 'كابتشينو',
    description: 'كابتشينو بفوم غني (كلاسيك 30 ج.م أو باللبن 35 ج.م).',
    price: 30,
    variants: [
      { id: 'classic', label: 'كابتشينو', price: 30 },
      { id: 'milk', label: 'كابتشينو باللبن', price: 35 },
    ],
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-hot-chocolate',
    categoryId: 'cat-drinks',
    name: 'هوت شوكليت',
    description: 'شوكولاتة ساخنة غنية وكريمية مع مارشميلو.',
    price: 40,
    image: BRAND_ASSETS.dishDrinksCafe,
    isAvailable: false,
  },
  {
    id: 'prod-drink-oreo-milk',
    categoryId: 'cat-drinks',
    name: 'أوريو ميلك',
    description: 'ميلك شيك أوريو بارد ومثلج بالكريمة وقطع الأوريو.',
    price: 40,
    image: BRAND_ASSETS.dishDrinksCafe,
    isBestSeller: false,
    isAvailable: false,
  },
];

export const INITIAL_OFFERS: Offer[] = [];

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    customerName: 'كريم عبد الرحمن',
    area: 'الخارجة — حي الزهور',
    orderedItem: 'كفتة بلدي ومخ مقلي',
    rating: 5,
    comment:
      'الكفتة البلدي والمخ المقلي طعمهم تحفة والتتبيلة مظبوطة جداً، الأكل وصلني سخن والتغليف نظيف ومحكم. فعلاً أكل شعبي بطعم مختلف.',
    createdAt: '2026-11-20T18:30:00.000Z',
  },
  {
    id: 'rev-2',
    customerName: 'سارة محمود',
    area: 'الخارجة — شارع النبوي المهندس',
    orderedItem: 'كومبو كبدة وكفتة سوري',
    rating: 5,
    comment:
      'الركن السوري ممتاز جداً خصوصاً كومبو الكبدة والكفتة مع التومية والعيش المحمص المقرمش، والمنيو على الموقع منظم والأسعار واضحة جداً.',
    createdAt: '2026-11-22T20:15:00.000Z',
  },
  {
    id: 'rev-3',
    customerName: 'محمود السيد',
    area: 'الخارجة — البساتين',
    orderedItem: 'كبدة إسكندراني وحواوشي دلع كرشك',
    rating: 5,
    comment:
      'أحلى كبدة إسكندراني بلدي وحواوشي بالجبنة في الخارجة، الكمية مشبعة جداً والطعم حرش ومظبوط من أول لقمة لآخر لقمة.',
    createdAt: '2026-11-25T21:05:00.000Z',
  },
];

export const INITIAL_ABOUT: AboutContent = {
  eyebrow: 'حكاية مطعم وكافية دلع كرشك',
  headline: 'أصل أكل الشارع البلدي والحرش',
  homeSummary:
    'دلع كرشك .. مطعم شعبي بلمسة عصرية يقدم لك أشهى سندوتشات الكبدة الإسكندراني والمخ المقلي والكفتة البلدي والحواوشي والسندوتشات السوري بجودة عالية وطعم لا يقاوم لأن راحتك وسعادتك هي هدفنا دائماً.',
  story:
    'في مطعم وكافية دلع كرشك، نجمع بين روح الأكل الشعبي المصري الأصيل وبين الجودة والنظافة والتقديم العصري. من الكبدة الإسكندراني والمخ المقلي والكفتة البلدي والحواوشي المقرمش إلى الركن السوري الغني بالتومية والبطاطس.',
  quote: 'إن أعجبناك فأحكي عنا... وإن لم نعجبك فأحكي لنا',
  heroImage: BRAND_ASSETS.shopSignboard,
  valuesHeading: 'ليه دايماً دلع كرشك هو اختيارك الأول؟',
  pillars: [
    {
      title: 'طازج يوم بيوم',
      description:
        'نجهز كل طلب طازجاً على الجريل والطاسة لحظة بلحظة عشان يوصلك بأحلى طعم وسخونة.',
    },
    {
      title: 'تتبيلاتنا السرية',
      description:
        'وصفات شعبية مصرية وسورية متبلة بأيدي أمهر الطهاة بطعم يخليك ترجع تاني.',
    },
    {
      title: 'نظافة وجودة مضمونة',
      description:
        'اختيار دقيق للحوم والخضار وتغليف محكم يحافظ على حرارة وطعم الأكل.',
    },
    {
      title: 'توصيل سريع وخدمة ودودة',
      description:
        'طلب سهل من الموقع وتأكيد فوري عبر واتساب لراحتك وسعادتك في كل وجبة.',
    },
  ],
};
