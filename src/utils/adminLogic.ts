import type { SectorId } from '../data/questions';
import type { SubmissionRecord } from './quizLogic';

export const ADMIN_ACCESS_CODE = 'ABDULL102030';

export const ADMIN_STORAGE_KEYS = {
  submissions: 'sqr_police_submissions',
  unlockedSession: 'sqr_police_admin_unlocked',
} as const;

export type AdminStatusFilter = 'all' | 'accepted' | 'rejected';
export type AdminSectorFilter = 'all' | SectorId;

export interface AdminFilterOptions {
  search: string;
  status: AdminStatusFilter;
  sector: AdminSectorFilter;
}

export interface AdminStats {
  total: number;
  accepted: number;
  rejected: number;
  topSector: SectorId | null;
}

/**
 * Verifies the admin panel access code (trimmed exact match).
 */
export function verifyAdminCode(input: string): boolean {
  return input.trim() === ADMIN_ACCESS_CODE;
}

/**
 * Filters submissions by search query, status, and sector.
 */
export function filterSubmissions(
  submissions: SubmissionRecord[],
  options: AdminFilterOptions,
): SubmissionRecord[] {
  const query = options.search.trim().toLowerCase();

  return submissions.filter((record) => {
    if (options.status !== 'all' && record.result.status !== options.status) {
      return false;
    }

    if (options.sector !== 'all' && record.applicant.sector !== options.sector) {
      return false;
    }

    if (!query) {
      return true;
    }

    const haystack = [
      record.referenceCode,
      record.applicant.realName,
      record.applicant.robloxUsername,
      record.applicant.discordUsername,
      record.applicant.age,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(query);
  });
}

/**
 * Computes summary counts and the most requested sector across submissions.
 */
export function computeAdminStats(submissions: SubmissionRecord[]): AdminStats {
  let accepted = 0;
  let rejected = 0;
  const sectorCounts: Record<SectorId, number> = {
    traffic: 0,
    patrol: 0,
    highway: 0,
  };

  for (const record of submissions) {
    if (record.result.status === 'accepted') {
      accepted += 1;
    } else {
      rejected += 1;
    }
    sectorCounts[record.applicant.sector] =
      (sectorCounts[record.applicant.sector] ?? 0) + 1;
  }

  let topSector: SectorId | null = null;
  let topCount = 0;
  for (const [sector, count] of Object.entries(sectorCounts) as Array<[SectorId, number]>) {
    if (count > topCount) {
      topCount = count;
      topSector = sector;
    }
  }

  return {
    total: submissions.length,
    accepted,
    rejected,
    topSector,
  };
}
