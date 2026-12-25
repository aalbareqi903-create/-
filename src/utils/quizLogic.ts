import {
  COOLDOWN_DURATION_SECONDS,
  MAX_ALLOWED_ERRORS,
  QUIZ_QUESTIONS,
  SECTORS,
  type SectorId,
} from '../data/questions';

export interface ApplicantInfo {
  realName: string;
  robloxUsername: string;
  discordUsername: string;
  age: string;
  sector: SectorId | '';
}

export type QuizAnswers = Partial<Record<'policeModMeaning' | 'vdmMeaning', 'a' | 'b' | 'c' | 'd'>>;

export type ApplicantErrors = Partial<Record<keyof ApplicantInfo, string>>;
export type AnswerErrors = Partial<Record<'policeModMeaning' | 'vdmMeaning', string>>;

export interface GradeResult {
  totalQuestions: number;
  correctCount: number;
  errorCount: number;
  status: 'accepted' | 'rejected';
  cooldownSeconds: number;
  wrongQuestionIds: Array<'policeModMeaning' | 'vdmMeaning'>;
}

export interface SubmissionRecord {
  referenceCode: string;
  submittedAt: number;
  applicant: {
    realName: string;
    robloxUsername: string;
    discordUsername: string;
    age: string;
    sector: SectorId;
  };
  result: GradeResult;
}

export const STORAGE_KEYS = {
  cooldownUntil: 'sqr_police_cooldown_until',
  lastSubmission: 'sqr_police_last_submission',
} as const;

const ARABIC_INDIC_OFFSET = 0x0660;
const EASTERN_ARABIC_OFFSET = 0x06f0;

/**
 * Converts Arabic-Indic (٠-٩) and Eastern Arabic (۰-۹) digits into ASCII digits.
 */
export function normalizeDigits(value: string): string {
  let result = '';
  for (const ch of value) {
    const code = ch.charCodeAt(0);
    if (code >= ARABIC_INDIC_OFFSET && code <= ARABIC_INDIC_OFFSET + 9) {
      result += String(code - ARABIC_INDIC_OFFSET);
    } else if (code >= EASTERN_ARABIC_OFFSET && code <= EASTERN_ARABIC_OFFSET + 9) {
      result += String(code - EASTERN_ARABIC_OFFSET);
    } else {
      result += ch;
    }
  }
  return result;
}

export function validateApplicant(info: ApplicantInfo): {
  isValid: boolean;
  errors: ApplicantErrors;
  normalizedAge: string;
} {
  const errors: ApplicantErrors = {};
  const realName = info.realName.trim();
  const robloxUsername = info.robloxUsername.trim();
  const discordUsername = info.discordUsername.trim();
  const normalizedAge = normalizeDigits(info.age.trim());

  if (realName.length < 2) {
    errors.realName = 'يرجى كتابة اسمك الكريم الحقيقي (حرفين على الأقل).';
  }

  if (robloxUsername.length < 3) {
    errors.robloxUsername = 'يرجى كتابة اسم المستخدم الخاص بك في روبلوكس بشكل صحيح.';
  } else if (/\s/.test(robloxUsername)) {
    errors.robloxUsername = 'اسم المستخدم في روبلوكس لا يحتوي على مسافات.';
  }

  if (discordUsername.length < 2) {
    errors.discordUsername = 'يرجى كتابة اسم المستخدم الخاص بك في ديسكورد.';
  } else if (/\s/.test(discordUsername)) {
    errors.discordUsername = 'اسم المستخدم في ديسكورد لا يحتوي على مسافات.';
  }

  if (!normalizedAge) {
    errors.age = 'يرجى كتابة عمرك بالأرقام، مثال: 18.';
  } else if (!/^\d+$/.test(normalizedAge)) {
    errors.age = 'يرجى إدخال العمر بالأرقام فقط دون حروف أو رموز.';
  } else {
    const parsedAge = Number.parseInt(normalizedAge, 10);
    if (parsedAge < 8 || parsedAge > 99) {
      errors.age = 'يرجى إدخال عمر صحيح بين 8 و 99 سنة.';
    }
  }

  if (!info.sector) {
    errors.sector = 'يرجى اختيار القطاع المناسب لك من الخيارات المتاحة.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedAge,
  };
}

export function validateAnswers(answers: QuizAnswers): {
  isValid: boolean;
  errors: AnswerErrors;
} {
  const errors: AnswerErrors = {};
  for (const question of QUIZ_QUESTIONS) {
    if (!answers[question.id]) {
      errors[question.id] = 'يرجى اختيار إجابة لهذا السؤال قبل إرسال الاختبار.';
    }
  }
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Grades the 2-question activation quiz.
 * Reaching 2/2 errors results in "غير مقبول" with a 5-minute cooldown.
 */
export function gradeQuiz(answers: QuizAnswers): GradeResult {
  const wrongQuestionIds: Array<'policeModMeaning' | 'vdmMeaning'> = [];
  let correctCount = 0;

  for (const question of QUIZ_QUESTIONS) {
    if (answers[question.id] === question.correctOptionId) {
      correctCount += 1;
    } else {
      wrongQuestionIds.push(question.id);
    }
  }

  const totalQuestions = QUIZ_QUESTIONS.length;
  const errorCount = totalQuestions - correctCount;
  const isRejected = errorCount >= MAX_ALLOWED_ERRORS;

  return {
    totalQuestions,
    correctCount,
    errorCount,
    status: isRejected ? 'rejected' : 'accepted',
    cooldownSeconds: isRejected ? COOLDOWN_DURATION_SECONDS : 0,
    wrongQuestionIds,
  };
}

export function getRemainingCooldownSeconds(
  cooldownUntil: number | null,
  now: number = Date.now(),
): number {
  if (!cooldownUntil || Number.isNaN(cooldownUntil)) {
    return 0;
  }
  const diffMs = cooldownUntil - now;
  if (diffMs <= 0) {
    return 0;
  }
  return Math.ceil(diffMs / 1000);
}

export function formatCountdown(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function getSectorName(sectorId: SectorId): string {
  return SECTORS.find((sector) => sector.id === sectorId)?.name ?? sectorId;
}

export function generateReferenceCode(seed: number = Date.now()): string {
  const num = Math.abs(Math.floor(seed)) % 9000 + 1000;
  return `SQR-${num}`;
}

export function formatApplicationSummary(record: SubmissionRecord): string {
  const sectorName = getSectorName(record.applicant.sector);
  const statusLabel = record.result.status === 'accepted' ? 'مقبول' : 'غير مقبول';
  return [
    '— طلب تفعيل مود الشرطة SQR —',
    `رقم الطلب: ${record.referenceCode}`,
    `الحالة: ${statusLabel}`,
    `الاسم الحقيقي: ${record.applicant.realName}`,
    `يوزر روبلوكس: ${record.applicant.robloxUsername}`,
    `يوزر ديسكورد: ${record.applicant.discordUsername}`,
    `العمر: ${record.applicant.age}`,
    `القطاع المطلوب: ${sectorName}`,
    `الأخطاء: ${record.result.errorCount} / ${record.result.totalQuestions}`,
    'حقوق مود الشرطة SQR',
  ].join('\n');
}
