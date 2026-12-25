import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { SECTORS, type SectorId } from '../data/questions';
import type { ApplicantErrors, ApplicantInfo } from '../utils/quizLogic';

interface ActivationFormProps {
  applicant: ApplicantInfo;
  errors: ApplicantErrors;
  onChange: (field: keyof ApplicantInfo, value: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function ActivationForm({
  applicant,
  errors,
  onChange,
  onBack,
  onNext,
}: ActivationFormProps) {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-3xl rounded-2xl border border-[#2B273C] bg-[#14121D] p-6 sm:p-8"
    >
      <div className="border-b border-[#2B273C] pb-5">
        <p className="text-xs font-semibold text-[#C4B5FD]">الخطوة الأولى من خطوتين</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-[#F4F3F8] sm:text-[1.75rem]">
          أولاً: بيانات التفعيل
        </h1>
        <p className="mt-1.5 text-sm text-[#A7A4B8]">
          يرجى تعبئة جميع الحقول بدقة قبل الانتقال إلى أسئلة الاختبار.
        </p>
      </div>

      <div className="mt-6 space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="realName"
              className="mb-2 block text-sm font-bold text-[#F4F3F8]"
            >
              1. الاسم الكريم الحقيقي؟
              <span className="mr-1 text-[#FCA5A5]" aria-hidden="true">*</span>
            </label>
            <input
              id="realName"
              name="realName"
              type="text"
              autoComplete="name"
              required
              value={applicant.realName}
              onChange={(e) => onChange('realName', e.target.value)}
              placeholder="اكتب اسمك الكريم الحقيقي"
              aria-invalid={Boolean(errors.realName)}
              aria-describedby={errors.realName ? 'realName-error' : undefined}
              className={`min-h-[46px] w-full rounded-lg border bg-[#0B0A10] px-4 py-2.5 text-sm text-[#F4F3F8] placeholder:text-[#6B6682] transition-colors focus:border-[#7C3AED] focus:outline-2 focus:outline-[#7C3AED]/60 ${
                errors.realName ? 'border-[#DC2626]' : 'border-[#2B273C] hover:border-[#433D5E]'
              }`}
            />
            {errors.realName && (
              <p id="realName-error" role="alert" className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.realName}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="robloxUsername"
              className="mb-2 block text-sm font-bold text-[#F4F3F8]"
            >
              2. يوزرك روبلوكس؟
              <span className="mr-1 text-[#FCA5A5]" aria-hidden="true">*</span>
            </label>
            <input
              id="robloxUsername"
              name="robloxUsername"
              type="text"
              dir="ltr"
              autoComplete="username"
              required
              value={applicant.robloxUsername}
              onChange={(e) => onChange('robloxUsername', e.target.value)}
              placeholder="اكتب اسم المستخدم الخاص بك في روبلوكس"
              aria-invalid={Boolean(errors.robloxUsername)}
              aria-describedby={errors.robloxUsername ? 'robloxUsername-error' : undefined}
              className={`min-h-[46px] w-full rounded-lg border bg-[#0B0A10] px-4 py-2.5 text-right text-sm text-[#F4F3F8] placeholder:text-right placeholder:text-[#6B6682] transition-colors focus:border-[#7C3AED] focus:outline-2 focus:outline-[#7C3AED]/60 ${
                errors.robloxUsername ? 'border-[#DC2626]' : 'border-[#2B273C] hover:border-[#433D5E]'
              }`}
            />
            {errors.robloxUsername && (
              <p id="robloxUsername-error" role="alert" className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.robloxUsername}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="discordUsername"
              className="mb-2 block text-sm font-bold text-[#F4F3F8]"
            >
              3. يوزرك ديسكورد؟
              <span className="mr-1 text-[#FCA5A5]" aria-hidden="true">*</span>
            </label>
            <input
              id="discordUsername"
              name="discordUsername"
              type="text"
              dir="ltr"
              required
              value={applicant.discordUsername}
              onChange={(e) => onChange('discordUsername', e.target.value)}
              placeholder="اكتب اسم المستخدم الخاص بك في ديسكورد"
              aria-invalid={Boolean(errors.discordUsername)}
              aria-describedby={errors.discordUsername ? 'discordUsername-error' : undefined}
              className={`min-h-[46px] w-full rounded-lg border bg-[#0B0A10] px-4 py-2.5 text-right text-sm text-[#F4F3F8] placeholder:text-right placeholder:text-[#6B6682] transition-colors focus:border-[#7C3AED] focus:outline-2 focus:outline-[#7C3AED]/60 ${
                errors.discordUsername ? 'border-[#DC2626]' : 'border-[#2B273C] hover:border-[#433D5E]'
              }`}
            />
            {errors.discordUsername && (
              <p id="discordUsername-error" role="alert" className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.discordUsername}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="age"
              className="mb-2 block text-sm font-bold text-[#F4F3F8]"
            >
              4. كم عمرك؟
              <span className="mr-1 text-[#FCA5A5]" aria-hidden="true">*</span>
            </label>
            <input
              id="age"
              name="age"
              type="text"
              inputMode="numeric"
              required
              value={applicant.age}
              onChange={(e) => onChange('age', e.target.value)}
              placeholder="اكتب عمرك بالأرقام، مثال: 18"
              aria-invalid={Boolean(errors.age)}
              aria-describedby={errors.age ? 'age-error' : undefined}
              className={`min-h-[46px] w-full rounded-lg border bg-[#0B0A10] px-4 py-2.5 text-sm text-[#F4F3F8] placeholder:text-[#6B6682] transition-colors focus:border-[#7C3AED] focus:outline-2 focus:outline-[#7C3AED]/60 sm:max-w-xs ${
                errors.age ? 'border-[#DC2626]' : 'border-[#2B273C] hover:border-[#433D5E]'
              }`}
            />
            {errors.age && (
              <p id="age-error" role="alert" className="mt-1.5 text-xs font-medium text-[#FCA5A5]">
                {errors.age}
              </p>
            )}
          </div>
        </div>

        <fieldset className="border-t border-[#2B273C] pt-6" aria-describedby={errors.sector ? 'sector-error' : 'sector-hint'}>
          <legend className="text-sm font-bold text-[#F4F3F8]">
            5. القطاع الي تبيه؟
            <span className="mr-1 text-[#FCA5A5]" aria-hidden="true">*</span>
          </legend>
          <p id="sector-hint" className="mt-1 text-xs text-[#A7A4B8]">
            اختر القطاع المناسب لشخصيتك وتفضيلاتك في اللعب
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {SECTORS.map((sector) => {
              const isSelected = applicant.sector === sector.id;
              return (
                <label
                  key={sector.id}
                  className={`relative flex min-h-[76px] cursor-pointer flex-col justify-between rounded-xl border p-4 transition-colors focus-within:outline-2 focus-within:outline-[#A78BFA] ${
                    isSelected
                      ? 'border-[#7C3AED] bg-[#7C3AED]/15'
                      : 'border-[#2B273C] bg-[#0B0A10] hover:border-[#433D5E] hover:bg-[#1B1827]'
                  }`}
                >
                  <input
                    type="radio"
                    name="sector"
                    value={sector.id}
                    checked={isSelected}
                    onChange={() => onChange('sector', sector.id as SectorId)}
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#C4B5FD]">
                      {sector.letter})
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        isSelected
                          ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                          : 'border-[#433D5E] bg-[#14121D]'
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="h-3 w-3" />}
                    </span>
                  </div>
                  <span className="mt-2 font-display text-base font-bold text-[#F4F3F8]">
                    {sector.name}
                  </span>
                </label>
              );
            })}
          </div>

          {errors.sector && (
            <p id="sector-error" role="alert" className="mt-2 text-xs font-medium text-[#FCA5A5]">
              {errors.sector}
            </p>
          )}
        </fieldset>
      </div>

      <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#2B273C] pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#433D5E] bg-[#1B1827] px-5 py-2.5 text-sm font-semibold text-[#D4D6DE] transition-colors hover:border-[#7C3AED] hover:text-white focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة للرئيسية</span>
        </button>

        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-7 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-[#C4B5FD]"
        >
          <span>التالي إلى أسئلة الاختبار</span>
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
