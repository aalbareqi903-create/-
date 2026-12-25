import { ArrowLeft, Shield } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE_PATH, SECTORS, type SectorId } from '../data/questions';
import { formatCountdown } from '../utils/quizLogic';
import { SQR_LOGO_PATH } from './SqrBadge';

interface HeroLandingProps {
  remainingCooldown: number;
  onStart: (preselectedSector?: SectorId) => void;
  onViewCooldown: () => void;
}

export function HeroLanding({
  remainingCooldown,
  onStart,
  onViewCooldown,
}: HeroLandingProps) {
  const [heroFailed, setHeroFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [failedSectors, setFailedSectors] = useState<Record<string, boolean>>({});
  const isLocked = remainingCooldown > 0;

  return (
    <div className="space-y-12 py-8 sm:space-y-16 sm:py-12">
      <section className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-sm font-semibold text-[#C4B5FD]">
            البوابة الرسمية لتفعيل سيرفر مود الشرطة <bdi dir="ltr">SQR</bdi>
          </p>

          <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.3] text-[#F4F3F8] text-balance sm:text-4xl lg:text-[2.35rem]">
            تقديم التفعيل واختبار الانضمام لقطاعات مود الشرطة <bdi dir="ltr">SQR</bdi>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#B4B0C6]">
            أكمل بياناتك الأساسية واختر القطاع المناسب لك، ثم اجتز الاختبار القصير لتفعيل حسابك داخل السيرفر. الدخول لغير المفعّلين يؤدي للطرد التلقائي.
          </p>

          <ul className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-y border-[#2B273C] py-3.5 text-[13px] font-medium text-[#D4D6DE]">
            <li>5 بيانات تفعيل</li>
            <li aria-hidden="true" className="text-[#524D66]">·</li>
            <li>سؤالان للاختبار</li>
            <li aria-hidden="true" className="text-[#524D66]">·</li>
            <li>الحد الأقصى خطآن من 2</li>
            <li aria-hidden="true" className="text-[#524D66]">·</li>
            <li>انتظار 5 دقائق عند الرفض</li>
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            {isLocked ? (
              <button
                type="button"
                onClick={onViewCooldown}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-[#991B1B] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#7F1D1D] focus-visible:outline-2 focus-visible:outline-[#FCA5A5]"
              >
                <span>
                  إعادة الاختبار متاحة بعد{' '}
                  <bdi dir="ltr" className="font-mono-num">
                    {formatCountdown(remainingCooldown)}
                  </bdi>
                </span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onStart()}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-[#7C3AED] px-7 py-3 text-sm font-bold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-[#C4B5FD]"
              >
                <span>ابدأ التقديم الآن</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <a
              href="#sectors"
              className="inline-flex min-h-[46px] items-center px-2 text-sm font-semibold text-[#D4D6DE] underline-offset-4 transition-colors hover:text-[#C4B5FD] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
            >
              استعراض القطاعات المتاحة
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-72 overflow-hidden rounded-2xl border border-[#2B273C] bg-[#14121D] sm:h-80 lg:h-full lg:min-h-[390px]">
            {heroFailed ? (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#14121D] via-[#1B1827] to-[#0B0A10] p-8 text-center text-[#F4F3F8]">
                <img
                  src={SQR_LOGO_PATH}
                  alt="شعار مود الشرطة SQR"
                  referrerPolicy="no-referrer"
                  className="h-32 w-32 rounded-full object-cover ring-2 ring-[#8B5CF6]/70"
                />
                <p className="mt-4 font-display text-xl font-bold">
                  مود الشرطة SQR
                </p>
                <p className="mt-1 text-sm text-[#A7A4B8]">
                  المرور · الدوريات · أمن الطرق
                </p>
              </div>
            ) : (
              <>
                <img
                  src={HERO_IMAGE_PATH}
                  alt="دوريات مود الشرطة SQR أمام المقر الأمني"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroFailed(true)}
                  className="h-full w-full object-cover brightness-[0.82]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A10]/90 via-[#0B0A10]/30 to-[#7C3AED]/10"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 p-5 text-[#F4F3F8] sm:p-6">
                  <div>
                    <p className="font-display text-lg font-bold">
                      انضباط والتزام في جميع القطاعات الميدانية
                    </p>
                    <p className="mt-1 text-sm text-[#D4D6DE]">
                      جميع الحقوق محفوظة © مود الشرطة <bdi dir="ltr">SQR</bdi>
                    </p>
                  </div>
                  {!logoFailed && (
                    <img
                      src={SQR_LOGO_PATH}
                      alt="شعار SQR الرسمي"
                      referrerPolicy="no-referrer"
                      className="hidden h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-[#8B5CF6]/80 sm:block"
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section id="sectors" className="space-y-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F4F3F8]">
              القطاعات المتاحة للتقديم
            </h2>
            <p className="mt-1 text-sm text-[#A7A4B8]">
              اختر القطاع المناسب لشخصيتك وتفضيلاتك في اللعب للانتقال مباشرة إلى نموذج التفعيل.
            </p>
          </div>
          <p className="text-xs font-medium text-[#8B86A3]">
            3 قطاعات رئيسية
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SECTORS.map((sector) => {
            const hasImageError = Boolean(failedSectors[sector.id]);
            return (
              <article
                key={sector.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#2B273C] bg-[#14121D] transition-colors hover:border-[#7C3AED]/70"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B0A10]">
                  {hasImageError ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#14121D] to-[#2B273C] text-[#F4F3F8]">
                      <Shield className="h-10 w-10 text-[#C4B5FD]" aria-hidden="true" />
                      <span className="mt-2 font-display text-base font-bold">{sector.name}</span>
                    </div>
                  ) : (
                    <img
                      src={sector.image}
                      alt={sector.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedSectors((prev) => ({ ...prev, [sector.id]: true }))
                      }
                      className="h-full w-full object-cover brightness-[0.88] transition-transform duration-300 hover:scale-[1.03]"
                    />
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="text-xs font-semibold text-[#C4B5FD]">
                    خيار {sector.letter})
                  </div>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#F4F3F8]">
                    {sector.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A7A4B8]">
                    {sector.description}
                  </p>
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => onStart(sector.id)}
                    className={`mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#A78BFA] ${
                      isLocked
                        ? 'cursor-not-allowed border-[#2B273C] bg-[#1B1827] text-[#6B6682]'
                        : 'border-[#433D5E] bg-[#1B1827] text-[#F4F3F8] hover:border-[#7C3AED] hover:bg-[#7C3AED] hover:text-white'
                    }`}
                  >
                    <span>التقديم في قطاع {sector.name}</span>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
