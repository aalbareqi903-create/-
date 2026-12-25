import { Check, CheckCircle2, Clock, Copy, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { COOLDOWN_DURATION_SECONDS } from '../data/questions';
import {
  formatApplicationSummary,
  formatCountdown,
  getSectorName,
  type SubmissionRecord,
} from '../utils/quizLogic';

interface ResultViewProps {
  submission: SubmissionRecord | null;
  remainingCooldown: number;
  onRetry: () => void;
  onHome: () => void;
}

export function ResultView({
  submission,
  remainingCooldown,
  onRetry,
  onHome,
}: ResultViewProps) {
  const [copied, setCopied] = useState(false);

  const isLocked = remainingCooldown > 0;
  const isRejected = isLocked || submission?.result.status === 'rejected';

  const handleCopySummary = async () => {
    if (!submission) return;
    const text = formatApplicationSummary(submission);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  if (isRejected) {
    const progressPercent = Math.min(
      100,
      Math.max(0, ((COOLDOWN_DURATION_SECONDS - remainingCooldown) / COOLDOWN_DURATION_SECONDS) * 100),
    );
    const errorCount = submission?.result.errorCount ?? 2;
    const totalQuestions = submission?.result.totalQuestions ?? 2;

    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-[#DC2626]/45 bg-[#14121D] p-6 text-center sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#DC2626]/40 bg-[#7F1D1D]/30 text-[#FCA5A5]">
          <XCircle className="h-9 w-9" aria-hidden="true" />
        </div>

        <h1 className="mt-5 font-display text-3xl font-extrabold text-[#FCA5A5]">
          غير مقبول
        </h1>

        <p className="mt-2 text-sm font-medium text-[#A7A4B8]">
          عدد الأخطاء:{' '}
          <bdi dir="ltr" className="font-mono-num font-bold text-[#FCA5A5]">
            {errorCount} / {totalQuestions}
          </bdi>
          <span aria-hidden="true" className="mx-2 text-[#524D66]">·</span>
          تم الوصول للحد الأقصى المسموح به للأخطاء
        </p>

        <div className="mt-7 rounded-xl border border-[#2B273C] bg-[#0B0A10] p-6">
          {isLocked ? (
            <>
              <div className="flex items-center justify-center gap-2 text-sm font-semibold text-[#D4D6DE]">
                <Clock className="h-4 w-4 text-[#FCA5A5]" aria-hidden="true" />
                <span>يجب الانتظار 5 دقائق قبل إعادة الاختبار</span>
              </div>

              <div
                aria-live="polite"
                dir="ltr"
                className="font-mono-num mt-3 text-4xl font-semibold tracking-wider text-[#F4F3F8] sm:text-5xl"
              >
                {formatCountdown(remainingCooldown)}
              </div>

              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#2B273C]">
                <div
                  className="h-full bg-[#DC2626] transition-[width] duration-1000 ease-linear"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <p className="mt-3 text-xs text-[#A7A4B8]">
                يُحفظ وقت الانتظار تلقائياً حتى عند إعادة تحديث الصفحة.
              </p>
            </>
          ) : (
            <p className="text-sm font-semibold text-[#6EE7B7]">
              انتهت مدة الانتظار بنجاح. يمكنك الآن إعادة الاختبار من جديد.
            </p>
          )}
        </div>

        <div className="mt-8 flex flex-col-reverse items-stretch justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onHome}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#433D5E] bg-[#1B1827] px-5 py-2.5 text-sm font-semibold text-[#D4D6DE] transition-colors hover:border-[#7C3AED] hover:text-white focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
          >
            العودة للرئيسية
          </button>

          <button
            type="button"
            disabled={isLocked}
            onClick={onRetry}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-7 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-[#C4B5FD] ${
              isLocked
                ? 'cursor-not-allowed border border-[#2B273C] bg-[#1B1827] text-[#6B6682]'
                : 'bg-[#7C3AED] text-white hover:bg-[#6D28D9]'
            }`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>
              {isLocked ? 'إعادة الاختبار (قيد الانتظار)' : 'إعادة الاختبار الآن'}
            </span>
          </button>
        </div>
      </section>
    );
  }

  if (!submission) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-[#2B273C] bg-[#14121D] p-8 text-center">
        <p className="text-sm text-[#A7A4B8]">لا توجد نتيجة تقديم محفوظة حالياً.</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#7C3AED] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#6D28D9]"
        >
          بدء تقديم جديد
        </button>
      </section>
    );
  }

  const sectorName = getSectorName(submission.applicant.sector);
  const detailsRows = [
    { label: 'رقم الطلب', value: submission.referenceCode, ltr: true },
    { label: 'الاسم الكريم الحقيقي', value: submission.applicant.realName, ltr: false },
    { label: 'يوزر روبلوكس', value: submission.applicant.robloxUsername, ltr: true },
    { label: 'يوزر ديسكورد', value: submission.applicant.discordUsername, ltr: true },
    { label: 'العمر', value: `${submission.applicant.age} سنة`, ltr: false },
    { label: 'القطاع المطلوب', value: sectorName, ltr: false },
    {
      label: 'الأخطاء المسجلة',
      value: `${submission.result.errorCount} / ${submission.result.totalQuestions}`,
      ltr: true,
    },
  ];

  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-[#059669]/45 bg-[#14121D] p-6 sm:p-10">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#059669]/45 bg-[#064E3B]/35 text-[#6EE7B7]">
          <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
        </div>

        <h1 className="mt-5 font-display text-3xl font-extrabold text-[#6EE7B7]">
          مقبول
        </h1>

        <p className="mt-2 text-sm text-[#A7A4B8]">
          تم اجتياز اختبار التفعيل في مود الشرطة{' '}
          <bdi dir="ltr" className="font-semibold text-[#F4F3F8]">SQR</bdi>{' '}
          بنجاح. يمكنك نسخ بياناتك وإرسالها في روم التفعيل.
        </p>
      </div>

      <dl className="mt-8 divide-y divide-[#2B273C] rounded-xl border border-[#2B273C] bg-[#0B0A10]">
        {detailsRows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
            <dt className="text-[#A7A4B8]">{row.label}</dt>
            <dd
              dir={row.ltr ? 'ltr' : undefined}
              className={`font-semibold text-[#F4F3F8] ${row.ltr ? 'font-mono-num' : ''}`}
            >
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-7 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-[#C4B5FD]"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 text-[#86EFAC]" aria-hidden="true" />
              <span>تم نسخ بيانات التقديم</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>نسخ بيانات التقديم</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#433D5E] bg-[#1B1827] px-5 py-2.5 text-sm font-semibold text-[#D4D6DE] transition-colors hover:border-[#7C3AED] hover:text-white focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>تقديم جديد</span>
        </button>
      </div>
    </section>
  );
}
