import { AlertCircle, ArrowRight, Check, Send } from 'lucide-react';
import { MAX_ALLOWED_ERRORS, QUIZ_QUESTIONS } from '../data/questions';
import type { AnswerErrors, QuizAnswers } from '../utils/quizLogic';

interface ExamStepProps {
  applicantName: string;
  sectorName: string;
  answers: QuizAnswers;
  errors: AnswerErrors;
  onSelectAnswer: (
    questionId: 'policeModMeaning' | 'vdmMeaning',
    optionId: 'a' | 'b' | 'c' | 'd',
  ) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function ExamStep({
  applicantName,
  sectorName,
  answers,
  errors,
  onSelectAnswer,
  onBack,
  onSubmit,
}: ExamStepProps) {
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto max-w-3xl rounded-2xl border border-[#2B273C] bg-[#14121D] p-6 sm:p-8"
    >
      <div className="border-b border-[#2B273C] pb-5">
        <p className="text-xs font-semibold text-[#C4B5FD]">
          الخطوة الثانية من خطوتين
          <span aria-hidden="true" className="mx-2 text-[#524D66]">·</span>
          <span className="text-[#D4D6DE]">{applicantName}</span>
          <span aria-hidden="true" className="mx-2 text-[#524D66]">·</span>
          <span className="text-[#D4D6DE]">قطاع {sectorName}</span>
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-extrabold text-[#F4F3F8] sm:text-[1.75rem]">
          ثانياً: أسئلة الاختبار
        </h1>
        <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-[#D97706]/40 bg-[#78350F]/20 px-4 py-3 text-sm text-[#FDE68A]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
          <p className="leading-relaxed">
            الحد الأقصى للأخطاء المسموح به في الاختبار هو خطآن فقط من أصل {MAX_ALLOWED_ERRORS}، وفي حال الوصول إلى{' '}
            <bdi dir="ltr" className="font-mono-num font-semibold">2/2</bdi>{' '}
            خطأ تظهر رسالة «غير مقبول» ويجب الانتظار 5 دقائق لإعادة الاختبار.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-8">
        {QUIZ_QUESTIONS.map((question) => {
          const selected = answers[question.id];
          const errorMsg = errors[question.id];

          return (
            <fieldset
              key={question.id}
              className="space-y-3"
              aria-describedby={errorMsg ? `${question.id}-error` : undefined}
            >
              <legend className="font-display text-lg font-bold text-[#F4F3F8]">
                {question.number}.{' '}
                {question.prompt.split(/([A-Za-z]+)/).map((part, idx) =>
                  /^[A-Za-z]+$/.test(part) ? (
                    <bdi key={idx} dir="ltr" className="inline-block">
                      {part}
                    </bdi>
                  ) : (
                    part
                  ),
                )}
                <span className="mr-1 text-[#FCA5A5]" aria-hidden="true">*</span>
              </legend>

              <div className="grid gap-2.5">
                {question.options.map((option) => {
                  const isSelected = selected === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`flex min-h-[50px] cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3 transition-colors focus-within:outline-2 focus-within:outline-[#A78BFA] ${
                        isSelected
                          ? 'border-[#7C3AED] bg-[#7C3AED]/15'
                          : errorMsg
                            ? 'border-[#DC2626]/60 bg-[#7F1D1D]/15 hover:border-[#DC2626]'
                            : 'border-[#2B273C] bg-[#0B0A10] hover:border-[#433D5E] hover:bg-[#1B1827]'
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option.id}
                        checked={isSelected}
                        onChange={() => onSelectAnswer(question.id, option.id)}
                        className="sr-only"
                      />
                      <span className="flex items-center gap-3 text-sm font-medium text-[#F4F3F8] sm:text-[15px]">
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                            isSelected
                              ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                              : 'border-[#433D5E] bg-[#14121D] text-[#C4B5FD]'
                          }`}
                        >
                          {option.letter}
                        </span>
                        <span>{option.label}</span>
                      </span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                            : 'border-[#433D5E] bg-[#14121D]'
                        }`}
                        aria-hidden="true"
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                      </span>
                    </label>
                  );
                })}
              </div>

              {errorMsg && (
                <p id={`${question.id}-error`} role="alert" className="text-xs font-medium text-[#FCA5A5]">
                  {errorMsg}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#2B273C] pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#433D5E] bg-[#1B1827] px-5 py-2.5 text-sm font-semibold text-[#D4D6DE] transition-colors hover:border-[#7C3AED] hover:text-white focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>تعديل البيانات</span>
        </button>

        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#7C3AED] px-7 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-[#C4B5FD]"
        >
          <span>إرسال الاختبار</span>
          <Send className="h-4 w-4 rotate-180" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
