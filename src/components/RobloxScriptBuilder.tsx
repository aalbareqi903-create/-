import { Check, Code2, Copy, Download, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SECTORS, type SectorId } from '../data/questions';
import type { SubmissionRecord } from '../utils/quizLogic';
import {
  DEFAULT_KICK_MESSAGE,
  DEFAULT_TEAM_NAMES,
  extractAcceptedPlayers,
  generateRobloxScript,
  parseUsernameList,
  type AcceptedPlayerEntry,
  type RobloxScriptMode,
} from '../utils/robloxScript';

interface RobloxScriptBuilderProps {
  submissions: SubmissionRecord[];
}

export function RobloxScriptBuilder({ submissions }: RobloxScriptBuilderProps) {
  const [mode, setMode] = useState<RobloxScriptMode>('local_list');
  const [autoActivate, setAutoActivate] = useState(true);
  const [kickUnverified, setKickUnverified] = useState(true);
  const [assignTeam, setAssignTeam] = useState(true);
  const [useDataStore, setUseDataStore] = useState(true);
  const [portalUrl, setPortalUrl] = useState(() =>
    typeof window !== 'undefined' ? window.location.origin : '',
  );
  const [apiUrl, setApiUrl] = useState('');
  const [kickMessage, setKickMessage] = useState(DEFAULT_KICK_MESSAGE);
  const [whitelistRaw, setWhitelistRaw] = useState('');
  const [teamNames, setTeamNames] = useState<Record<SectorId, string>>(DEFAULT_TEAM_NAMES);

  const [manualEntries, setManualEntries] = useState<AcceptedPlayerEntry[]>([]);
  const [manualUsername, setManualUsername] = useState('');
  const [manualSector, setManualSector] = useState<SectorId>('patrol');
  const [manualError, setManualError] = useState('');
  const [copied, setCopied] = useState(false);

  const acceptedPlayers = useMemo(
    () => extractAcceptedPlayers(submissions, manualEntries),
    [submissions, manualEntries],
  );

  const whitelist = useMemo(() => parseUsernameList(whitelistRaw), [whitelistRaw]);

  const generatedScript = useMemo(
    () =>
      generateRobloxScript({
        mode,
        acceptedPlayers,
        whitelist,
        kickUnverified,
        autoActivate,
        assignTeam,
        useDataStore,
        portalUrl,
        kickMessage,
        teamNames,
        apiUrl,
      }),
    [
      mode,
      acceptedPlayers,
      whitelist,
      kickUnverified,
      autoActivate,
      assignTeam,
      useDataStore,
      portalUrl,
      kickMessage,
      teamNames,
      apiUrl,
    ],
  );

  const handleAddManual = () => {
    const clean = manualUsername.trim();
    if (clean.length < 3 || /\s/.test(clean)) {
      setManualError('يرجى إدخال يوزر روبلوكس صحيح بدون مسافات.');
      return;
    }
    setManualError('');
    setManualEntries((prev) => {
      if (prev.some((item) => item.username.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      return [{ username: clean, sector: manualSector }, ...prev];
    });
    setManualUsername('');
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(generatedScript);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = generatedScript;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const handleDownloadLua = () => {
    const blob = new Blob([generatedScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'SQR_AutoActivate_And_Kick.server.lua';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-[#2B273C] bg-[#14121D] p-5">
          <h2 className="font-display text-lg font-bold text-[#F4F3F8]">
            إعدادات سكربت روبلوكس ستوديو
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#A7A4B8]">
            يتولى السكربت تفعيل المقبولين تلقائياً وطرد أي لاعب لم يتقدم أو غير مقبول بحقوق مود الشرطة{' '}
            <bdi dir="ltr" className="text-[#C4B5FD]">SQR</bdi>.
          </p>

          <div className="mt-4">
            <span className="mb-2 block text-xs font-semibold text-[#D4D6DE]">طريقة التحقق</span>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-[#0B0A10] p-1">
              <button
                type="button"
                onClick={() => setMode('local_list')}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'local_list'
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#A7A4B8] hover:text-[#F4F3F8]'
                }`}
              >
                قائمة مدمجة (فوري)
              </button>
              <button
                type="button"
                onClick={() => setMode('http_api')}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'http_api'
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#A7A4B8] hover:text-[#F4F3F8]'
                }`}
              >
                ربط خارجي HttpService
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 border-t border-[#2B273C] pt-4 text-sm">
            {[
              {
                id: 'autoActivate',
                label: 'تفعيل اللاعب تلقائياً عند الدخول',
                checked: autoActivate,
                onChange: setAutoActivate,
              },
              {
                id: 'kickUnverified',
                label: 'طرد أي لاعب لم يتقدم أو غير مقبول',
                checked: kickUnverified,
                onChange: setKickUnverified,
              },
              {
                id: 'assignTeam',
                label: 'إدخال اللاعب في تيم القطاع تلقائياً',
                checked: assignTeam,
                onChange: setAssignTeam,
              },
              {
                id: 'useDataStore',
                label: 'حفظ التفعيل في DataStoreService',
                checked: useDataStore,
                onChange: setUseDataStore,
              },
            ].map((toggle) => (
              <label
                key={toggle.id}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-[#2B273C] bg-[#1B1827] px-3.5 py-2.5 text-xs font-medium text-[#F4F3F8] transition-colors hover:border-[#433D5E]"
              >
                <span>{toggle.label}</span>
                <input
                  type="checkbox"
                  checked={toggle.checked}
                  onChange={(e) => toggle.onChange(e.target.checked)}
                  className="h-4 w-4 accent-[#7C3AED]"
                />
              </label>
            ))}
          </div>

          {assignTeam && (
            <div className="mt-5 space-y-2.5 border-t border-[#2B273C] pt-4">
              <span className="block text-xs font-semibold text-[#D4D6DE]">
                أسماء التيمات داخل مجلد Teams
              </span>
              <div className="grid grid-cols-3 gap-2">
                {SECTORS.map((sector) => (
                  <div key={sector.id}>
                    <label
                      htmlFor={`team-${sector.id}`}
                      className="mb-1 block text-[11px] text-[#A7A4B8]"
                    >
                      {sector.name}
                    </label>
                    <input
                      id={`team-${sector.id}`}
                      type="text"
                      value={teamNames[sector.id]}
                      onChange={(e) =>
                        setTeamNames((prev) => ({ ...prev, [sector.id]: e.target.value }))
                      }
                      className="w-full rounded-md border border-[#2B273C] bg-[#0B0A10] px-2.5 py-1.5 text-xs text-[#F4F3F8] focus:border-[#7C3AED] focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'http_api' && (
            <div className="mt-5 border-t border-[#2B273C] pt-4">
              <label
                htmlFor="roblox-api-url"
                className="mb-1.5 block text-xs font-semibold text-[#D4D6DE]"
              >
                رابط التحقق (JSON API يرجع accepted / sector)
              </label>
              <input
                id="roblox-api-url"
                type="url"
                dir="ltr"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="https://example.com/api/check"
                className="w-full rounded-lg border border-[#2B273C] bg-[#0B0A10] px-3 py-2 text-xs text-[#F4F3F8] placeholder:text-[#6B6682] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          )}

          <div className="mt-5 space-y-3 border-t border-[#2B273C] pt-4">
            <div>
              <label
                htmlFor="portal-url"
                className="mb-1.5 block text-xs font-semibold text-[#D4D6DE]"
              >
                رابط بوابة التقديم في رسالة الطرد
              </label>
              <input
                id="portal-url"
                type="text"
                dir="ltr"
                value={portalUrl}
                onChange={(e) => setPortalUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-[#2B273C] bg-[#0B0A10] px-3 py-2 text-xs text-[#F4F3F8] placeholder:text-[#6B6682] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="kick-message"
                className="mb-1.5 block text-xs font-semibold text-[#D4D6DE]"
              >
                رسالة الطرد لغير المقدمين
              </label>
              <textarea
                id="kick-message"
                rows={3}
                value={kickMessage}
                onChange={(e) => setKickMessage(e.target.value)}
                className="w-full rounded-lg border border-[#2B273C] bg-[#0B0A10] px-3 py-2 text-xs leading-relaxed text-[#F4F3F8] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-whitelist"
                className="mb-1.5 block text-xs font-semibold text-[#D4D6DE]"
              >
                استثناءات الإدارة والمالك (يوزر في كل سطر أو بفاصلة)
              </label>
              <textarea
                id="admin-whitelist"
                rows={2}
                dir="ltr"
                value={whitelistRaw}
                onChange={(e) => setWhitelistRaw(e.target.value)}
                placeholder="Abdull_SQR, OwnerUsername"
                className="w-full rounded-lg border border-[#2B273C] bg-[#0B0A10] px-3 py-2 text-xs text-[#F4F3F8] placeholder:text-[#6B6682] focus:border-[#7C3AED] focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#2B273C] bg-[#14121D] p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#F4F3F8]">
              إضافة يوزر مقبول يدوياً للسكربت
            </h3>
            <span className="font-mono-num text-xs text-[#C4B5FD]">
              {acceptedPlayers.length} مدمج
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              dir="ltr"
              value={manualUsername}
              onChange={(e) => {
                setManualUsername(e.target.value);
                if (manualError) setManualError('');
              }}
              placeholder="RobloxUsername"
              aria-label="يوزر روبلوكس للإضافة اليدوية"
              className="flex-1 rounded-lg border border-[#2B273C] bg-[#0B0A10] px-3 py-2 text-xs text-[#F4F3F8] placeholder:text-[#6B6682] focus:border-[#7C3AED] focus:outline-none"
            />
            <select
              value={manualSector}
              onChange={(e) => setManualSector(e.target.value as SectorId)}
              aria-label="اختيار القطاع للإضافة اليدوية"
              className="rounded-lg border border-[#2B273C] bg-[#0B0A10] px-2.5 py-2 text-xs text-[#F4F3F8] focus:border-[#7C3AED] focus:outline-none"
            >
              {SECTORS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAddManual}
              className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg bg-[#7C3AED] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#6D28D9]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>إضافة</span>
            </button>
          </div>
          {manualError && (
            <p role="alert" className="mt-1.5 text-xs text-[#FCA5A5]">
              {manualError}
            </p>
          )}

          {manualEntries.length > 0 && (
            <ul className="mt-3 divide-y divide-[#2B273C] rounded-lg border border-[#2B273C] bg-[#0B0A10]">
              {manualEntries.map((entry) => (
                <li
                  key={entry.username}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <span dir="ltr" className="font-mono-num text-[#F4F3F8]">
                    {entry.username}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#A7A4B8]">{teamNames[entry.sector]}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setManualEntries((prev) =>
                          prev.filter((item) => item.username !== entry.username),
                        )
                      }
                      aria-label={`حذف ${entry.username}`}
                      className="rounded p-1 text-[#A7A4B8] hover:bg-[#7F1D1D]/40 hover:text-[#FCA5A5]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex flex-col rounded-2xl border border-[#2B273C] bg-[#14121D] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2B273C] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Code2 className="h-4 w-4 text-[#C4B5FD]" aria-hidden="true" />
            <div>
              <h3 className="font-mono-num text-sm font-semibold text-[#F4F3F8]" dir="ltr">
                SQR_AutoActivate_And_Kick.server.lua
              </h3>
              <p className="text-[11px] text-[#A7A4B8]">
                ضعه داخل <bdi dir="ltr" className="text-[#D4D6DE]">ServerScriptService</bdi> في Roblox Studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadLua}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#433D5E] bg-[#1B1827] px-3 py-1.5 text-xs font-semibold text-[#F4F3F8] whitespace-nowrap transition-colors hover:border-[#7C3AED] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تحميل .lua</span>
            </button>
            <button
              type="button"
              onClick={handleCopyScript}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#7C3AED] px-4 py-1.5 text-xs font-bold text-white whitespace-nowrap transition-colors hover:bg-[#6D28D9]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#86EFAC]" aria-hidden="true" />
                  <span>تم النسخ</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>نسخ السكربت</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="max-h-[620px] flex-1 overflow-auto bg-[#09080E] p-4">
          <pre
            dir="ltr"
            className="font-mono-num text-left text-[12px] leading-[1.65] text-[#E2E0EC] select-all whitespace-pre"
          >
            <code>{generatedScript}</code>
          </pre>
        </div>

        <ol className="grid gap-2 border-t border-[#2B273C] bg-[#14121D] px-5 py-3.5 text-xs text-[#A7A4B8] sm:grid-cols-3">
          <li>
            <span className="font-bold text-[#C4B5FD]">1.</span> افتح Roblox Studio ثم مجلد{' '}
            <bdi dir="ltr" className="text-[#F4F3F8]">ServerScriptService</bdi>.
          </li>
          <li>
            <span className="font-bold text-[#C4B5FD]">2.</span> أضف <bdi dir="ltr" className="text-[#F4F3F8]">Script</bdi> جديد والصق الكود المنسوخ بالكامل.
          </li>
          <li>
            <span className="font-bold text-[#C4B5FD]">3.</span> فعّل صلاحية API Services من إعدادات اللعبة لحفظ التفعيل.
          </li>
        </ol>
      </div>
    </div>
  );
}
