import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeQuiz, type SubmissionRecord } from './quizLogic';
import {
  DEFAULT_KICK_MESSAGE,
  DEFAULT_TEAM_NAMES,
  escapeLuaString,
  extractAcceptedPlayers,
  generateRobloxScript,
  parseUsernameList,
} from './robloxScript';

const SAMPLE_SUBMISSIONS: SubmissionRecord[] = [
  {
    referenceCode: 'SQR-1010',
    submittedAt: 1700000200000,
    applicant: {
      realName: 'سعود العتيبي',
      robloxUsername: 'Saud_SQR',
      discordUsername: 'saud.sqr',
      age: '19',
      sector: 'traffic',
    },
    result: gradeQuiz({ policeModMeaning: 'c', vdmMeaning: 'a' }),
  },
  {
    referenceCode: 'SQR-1011',
    submittedAt: 1700000100000,
    applicant: {
      realName: 'فهد الحربي',
      robloxUsername: 'Fahad_Bad',
      discordUsername: 'fahad.bad',
      age: '20',
      sector: 'patrol',
    },
    result: gradeQuiz({ policeModMeaning: 'a', vdmMeaning: 'b' }),
  },
  {
    referenceCode: 'SQR-1012',
    submittedAt: 1700000000000,
    applicant: {
      realName: 'سعود مكرر',
      robloxUsername: 'saud_sqr',
      discordUsername: 'saud2',
      age: '19',
      sector: 'highway',
    },
    result: gradeQuiz({ policeModMeaning: 'c', vdmMeaning: 'a' }),
  },
];

test('escapeLuaString escapes quotes, backslashes, and newlines', () => {
  assert.equal(escapeLuaString('say "hi"\\now\nline2'), 'say \\"hi\\"\\\\now\\nline2');
});

test('extractAcceptedPlayers keeps only accepted players and deduplicates case-insensitively', () => {
  const accepted = extractAcceptedPlayers(SAMPLE_SUBMISSIONS, [
    { username: 'Manual_Officer', sector: 'highway' },
    { username: 'SAUD_SQR', sector: 'patrol' },
  ]);
  assert.equal(accepted.length, 2);
  assert.equal(accepted[0].username, 'Saud_SQR');
  assert.equal(accepted[0].sector, 'traffic');
  assert.equal(accepted[1].username, 'Manual_Officer');
  assert.equal(accepted[1].sector, 'highway');
});

test('parseUsernameList splits cleanly across commas and newlines without duplicates', () => {
  const parsed = parseUsernameList('Abdull_SQR, owner_1\nabdull_sqr; mod_2');
  assert.deepEqual(parsed, ['Abdull_SQR', 'owner_1', 'mod_2']);
});

test('generateRobloxScript includes accepted table, kick logic, whitelist, and SQR copyrights', () => {
  const script = generateRobloxScript({
    mode: 'local_list',
    acceptedPlayers: [{ username: 'Saud_SQR', sector: 'traffic', referenceCode: 'SQR-1010' }],
    whitelist: ['Abdull_SQR'],
    kickUnverified: true,
    autoActivate: true,
    assignTeam: true,
    useDataStore: true,
    portalUrl: 'https://sqr-police.example',
    kickMessage: DEFAULT_KICK_MESSAGE,
    teamNames: DEFAULT_TEAM_NAMES,
    apiUrl: '',
  });

  assert.ok(script.includes('جميع الحقوق محفوظة © مود الشرطة SQR'));
  assert.ok(script.includes('["saud_sqr"] = "المرور"'));
  assert.ok(script.includes('["abdull_sqr"] = true'));
  assert.ok(script.includes('player:Kick(CONFIG.KICK_MESSAGE)'));
  assert.ok(script.includes('KICK_UNVERIFIED = true'));
  assert.ok(script.includes('https://sqr-police.example'));
  assert.ok(!script.includes('GetService("HttpService")'));
});

test('generateRobloxScript enables HttpService block in http_api mode', () => {
  const script = generateRobloxScript({
    mode: 'http_api',
    acceptedPlayers: [],
    whitelist: [],
    kickUnverified: true,
    autoActivate: true,
    assignTeam: true,
    useDataStore: true,
    portalUrl: '',
    kickMessage: DEFAULT_KICK_MESSAGE,
    teamNames: DEFAULT_TEAM_NAMES,
    apiUrl: 'https://api.example.com/check',
  });

  assert.ok(script.includes('GetService("HttpService")'));
  assert.ok(script.includes('https://api.example.com/check'));
  assert.ok(script.includes('fetchRemoteStatus'));
});
