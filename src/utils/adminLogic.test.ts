import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeAdminStats,
  filterSubmissions,
  verifyAdminCode,
} from './adminLogic';
import { gradeQuiz, type SubmissionRecord } from './quizLogic';

const SAMPLE_RECORDS: SubmissionRecord[] = [
  {
    referenceCode: 'SQR-1001',
    submittedAt: 1700000000000,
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
    referenceCode: 'SQR-1002',
    submittedAt: 1700000100000,
    applicant: {
      realName: 'فهد الحربي',
      robloxUsername: 'Fahad_Rbx',
      discordUsername: 'fahad.disc',
      age: '21',
      sector: 'patrol',
    },
    result: gradeQuiz({ policeModMeaning: 'a', vdmMeaning: 'b' }),
  },
  {
    referenceCode: 'SQR-1003',
    submittedAt: 1700000200000,
    applicant: {
      realName: 'خالد الشمري',
      robloxUsername: 'Khalid_99',
      discordUsername: 'khalid99',
      age: '18',
      sector: 'patrol',
    },
    result: gradeQuiz({ policeModMeaning: 'c', vdmMeaning: 'b' }),
  },
];

test('verifyAdminCode accepts exact code with optional whitespace and rejects wrong codes', () => {
  assert.equal(verifyAdminCode('ABDULL102030'), true);
  assert.equal(verifyAdminCode('  ABDULL102030  '), true);
  assert.equal(verifyAdminCode('abdull102030'), false);
  assert.equal(verifyAdminCode('ABDULL10203'), false);
  assert.equal(verifyAdminCode(''), false);
});

test('filterSubmissions filters by status, sector, and search query', () => {
  assert.equal(
    filterSubmissions(SAMPLE_RECORDS, { search: '', status: 'all', sector: 'all' }).length,
    3,
  );
  assert.equal(
    filterSubmissions(SAMPLE_RECORDS, { search: '', status: 'accepted', sector: 'all' }).length,
    2,
  );
  assert.equal(
    filterSubmissions(SAMPLE_RECORDS, { search: '', status: 'rejected', sector: 'all' }).length,
    1,
  );
  assert.equal(
    filterSubmissions(SAMPLE_RECORDS, { search: '', status: 'all', sector: 'patrol' }).length,
    2,
  );
  const bySearch = filterSubmissions(SAMPLE_RECORDS, {
    search: 'fahad_rbx',
    status: 'all',
    sector: 'all',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].referenceCode, 'SQR-1002');
});

test('computeAdminStats tallies accepted, rejected, and top sector accurately', () => {
  const stats = computeAdminStats(SAMPLE_RECORDS);
  assert.equal(stats.total, 3);
  assert.equal(stats.accepted, 2);
  assert.equal(stats.rejected, 1);
  assert.equal(stats.topSector, 'patrol');

  const empty = computeAdminStats([]);
  assert.equal(empty.total, 0);
  assert.equal(empty.accepted, 0);
  assert.equal(empty.rejected, 0);
  assert.equal(empty.topSector, null);
});
