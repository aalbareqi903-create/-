export type SectorId = 'traffic' | 'patrol' | 'highway';

export interface SectorOption {
  id: SectorId;
  letter: string;
  name: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface QuizOption {
  id: 'a' | 'b' | 'c' | 'd';
  letter: string;
  label: string;
}

export interface QuizQuestion {
  id: 'policeModMeaning' | 'vdmMeaning';
  number: number;
  prompt: string;
  options: QuizOption[];
  correctOptionId: 'a' | 'b' | 'c' | 'd';
}

export const HERO_IMAGE_PATH = '/src/assets/images/sqr_hero_patrol_1798214944155.jpg';

export const SECTORS: SectorOption[] = [
  {
    id: 'traffic',
    letter: 'أ',
    name: 'المرور',
    description: 'تنظيم حركة السير داخل المدينة، مباشرة الحوادث المرورية، ومتابعة المخالفات والانسيابية.',
    image: '/src/assets/images/sqr_sector_traffic_1798214943766.jpg',
    imageAlt: 'دورية المرور في أحد تقاطعات المدينة الحديثة',
  },
  {
    id: 'patrol',
    letter: 'ب',
    name: 'الدوريات',
    description: 'الاستجابة السريعة للبلاغات الأمنية، التمشيط الميداني، والحفاظ على الأمن داخل الأحياء.',
    image: '/src/assets/images/sqr_sector_patrol_1798214943975.jpg',
    imageAlt: 'سيارة الدوريات الأمنية على شارع رئيسي وقت المساء',
  },
  {
    id: 'highway',
    letter: 'ج',
    name: 'أمن الطرق',
    description: 'تأمين الخطوط السريعة والطرق الخارجية، متابعة المطاردات على المسارات الطويلة، ومساعدة المسافرين.',
    image: '/src/assets/images/sqr_sector_highway_1798214946434.jpg',
    imageAlt: 'دورية أمن الطرق مطلة على طريق سريع عند الغروب',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'policeModMeaning',
    number: 6,
    prompt: 'ما معنى مود الشرطة؟',
    options: [
      { id: 'a', letter: 'أ', label: 'لعبة سيارات فقط.' },
      { id: 'b', letter: 'ب', label: 'لعبة شرطة فقط.' },
      { id: 'c', letter: 'ج', label: 'لعبة شرطة ومواطنين ومجرمين وسرقات...' },
      { id: 'd', letter: 'د', label: 'لعبة كرة قدم فقط.' },
    ],
    correctOptionId: 'c',
  },
  {
    id: 'vdmMeaning',
    number: 7,
    prompt: 'ما معنى الـ VDM؟',
    options: [
      { id: 'a', letter: 'أ', label: 'صدم عشوائي.' },
      { id: 'b', letter: 'ب', label: 'قتل عشوائي.' },
      { id: 'c', letter: 'ج', label: 'كلام عشوائي.' },
      { id: 'd', letter: 'د', label: 'انتقال عشوائي.' },
    ],
    correctOptionId: 'a',
  },
];

export const MAX_ALLOWED_ERRORS = 2;
export const COOLDOWN_DURATION_SECONDS = 5 * 60; // 5 minutes
