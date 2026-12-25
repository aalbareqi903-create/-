import { Check } from 'lucide-react';
import type { AppView } from './Header';

interface StepProgressProps {
  currentStep: Exclude<AppView, 'intro' | 'admin'>;
}

const STEPS: Array<{ id: Exclude<AppView, 'intro' | 'admin'>; number: string; label: string }> = [
  { id: 'details', number: '01', label: 'أولاً: بيانات التفعيل' },
  { id: 'exam', number: '02', label: 'ثانياً: أسئلة الاختبار' },
  { id: 'result', number: '03', label: 'نتيجة التفعيل' },
];

export function StepProgress({ currentStep }: StepProgressProps) {
  const activeIndex = STEPS.findIndex((step) => step.id === currentStep);

  return (
    <nav aria-label="خطوات التقديم" className="mx-auto mb-8 max-w-3xl">
      <ol className="grid grid-cols-3 gap-2 border-b border-[#2B273C] pb-4 sm:gap-4">
        {STEPS.map((step, index) => {
          const isCompleted = index < activeIndex;
          const isCurrent = index === activeIndex;

          return (
            <li key={step.id} className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-2.5">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold font-mono-num ${
                  isCompleted
                    ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                    : isCurrent
                      ? 'border-[#A78BFA] bg-[#7C3AED]/20 text-[#F4F3F8]'
                      : 'border-[#2B273C] bg-[#14121D] text-[#8B86A3]'
                }`}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step.number}
              </span>
              <span
                className={`text-xs font-semibold sm:text-sm ${
                  isCurrent ? 'text-[#F4F3F8]' : isCompleted ? 'text-[#D4D6DE]' : 'text-[#8B86A3]'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
