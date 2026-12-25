import type { SectorId } from '../data/questions';
import type { SubmissionRecord } from './quizLogic';

export type RobloxScriptMode = 'local_list' | 'http_api';

export interface AcceptedPlayerEntry {
  username: string;
  sector: SectorId;
  referenceCode?: string;
}

export interface RobloxScriptOptions {
  mode: RobloxScriptMode;
  acceptedPlayers: AcceptedPlayerEntry[];
  whitelist: string[];
  kickUnverified: boolean;
  autoActivate: boolean;
  assignTeam: boolean;
  useDataStore: boolean;
  portalUrl: string;
  kickMessage: string;
  teamNames: Record<SectorId, string>;
  apiUrl: string;
}

export const DEFAULT_TEAM_NAMES: Record<SectorId, string> = {
  traffic: 'المرور',
  patrol: 'الدوريات',
  highway: 'أمن الطرق',
};

export const DEFAULT_KICK_MESSAGE =
  'عذراً، لم تقم بالتقديم أو لم يتم قبولك في بوابة التفعيل الرسمية.\nيرجى التقديم واجتياز الاختبار أولاً ثم إعادة الدخول للسيرفر.\nجميع الحقوق محفوظة © مود الشرطة SQR';

/**
 * Safely escapes arbitrary text into a valid Luau double-quoted string literal.
 */
export function escapeLuaString(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\r/g, '')
    .replace(/\n/g, '\\n');
}

/**
 * Extracts unique accepted Roblox players (case-insensitive dedup, newest sector wins).
 */
export function extractAcceptedPlayers(
  submissions: SubmissionRecord[],
  manualEntries: AcceptedPlayerEntry[] = [],
): AcceptedPlayerEntry[] {
  const seen = new Set<string>();
  const result: AcceptedPlayerEntry[] = [];

  for (const record of submissions) {
    if (record.result.status !== 'accepted') continue;
    const rawUsername = record.applicant.robloxUsername.trim();
    const key = rawUsername.toLowerCase();
    if (!rawUsername || seen.has(key)) continue;
    seen.add(key);
    result.push({
      username: rawUsername,
      sector: record.applicant.sector,
      referenceCode: record.referenceCode,
    });
  }

  for (const entry of manualEntries) {
    const rawUsername = entry.username.trim();
    const key = rawUsername.toLowerCase();
    if (!rawUsername || seen.has(key)) continue;
    seen.add(key);
    result.push({
      username: rawUsername,
      sector: entry.sector,
      referenceCode: entry.referenceCode,
    });
  }

  return result;
}

/**
 * Parses comma, semicolon, or newline separated Roblox usernames into a clean unique array.
 */
export function parseUsernameList(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(/[\n,;]+/)) {
    const trimmed = part.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
  }
  return result;
}

/**
 * Generates a production-ready Luau ServerScript for Roblox Studio.
 * Auto-activates accepted players and kicks players who have not applied / passed.
 */
