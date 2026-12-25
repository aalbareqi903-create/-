import { SqrBadge } from './SqrBadge';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="mt-auto border-t border-[#2B273C] bg-[#0B0A10]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center text-xs text-[#A7A4B8] sm:flex-row sm:px-6 sm:text-right lg:px-8">
        <div className="flex items-center gap-2.5">
          <SqrBadge className="h-6 w-6 shrink-0" />
          <p className="font-semibold text-[#F4F3F8]">
            جميع الحقوق محفوظة © مود الشرطة{' '}
            <bdi dir="ltr" className="text-[#C4B5FD]">
              SQR
            </bdi>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span>بوابة التفعيل واختبار القبول الرسمية</span>
          <span aria-hidden="true" className="text-[#433D5E]">·</span>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="font-semibold text-[#D4D6DE] underline-offset-4 transition-colors hover:text-[#C4B5FD] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
          >
            قائمة الإدارة
          </button>
        </div>
      </div>
    </footer>
  );
}
