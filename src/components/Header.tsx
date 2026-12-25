import { SqrBadge } from './SqrBadge';

export type AppView = 'intro' | 'details' | 'exam' | 'result' | 'admin';

interface HeaderProps {
  currentView: AppView;
  hasCooldown: boolean;
  hasResult: boolean;
  onNavigate: (view: AppView) => void;
  onStart: () => void;
}

export function Header({
  currentView,
  hasCooldown,
  hasResult,
  onNavigate,
  onStart,
}: HeaderProps) {
  const navItems: Array<{ id: AppView; label: string; disabled?: boolean }> = [
    { id: 'intro', label: 'الرئيسية' },
    { id: 'details', label: 'بيانات التفعيل', disabled: hasCooldown },
    { id: 'exam', label: 'أسئلة الاختبار', disabled: hasCooldown },
    { id: 'admin', label: 'قائمة الإدارة' },
  ];

  const ctaLabel = hasCooldown
    ? 'حالة الانتظار'
    : hasResult && currentView !== 'result'
      ? 'عرض النتيجة'
      : 'ابدأ التقديم';

  const handleCta = () => {
    if (hasCooldown || (hasResult && currentView !== 'result')) {
      onNavigate('result');
    } else {
      onStart();
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#2B273C] bg-[#0B0A10]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('intro')}
          className="flex shrink-0 items-center gap-2.5 text-right whitespace-nowrap transition-opacity hover:opacity-90 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
        >
          <SqrBadge className="h-9 w-9 shrink-0" />
          <span className="font-display text-lg font-extrabold tracking-tight text-[#F4F3F8]">
            مود الشرطة <bdi dir="ltr" className="text-[#C4B5FD]">SQR</bdi>
          </span>
        </button>

        <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-7 md:flex">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={item.disabled}
                onClick={() => onNavigate(item.id)}
                className={`shrink-0 border-b-2 py-1 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#A78BFA] ${
                  isActive
                    ? 'border-[#8B5CF6] text-[#F4F3F8]'
                    : item.disabled
                      ? 'cursor-not-allowed border-transparent text-[#524D66]'
                      : 'border-transparent text-[#A7A4B8] hover:border-[#433D5E] hover:text-[#F4F3F8]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleCta}
          className="shrink-0 rounded-lg bg-[#7C3AED] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-[#C4B5FD]"
        >
          {ctaLabel}
        </button>
      </div>
    </header>
  );
}