export function generateRobloxScript(options: RobloxScriptOptions): string {
  const portalLine = options.portalUrl.trim()
    ? `\nرابط التقديم: ${options.portalUrl.trim()}`
    : '';
  const kickText = `${options.kickMessage.trim() || DEFAULT_KICK_MESSAGE}${portalLine}`;

  const whitelistLines = options.whitelist
    .map((name) => `\t["${escapeLuaString(name.toLowerCase())}"] = true, -- ${name}`)
    .join('\n');

  const acceptedLines = options.acceptedPlayers
    .map((player) => {
      const teamName = options.teamNames[player.sector] ?? DEFAULT_TEAM_NAMES[player.sector];
      const refComment = player.referenceCode ? ` (${player.referenceCode})` : '';
      return `\t["${escapeLuaString(player.username.toLowerCase())}"] = "${escapeLuaString(teamName)}", -- ${player.username}${refComment}`;
    })
    .join('\n');

  const httpSection =
    options.mode === 'http_api'
      ? `
-- جلب حالة القبول من رابط خارجي (يجب تفعيل Allow HTTP Requests في إعدادات اللعبة)
local function fetchRemoteStatus(username: string): (boolean, string?)
	if CONFIG.API_URL == "" then
		return false, nil
	end
	local separator = string.find(CONFIG.API_URL, "?", 1, true) and "&" or "?"
	local url = CONFIG.API_URL .. separator .. "username=" .. HttpService:UrlEncode(username)

	local ok, response = pcall(function()
		return HttpService:GetAsync(url)
	end)
	if not ok or type(response) ~= "string" then
		warn("[مود الشرطة SQR] تعذر الاتصال برابط التحقق للاعب: " .. username)
		return false, nil
	end

	local decodedOk, data = pcall(function()
		return HttpService:JSONDecode(response)
	end)
	if not decodedOk or type(data) ~= "table" then
		return false, nil
	end

	if data.accepted == true then
		return true, tostring(data.sector or CONFIG.DEFAULT_SECTOR)
	end
	return false, nil
end
`
      : '';

  const httpServiceDecl =
    options.mode === 'http_api' ? 'local HttpService = game:GetService("HttpService")\n' : '';

  const dataStoreInit = options.useDataStore
    ? `local activationStore = nil
do
	local ok, store = pcall(function()
		return DataStoreService:GetDataStore("SQR_Police_Activations_v1")
	end)
	if ok then
		activationStore = store
	else
		warn("[مود الشرطة SQR] تعذر تهيئة DataStoreService - فعّل Studio Access to API Services لاختباره في ستوديو.")
	end
end`
    : 'local activationStore = nil';

  const remoteCheckBlock =
    options.mode === 'http_api'
      ? `
	-- التحقق عبر الرابط الخارجي إذا لم يكن موجوداً في القائمة المحلية أو الذاكرة
	if not isAccepted then
		local remoteOk, remoteSector = fetchRemoteStatus(player.Name)
		if remoteOk then
			isAccepted = true
			assignedSector = remoteSector or CONFIG.DEFAULT_SECTOR
		end
	end`
      : '';

  return `--[[
	============================================================
	نظام التفعيل التلقائي والطرد لغير المقدمين
	مود الشرطة SQR — جميع الحقوق محفوظة © مود الشرطة SQR
	============================================================
	مكان الوضع في Roblox Studio:
	ServerScriptService -> أضف Script جديد -> الصق هذا الكود بالكامل

	ملاحظة مهمة:
	* إذا كنت تستخدم DataStoreService أو HttpService، فعّل من:
	  File -> Game Settings -> Security -> Allow HTTP Requests & Enable Studio Access to API Services
	============================================================
]]

local Players = game:GetService("Players")
local Teams = game:GetService("Teams")
local DataStoreService = game:GetService("DataStoreService")
${httpServiceDecl}
local CONFIG = {
	SERVER_NAME = "مود الشرطة SQR",
	RIGHTS_FOOTER = "جميع الحقوق محفوظة © مود الشرطة SQR",
	AUTO_ACTIVATE = ${options.autoActivate ? 'true' : 'false'},
	KICK_UNVERIFIED = ${options.kickUnverified ? 'true' : 'false'},
	ASSIGN_TEAM = ${options.assignTeam ? 'true' : 'false'},
	USE_DATASTORE = ${options.useDataStore ? 'true' : 'false'},
	DEFAULT_SECTOR = "${escapeLuaString(options.teamNames.patrol || DEFAULT_TEAM_NAMES.patrol)}",
	MODE = "${options.mode}",
	API_URL = "${escapeLuaString(options.mode === 'http_api' ? options.apiUrl.trim() : '')}",
	KICK_MESSAGE = "${escapeLuaString(kickText)}",
}

-- قائمة استثناءات الإدارة / المالك (لا يتم طردهم أبداً ويتم تفعيلهم تلقائياً)
local WHITELIST: { [string]: boolean } = {
${whitelistLines || '\t-- مثال: ["your_roblox_username"] = true,'}
}

-- قائمة اللاعبين المقبولين تلقائياً من بوابة مود الشرطة SQR
local ACCEPTED_PLAYERS: { [string]: string } = {
${acceptedLines || '\t-- أضف يوزرات المقبولين هنا أو سيتم توليدها تلقائياً من قائمة الإدارة'}
}

${dataStoreInit}
${httpSection}
local function getSavedActivation(userId: number): (boolean, string?)
	if not CONFIG.USE_DATASTORE or not activationStore then
		return false, nil
	end
	local ok, data = pcall(function()
		return activationStore:GetAsync("player_" .. tostring(userId))
	end)
	if ok and type(data) == "table" and data.activated == true then
		return true, tostring(data.sector or CONFIG.DEFAULT_SECTOR)
	end
	return false, nil
end

local function saveActivation(userId: number, sectorName: string)
	if not CONFIG.USE_DATASTORE or not activationStore then
		return
	end
	local ok, err = pcall(function()
		activationStore:SetAsync("player_" .. tostring(userId), {
			activated = true,
			sector = sectorName,
			updatedAt = os.time(),
			source = CONFIG.SERVER_NAME,
		})
	end)
	if not ok then
		warn("[مود الشرطة SQR] فشل حفظ التفعيل للاعب: " .. tostring(err))
	end
end

local function assignPlayerTeam(player: Player, sectorName: string)
	if not CONFIG.ASSIGN_TEAM then
		return
	end
	local targetTeam = Teams:FindFirstChild(sectorName)
	if targetTeam and targetTeam:IsA("Team") then
		player.Team = targetTeam
	else
		warn(string.format("[مود الشرطة SQR] لم يتم العثور على تيم باسم '%s' داخل مجلد Teams.", sectorName))
	end
end

local function activatePlayer(player: Player, sectorName: string, isAdminBypass: boolean)
	if CONFIG.AUTO_ACTIVATE then
		player:SetAttribute("SQR_Activated", true)
		player:SetAttribute("SQR_Sector", sectorName)
		player:SetAttribute("SQR_AdminBypass", isAdminBypass)
		player:SetAttribute("SQR_Rights", CONFIG.RIGHTS_FOOTER)
	end

	assignPlayerTeam(player, sectorName)

	if not isAdminBypass then
		saveActivation(player.UserId, sectorName)
	end

	print(string.format("[مود الشرطة SQR] تم تفعيل اللاعب %s تلقائياً في قطاع: %s", player.Name, sectorName))
end

local function onPlayerAdded(player: Player)
	local usernameKey = string.lower(player.Name)

	-- 1) التحقق من قائمة الاستثناءات للإدارة والمالك
	if WHITELIST[usernameKey] then
		local sector = ACCEPTED_PLAYERS[usernameKey] or CONFIG.DEFAULT_SECTOR
		activatePlayer(player, sector, true)
		return
	end

	local isAccepted = false
	local assignedSector = CONFIG.DEFAULT_SECTOR

	-- 2) التحقق من قائمة المقبولين الصادرة من موقع مود الشرطة SQR
	if ACCEPTED_PLAYERS[usernameKey] ~= nil then
		isAccepted = true
		assignedSector = ACCEPTED_PLAYERS[usernameKey]
	end

	-- 3) التحقق من التفعيل المحفوظ مسبقاً في DataStoreService
	if not isAccepted then
		local savedOk, savedSector = getSavedActivation(player.UserId)
		if savedOk then
			isAccepted = true
			assignedSector = savedSector or CONFIG.DEFAULT_SECTOR
		end
	end
${remoteCheckBlock}

	-- 4) تفعيل تلقائي إذا كان مقبولاً، أو طرد فوري إذا لم يتقدم
	if isAccepted then
		activatePlayer(player, assignedSector, false)
	elseif CONFIG.KICK_UNVERIFIED then
		warn(string.format("[مود الشرطة SQR] تم طرد اللاعب %s لعدم التقديم أو عدم القبول.", player.Name))
		player:Kick(CONFIG.KICK_MESSAGE)
	else
		player:SetAttribute("SQR_Activated", false)
		warn(string.format("[مود الشرطة SQR] اللاعب %s غير مفعّل (تم تعطيل الطرد في الإعدادات).", player.Name))
	end
end

Players.PlayerAdded:Connect(onPlayerAdded)

-- فحص اللاعبين المتصلين مسبقاً عند تشغيل السكربت في Studio
for _, player in ipairs(Players:GetPlayers()) do
	task.spawn(onPlayerAdded, player)
end

-- جميع الحقوق محفوظة © مود الشرطة SQR
`;
}
