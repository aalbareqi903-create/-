import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatApplicationSummary,
  formatCountdown,
  generateReferenceCode,
  getRemainingCooldownSeconds,
  gradeQuiz,
  normalizeDigits,
  validateAnswers,
  validateApplicant,
} from './quizLogic';

test('normalizeDigits converts Arabic-Indic and Eastern Arabic numerals', () => {
  assert.equal(normalizeDigits('١٨'), '18');
  assert.equal(normalizeDigits('٢٥'), '25');
  assert.equal(normalizeDigits('۰۹'), '09');
  assert.equal(normalizeDigits('18'), '18');
});

test('validateApplicant rejects empty fields and invalid inputs', () => {
  const emptyResult = validateApplicant({
    realName: '',
    robloxUsername: '',
    discordUsername: '',
    age: '',
    sector: '',
  });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.realName);
  assert.ok(emptyResult.errors.robloxUsername);
  assert.ok(emptyResult.errors.discordUsername);
  assert.ok(emptyResult.errors.age);
  assert.ok(emptyResult.errors.sector);

  const badAge = validateApplicant({
    realName: 'أحمد محمد',
    robloxUsername: 'Ahmad_SQR',
    discordUsername: 'ahmad_sqr',
    age: 'ثمانية عشر',
    sector: 'traffic',
  });
  assert.equal(badAge.isValid, false);
  assert.ok(badAge.errors.age);

  const spaceUser = validateApplicant({
    realName: 'أحمد محمد',
    robloxUsername: 'Ahmad SQR',
    discordUsername: 'ahmad sqr',
    age: '18',
    sector: 'patrol',
  });
  assert.equal(spaceUser.isValid, false);
  assert.ok(spaceUser.errors.robloxUsername);
  assert.ok(spaceUser.errors.discordUsername);
});

test('validateApplicant accepts valid data including Arabic-Indic age digits', () => {
  const validResult = validateApplicant({
    realName: 'فهد العتيبي',
    robloxUsername: 'Fahad_SQR99',
    discordUsername: 'fahad.sqr',
    age: '١٨',
    sector: 'highway',
  });
  assert.equal(validResult.isValid, true);
  assert.equal(validResult.normalizedAge, '18');
  assert.equal(Object.keys(validResult.errors).length, 0);
});

test('validateAnswers requires both exam questions to be answered', () => {
  assert.equal(validateAnswers({}).isValid, false);
  assert.equal(validateAnswers({ policeModMeaning: 'c' }).isValid, false);
  assert.equal(
    validateAnswers({ policeModMeaning: 'c', vdmMeaning: 'a' }).isValid,
    true,
  );
});

test('gradeQuiz accepts 0/2 errors and 1/2 errors, rejects 2/2 errors with 5-minute cooldown', () => {
  const perfect = gradeQuiz({ policeModMeaning: 'c', vdmMeaning: 'a' });
  assert.equal(perfect.status, 'accepted');
  assert.equal(perfect.errorCount, 0);
  assert.equal(perfect.correctCount, 2);
  assert.equal(perfect.cooldownSeconds, 0);

  const oneWrong = gradeQuiz({ policeModMeaning: 'c', vdmMeaning: 'b' });
  assert.equal(oneWrong.status, 'accepted');
  assert.equal(oneWrong.errorCount, 1);
  assert.equal(oneWrong.correctCount, 1);
  assert.equal(oneWrong.cooldownSeconds, 0);
  assert.deepEqual(oneWrong.wrongQuestionIds, ['vdmMeaning']);

  const twoWrong = gradeQuiz({ policeModMeaning: 'a', vdmMeaning: 'b' });
  assert.equal(twoWrong.status, 'rejected');
  assert.equal(twoWrong.errorCount, 2);
  assert.equal(twoWrong.correctCount, 0);
  assert.equal(twoWrong.cooldownSeconds, 300);
  assert.deepEqual(twoWrong.wrongQuestionIds, ['policeModMeaning', 'vdmMeaning']);
});

test('cooldown timer helpers compute remaining seconds and format MM:SS', () => {
  const now = 1_000_000;
  assert.equal(getRemainingCooldownSeconds(null, now), 0);
  assert.equal(getRemainingCooldownSeconds(now - 1000, now), 0);
  assert.equal(getRemainingCooldownSeconds(now + 300_000, now), 300);
  assert.equal(getRemainingCooldownSeconds(now + 61_200, now), 62);

  assert.equal(formatCountdown(300), '05:00');
  assert.equal(formatCountdown(299), '04:59');
  assert.equal(formatCountdown(5), '00:05');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-12), '00:00');
});

test('generateReferenceCode and formatApplicationSummary include required fields', () => {
  const ref = generateReferenceCode(123456);
  assert.match(ref, /^SQR-\d{4}$/);

  const summary = formatApplicationSummary({
    referenceCode: 'SQR-4456',
    submittedAt: 1700000000000,
    applicant: {
      realName: 'سعود الدوسري',
      robloxUsername: 'Saud_SQR',
      discordUsername: 'saud.sqr',
      age: '20',
      sector: 'patrol',
    },
    result: gradeQuiz({ policeModMeaning: 'c', vdmMeaning: 'a' }),
  });

  assert.ok(summary.includes('SQR-4456'));
  assert.ok(summary.includes('مقبول'));
  assert.ok(summary.includes('سعود الدوسري'));
  assert.ok(summary.includes('Saud_SQR'));
  assert.ok(summary.includes('saud.sqr'));
  assert.ok(summary.includes('الدوريات'));
  assert.ok(summary.includes('0 / 2'));
  assert.ok(summary.includes('حقوق مود الشرطة SQR'));
});
