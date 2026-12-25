import {
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Code2,
  Copy,
  Eye,
  EyeOff,
  LogOut,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { SECTORS } from '../data/questions';
import {
  computeAdminStats,
  filterSubmissions,
  verifyAdminCode,
  type AdminSectorFilter,
  type AdminStatusFilter,
} from '../utils/adminLogic';
import {
  formatApplicationSummary,
  formatCountdown,
  getSectorName,
  type SubmissionRecord,
} from '../utils/quizLogic';
import { RobloxScriptBuilder } from './RobloxScriptBuilder';
import { SqrBadge } from './SqrBadge';

interface AdminPanelProps {
  isUnlocked: boolean;
  submissions: SubmissionRecord[];
  remainingCooldown: number;
  onUnlock: () => void;
  onLock: () => void;
  onClearCooldown: () => void;
  onDeleteSubmission: (referenceCode: string) => void;
  onClearAllSubmissions: () => void;
}

type AdminTab = 'submissions' | 'script';

export function AdminPanel({
  isUnlocked,
  submissions,
  remainingCooldown,
  onUnlock,
  onLock,
  onClearCooldown,
  onDeleteSubmission,
  onClearAllSubmissions,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('submissions');
  const [codeInput, setCodeInput] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [codeError, setCodeError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<AdminStatusFilter>('all');
  const [sectorFilter, setSectorFilter] = useState<AdminSectorFilter>('all');
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const stats = useMemo(() => computeAdminStats(submissions), [submissions]);

  const filteredSubmissions = useMemo(
    () =>
      filterSubmissions(submissions, {
        search,
        status: statusFilter,
        sector: sectorFilter,
      }),
    [submissions, search, statusFilter, sectorFilter],
  );

  const handleLogin = (event: React.FormEvent) => {
    event.preventDefault();
    if (!codeInput.trim()) {
      setCodeError('يرجى إدخال رمز الدخول إلى قائمة الإدارة.');
      return;
    }
    if (!verifyAdminCode(codeInput)) {
      setCodeError('رمز الدخول غير صحيح. يرجى التحقق والمحاولة مرة أخرى.');
      return;
    }
    setCodeError('');
    setCodeInput('');
    onUnlock();
  };

  const handleCopyRecord = async (record: SubmissionRecord) => {
    const text = formatApplicationSummary(record);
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
    setCopiedRef(record.referenceCode);
    window.setTimeout(() => {
      setCopiedRef((prev) => (prev === record.referenceCode ? null : prev));
    }, 2000);
  };

  if (!isUnlocked) {
    return (
      <section className="mx-auto max-w-md py-6 sm:py-12">
        <form
          onSubmit={handleLogin}
          noValidate
          className="rounded-2xl border border-[#2B273C] bg-[#14121D] p-6 sm:p-8"
        >
          <div className="mx-auto flex justify-center">
            <SqrBadge className="h-20 w-20 ring-2 ring-[#8B5CF6]/70" />
          </div>

          <h1 className="mt-5 text-center font-display text-2xl font-extrabold text-[#F4F3F8]">
            قائمة الإدارة
          </h1>
          <p className="mt-1.5 text-center text-sm text-[#A7A4B8]">
            هذه القائمة مخصصة لإدارة مود الشرطة{' '}
            <bdi dir="ltr" className="font-semibold text-[#C4B5FD]">
              SQR
            </bdi>
            . أدخل رمز الدخول للمتابعة.
          </p>

          <div className="mt-6">
            <label
              htmlFor="adminCode"
              className="mb-2 block text-sm font-bold text-[#F4F3F8]"
            >
              رمز الدخول
            </label>
            <div className="relative">
              <input
                id="adminCode"
                name="adminCode"
                type={showCode ? 'text' : 'password'}
                dir="ltr"
                autoComplete="off"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  if (codeError) setCodeError('');
                }}
                placeholder="أدخل رمز الإدارة"
                aria-invalid={Boolean(codeError)}
                aria-describedby={codeError ? 'adminCode-error' : undefined}
                className={`min-h-[46px] w-full rounded-lg border bg-[#0B0A10] py-2.5 pr-4 pl-11 text-center font-mono-num text-sm tracking-widest text-[#F4F3F8] placeholder:text-center placeholder:font-sans placeholder:tracking-normal placeholder:text-[#6B6682] transition-colors focus:border-[#7C3AED] focus:outline-2 focus:outline-[#7C3AED]/60 ${
                  codeError ? 'border-[#DC2626]' : 'border-[#2B273C] hover:border-[#433D5E]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowCode((prev) => !prev)}
                aria-label={showCode ? 'إخفاء رمز الدخول' : 'إظهار رمز الدخول'}
                className="absolute top-1/2 left-2.5 -translate-y-1/2 rounded-md p-1.5 text-[#A7A4B8] transition-colors hover:bg-[#2B273C] hover:text-[#F4F3F8] focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
              >
                {showCode ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {codeError && (
              <p
                id="adminCode-error"
                role="alert"
                className="mt-2 text-xs font-medium text-[#FCA5A5]"
              >
                {codeError}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#7C3AED] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 focus-visible:outline-[#C4B5FD]"
          >
            دخول إلى قائمة الإدارة
          </button>
        </form>
      </section>
    );
  }

  const formatTimestamp = (ms: number) => {
    try {
      return new Intl.DateTimeFormat('ar-SA', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date(ms));
    } catch {
      return '';
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#2B273C] pb-5 sm:flex-row sm:items-end">
        <div className="flex items-center gap-3.5">
          <SqrBadge className="h-12 w-12 shrink-0" />
          <div>
            <p className="text-xs font-semibold text-[#C4B5FD]">
              مود الشرطة <bdi dir="ltr">SQR</bdi> · صلاحية الإدارة
            </p>
            <h1 className="mt-0.5 font-display text-2xl font-extrabold text-[#F4F3F8] sm:text-3xl">
              قائمة الإدارة
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {remainingCooldown > 0 && (
            <button
              type="button"
              onClick={onClearCooldown}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DC2626]/50 bg-[#7F1D1D]/25 px-4 py-2 text-xs font-bold text-[#FCA5A5] whitespace-nowrap transition-colors hover:bg-[#7F1D1D]/45 focus-visible:outline-2 focus-visible:outline-[#FCA5A5]"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                إلغاء الانتظار (<bdi dir="ltr" className="font-mono-num">{formatCountdown(remainingCooldown)}</bdi>)
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onLock}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#433D5E] bg-[#1B1827] px-4 py-2 text-xs font-semibold text-[#D4D6DE] whitespace-nowrap transition-colors hover:border-[#7C3AED] hover:text-white focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>قفل القائمة</span>
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="أقسام قائمة الإدارة"
        className="inline-flex w-full max-w-md items-center gap-1 rounded-xl border border-[#2B273C] bg-[#14121D] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'submissions'}
          onClick={() => setActiveTab('submissions')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#A78BFA] ${
            activeTab === 'submissions'
              ? 'bg-[#7C3AED] text-white'
              : 'text-[#A7A4B8] hover:text-[#F4F3F8]'
          }`}
        >
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
          <span>سجل الطلبات</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'script'}
          onClick={() => setActiveTab('script')}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#A78BFA] ${
            activeTab === 'script'
              ? 'bg-[#7C3AED] text-white'
              : 'text-[#A7A4B8] hover:text-[#F4F3F8]'
          }`}
        >
          <Code2 className="h-4 w-4" aria-hidden="true" />
          <span>سكربت روبلوكس</span>
        </button>
      </div>

      {activeTab === 'script' ? (
        <RobloxScriptBuilder submissions={submissions} />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[#2B273C] bg-[#14121D] p-4">
              <p className="text-xs font-medium text-[#A7A4B8]">إجمالي الطلبات</p>
              <p className="mt-1.5 font-mono-num text-2xl font-bold text-[#F4F3F8]">
                {stats.total}
              </p>
            </div>
            <div className="rounded-xl border border-[#2B273C] bg-[#14121D] p-4">
              <p className="text-xs font-medium text-[#A7A4B8]">المقبولين</p>
              <p className="mt-1.5 font-mono-num text-2xl font-bold text-[#6EE7B7]">
                {stats.accepted}
              </p>
            </div>
            <div className="rounded-xl border border-[#2B273C] bg-[#14121D] p-4">
              <p className="text-xs font-medium text-[#A7A4B8]">غير المقبولين</p>
              <p className="mt-1.5 font-mono-num text-2xl font-bold text-[#FCA5A5]">
                {stats.rejected}
              </p>
            </div>
            <div className="rounded-xl border border-[#2B273C] bg-[#14121D] p-4">
              <p className="text-xs font-medium text-[#A7A4B8]">أكثر قطاع طلباً</p>
              <p className="mt-1.5 font-display text-xl font-bold text-[#C4B5FD]">
                {stats.topSector ? getSectorName(stats.topSector) : '—'}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#2B273C] bg-[#14121D]">
            <div className="flex flex-col gap-3 border-b border-[#2B273C] p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative flex-1 lg:max-w-sm">
                <Search
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#8B86A3]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث بالاسم، روبلوكس، ديسكورد، أو الرقم"
                  aria-label="البحث في طلبات التفعيل"
                  className="min-h-[40px] w-full rounded-lg border border-[#2B273C] bg-[#0B0A10] py-2 pr-9 pl-3 text-sm text-[#F4F3F8] placeholder:text-[#6B6682] focus:border-[#7C3AED] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  role="group"
                  aria-label="تصفية حسب الحالة"
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0B0A10] p-1"
                >
                  {(
                    [
                      { id: 'all', label: 'الكل' },
                      { id: 'accepted', label: 'مقبول' },
                      { id: 'rejected', label: 'غير مقبول' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#A78BFA] ${
                        statusFilter === tab.id
                          ? 'bg-[#7C3AED] text-white'
                          : 'text-[#A7A4B8] hover:text-[#F4F3F8]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <select
                  aria-label="تصفية حسب القطاع"
                  value={sectorFilter}
                  onChange={(e) => setSectorFilter(e.target.value as AdminSectorFilter)}
                  className="min-h-[38px] rounded-lg border border-[#2B273C] bg-[#0B0A10] px-3 py-1.5 text-xs font-semibold text-[#F4F3F8] focus:border-[#7C3AED] focus:outline-none"
                >
                  <option value="all">جميع القطاعات</option>
                  {SECTORS.map((sector) => (
                    <option key={sector.id} value={sector.id}>
                      {sector.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredSubmissions.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-semibold text-[#D4D6DE]">
                  {submissions.length === 0
                    ? 'لا توجد طلبات تفعيل مسجلة حتى الآن.'
                    : 'لا توجد نتائج مطابقة لخيارات البحث أو التصفية.'}
                </p>
                <p className="mt-1 text-xs text-[#8B86A3]">
                  {submissions.length === 0
                    ? 'ستظهر الطلبات الجديدة هنا فور إرسال الاختبار، ويمكنك فتح تبويب سكربت روبلوكس مباشرة.'
                    : 'جرّب تغيير نص البحث أو إعادة ضبط الفلاتر.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-right text-sm">
                  <thead>
                    <tr className="border-b border-[#2B273C] bg-[#0B0A10]/70 text-xs font-semibold text-[#A7A4B8]">
                      <th className="px-4 py-3">رقم الطلب</th>
                      <th className="px-4 py-3">الاسم الحقيقي</th>
                      <th className="px-4 py-3">روبلوكس</th>
                      <th className="px-4 py-3">ديسكورد</th>
                      <th className="px-4 py-3">العمر</th>
                      <th className="px-4 py-3">القطاع</th>
                      <th className="px-4 py-3">الأخطاء</th>
                      <th className="px-4 py-3">الحالة</th>
                      <th className="px-4 py-3 text-left">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2B273C]">
                    {filteredSubmissions.map((record) => {
                      const isAccepted = record.result.status === 'accepted';
                      const isCopied = copiedRef === record.referenceCode;
                      return (
                        <tr key={record.referenceCode} className="hover:bg-[#1B1827]/70">
                          <td className="px-4 py-3">
                            <div dir="ltr" className="font-mono-num inline-block font-semibold text-[#F4F3F8]">
                              {record.referenceCode}
                            </div>
                            <div className="text-[11px] text-[#8B86A3]">
                              {formatTimestamp(record.submittedAt)}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-medium text-[#F4F3F8]">
                            {record.applicant.realName}
                          </td>
                          <td className="px-4 py-3">
                            <span dir="ltr" className="font-mono-num inline-block text-xs text-[#D4D6DE]">
                              {record.applicant.robloxUsername}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span dir="ltr" className="font-mono-num inline-block text-xs text-[#D4D6DE]">
                              {record.applicant.discordUsername}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono-num text-[#D4D6DE]">
                            {record.applicant.age}
                          </td>
                          <td className="px-4 py-3 text-[#D4D6DE]">
                            {getSectorName(record.applicant.sector)}
                          </td>
                          <td className="px-4 py-3">
                            <span dir="ltr" className="font-mono-num inline-block text-xs font-semibold text-[#D4D6DE]">
                              {record.result.errorCount} / {record.result.totalQuestions}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {isAccepted ? (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#6EE7B7]">
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                مقبول
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#FCA5A5]">
                                <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                غير مقبول
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyRecord(record)}
                                aria-label={`نسخ طلب ${record.referenceCode}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#433D5E] bg-[#1B1827] text-[#D4D6DE] transition-colors hover:border-[#7C3AED] hover:text-white focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
                              >
                                {isCopied ? (
                                  <Check className="h-3.5 w-3.5 text-[#6EE7B7]" aria-hidden="true" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteSubmission(record.referenceCode)}
                                aria-label={`حذف طلب ${record.referenceCode}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#433D5E] bg-[#1B1827] text-[#A7A4B8] transition-colors hover:border-[#DC2626] hover:bg-[#7F1D1D]/30 hover:text-[#FCA5A5] focus-visible:outline-2 focus-visible:outline-[#FCA5A5]"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {submissions.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2B273C] bg-[#0B0A10]/60 px-4 py-3 text-xs">
                <span className="text-[#A7A4B8]">
                  عرض {filteredSubmissions.length} من أصل {submissions.length} طلب
                </span>

                {confirmClearAll ? (
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#FCA5A5]">تأكيد مسح جميع الطلبات؟</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClearAllSubmissions();
                        setConfirmClearAll(false);
                      }}
                      className="rounded-md bg-[#DC2626] px-3 py-1 font-bold text-white hover:bg-[#B91C1C]"
                    >
                      نعم، امسح الكل
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="rounded-md border border-[#433D5E] bg-[#1B1827] px-3 py-1 font-semibold text-[#D4D6DE] hover:bg-[#2B273C]"
                    >
                      إلغاء
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="font-semibold text-[#FCA5A5] hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-[#FCA5A5]"
                  >
                    مسح جميع الطلبات
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
