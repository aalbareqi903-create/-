import { useEffect, useState } from 'react';
import { ActivationForm } from './components/ActivationForm';
import { AdminPanel } from './components/AdminPanel';
import { ExamStep } from './components/ExamStep';
import { Footer } from './components/Footer';
import { Header, type AppView } from './components/Header';
import { HeroLanding } from './components/HeroLanding';
import { ResultView } from './components/ResultView';
import { StepProgress } from './components/StepProgress';
import type { SectorId } from './data/questions';
import { ADMIN_STORAGE_KEYS } from './utils/adminLogic';
import {
  STORAGE_KEYS,
  generateReferenceCode,
  getRemainingCooldownSeconds,
  getSectorName,
  gradeQuiz,
  validateAnswers,
  validateApplicant,
  type AnswerErrors,
  type ApplicantErrors,
  type ApplicantInfo,
  type QuizAnswers,
  type SubmissionRecord,
} from './utils/quizLogic';

const EMPTY_APPLICANT: ApplicantInfo = {
  realName: '',
  robloxUsername: '',
  discordUsername: '',
  age: '',
  sector: '',
};

function readStoredCooldown(): number | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.cooldownUntil);
    if (!raw) return null;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readStoredSubmission(): SubmissionRecord | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.lastSubmission);
    if (!raw) return null;
    return JSON.parse(raw) as SubmissionRecord;
  } catch {
    return null;
  }
}

function readStoredSubmissions(): SubmissionRecord[] {
  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEYS.submissions);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed as SubmissionRecord[];
      }
    }
    const legacy = readStoredSubmission();
    return legacy ? [legacy] : [];
  } catch {
    return [];
  }
}

function readAdminUnlocked(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_STORAGE_KEYS.unlockedSession) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [cooldownUntil, setCooldownUntil] = useState<number | null>(() => readStoredCooldown());
  const [remainingCooldown, setRemainingCooldown] = useState<number>(() =>
    getRemainingCooldownSeconds(readStoredCooldown()),
  );
  const [lastSubmission, setLastSubmission] = useState<SubmissionRecord | null>(() =>
    readStoredSubmission(),
  );
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>(() =>
    readStoredSubmissions(),
  );
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => readAdminUnlocked());

  const [view, setView] = useState<AppView>(() => {
    const storedCooldown = readStoredCooldown();
    if (getRemainingCooldownSeconds(storedCooldown) > 0) {
      return 'result';
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      return 'details';
    }
    return 'intro';
  });

  const [applicant, setApplicant] = useState<ApplicantInfo>(EMPTY_APPLICANT);
  const [applicantErrors, setApplicantErrors] = useState<ApplicantErrors>({});
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [answerErrors, setAnswerErrors] = useState<AnswerErrors>({});

  useEffect(() => {
    if (!cooldownUntil) {
      setRemainingCooldown(0);
      return;
    }

    const updateTimer = () => {
      const remaining = getRemainingCooldownSeconds(cooldownUntil);
      setRemainingCooldown(remaining);
      if (remaining <= 0) {
        setCooldownUntil(null);
        try {
          window.localStorage.removeItem(STORAGE_KEYS.cooldownUntil);
        } catch {
          // ignore storage errors
        }
      }
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 500);
    return () => window.clearInterval(intervalId);
  }, [cooldownUntil]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStart = (preselectedSector?: SectorId) => {
    if (remainingCooldown > 0) {
      setView('result');
      scrollToTop();
      return;
    }
    if (preselectedSector) {
      setApplicant((prev) => ({ ...prev, sector: preselectedSector }));
      setApplicantErrors((prev) => {
        const next = { ...prev };
        delete next.sector;
        return next;
      });
    }
    setView('details');
    scrollToTop();
  };

  const handleNavigate = (target: AppView) => {
    if (target === 'exam') {
      if (remainingCooldown > 0) {
        setView('result');
        scrollToTop();
        return;
      }
      const validation = validateApplicant(applicant);
      if (!validation.isValid) {
        setApplicantErrors(validation.errors);
        setView('details');
        scrollToTop();
        return;
      }
    }
    if (target === 'details' && remainingCooldown > 0) {
      setView('result');
      scrollToTop();
      return;
    }
    setView(target);
    scrollToTop();
  };

  const handleApplicantChange = (field: keyof ApplicantInfo, value: string) => {
    setApplicant((prev) => ({ ...prev, [field]: value }));
    if (applicantErrors[field]) {
      setApplicantErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleNextToExam = () => {
    const validation = validateApplicant(applicant);
    if (!validation.isValid) {
      setApplicantErrors(validation.errors);
      return;
    }
    setApplicant((prev) => ({ ...prev, age: validation.normalizedAge }));
    setApplicantErrors({});
    setView('exam');
    scrollToTop();
  };

  const handleSelectAnswer = (
    questionId: 'policeModMeaning' | 'vdmMeaning',
    optionId: 'a' | 'b' | 'c' | 'd',
  ) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    if (answerErrors[questionId]) {
      setAnswerErrors((prev) => {
        const next = { ...prev };
        delete next[questionId];
        return next;
      });
    }
  };

  const handleSubmitExam = () => {
    const applicantValidation = validateApplicant(applicant);
    if (!applicantValidation.isValid || !applicant.sector) {
      setApplicantErrors(applicantValidation.errors);
      setView('details');
      scrollToTop();
      return;
    }

    const answerValidation = validateAnswers(answers);
    if (!answerValidation.isValid) {
      setAnswerErrors(answerValidation.errors);
      return;
    }

    const result = gradeQuiz(answers);
    const now = Date.now();
    const record: SubmissionRecord = {
      referenceCode: generateReferenceCode(now),
      submittedAt: now,
      applicant: {
        realName: applicant.realName.trim(),
        robloxUsername: applicant.robloxUsername.trim(),
        discordUsername: applicant.discordUsername.trim(),
        age: applicantValidation.normalizedAge,
        sector: applicant.sector,
      },
      result,
    };

    setLastSubmission(record);
    setSubmissions((prev) => {
      const next = [record, ...prev].slice(0, 500);
      try {
        window.localStorage.setItem(ADMIN_STORAGE_KEYS.submissions, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    try {
      window.localStorage.setItem(STORAGE_KEYS.lastSubmission, JSON.stringify(record));
    } catch {
      // ignore storage errors
    }

    if (result.status === 'rejected') {
      const unlockAt = now + result.cooldownSeconds * 1000;
      setCooldownUntil(unlockAt);
      setRemainingCooldown(result.cooldownSeconds);
      try {
        window.localStorage.setItem(STORAGE_KEYS.cooldownUntil, String(unlockAt));
      } catch {
        // ignore storage errors
      }
    }

    setAnswerErrors({});
    setView('result');
    scrollToTop();
  };

  const handleRetry = () => {
    if (remainingCooldown > 0) return;
    setApplicant(EMPTY_APPLICANT);
    setApplicantErrors({});
    setAnswers({});
    setAnswerErrors({});
    setLastSubmission(null);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.lastSubmission);
    } catch {
      // ignore storage errors
    }
    setView('details');
    scrollToTop();
  };

  const handleUnlockAdmin = () => {
    setAdminUnlocked(true);
    try {
      window.sessionStorage.setItem(ADMIN_STORAGE_KEYS.unlockedSession, '1');
    } catch {
      // ignore storage errors
    }
  };

  const handleLockAdmin = () => {
    setAdminUnlocked(false);
    try {
      window.sessionStorage.removeItem(ADMIN_STORAGE_KEYS.unlockedSession);
    } catch {
      // ignore storage errors
    }
  };

  const handleClearCooldown = () => {
    setCooldownUntil(null);
    setRemainingCooldown(0);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.cooldownUntil);
    } catch {
      // ignore storage errors
    }
  };

  const handleDeleteSubmission = (referenceCode: string) => {
    setSubmissions((prev) => {
      const next = prev.filter((item) => item.referenceCode !== referenceCode);
      try {
        window.localStorage.setItem(ADMIN_STORAGE_KEYS.submissions, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
    if (lastSubmission?.referenceCode === referenceCode) {
      setLastSubmission(null);
      try {
        window.localStorage.removeItem(STORAGE_KEYS.lastSubmission);
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleClearAllSubmissions = () => {
    setSubmissions([]);
    setLastSubmission(null);
    try {
      window.localStorage.removeItem(ADMIN_STORAGE_KEYS.submissions);
      window.localStorage.removeItem(STORAGE_KEYS.lastSubmission);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0A10] text-[#F4F3F8]">
      <Header
        currentView={view}
        hasCooldown={remainingCooldown > 0}
        hasResult={Boolean(lastSubmission)}
        onNavigate={handleNavigate}
        onStart={() => handleStart()}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8">
        {view === 'intro' ? (
          <HeroLanding
            remainingCooldown={remainingCooldown}
            onStart={handleStart}
            onViewCooldown={() => {
              setView('result');
              scrollToTop();
            }}
          />
        ) : view === 'admin' ? (
          <div className="py-8 sm:py-12">
            <AdminPanel
              isUnlocked={adminUnlocked}
              submissions={submissions}
              remainingCooldown={remainingCooldown}
              onUnlock={handleUnlockAdmin}
              onLock={handleLockAdmin}
              onClearCooldown={handleClearCooldown}
              onDeleteSubmission={handleDeleteSubmission}
              onClearAllSubmissions={handleClearAllSubmissions}
            />
          </div>
        ) : (
          <div className="py-8 sm:py-12">
            <StepProgress currentStep={view} />

            {view === 'details' && (
              <ActivationForm
                applicant={applicant}
                errors={applicantErrors}
                onChange={handleApplicantChange}
                onBack={() => handleNavigate('intro')}
                onNext={handleNextToExam}
              />
            )}

            {view === 'exam' && (
              <ExamStep
                applicantName={applicant.realName.trim() || 'متقدم'}
                sectorName={applicant.sector ? getSectorName(applicant.sector) : 'غير محدد'}
                answers={answers}
                errors={answerErrors}
                onSelectAnswer={handleSelectAnswer}
                onBack={() => handleNavigate('details')}
                onSubmit={handleSubmitExam}
              />
            )}

            {view === 'result' && (
              <ResultView
                submission={lastSubmission}
                remainingCooldown={remainingCooldown}
                onRetry={handleRetry}
                onHome={() => handleNavigate('intro')}
              />
            )}
          </div>
        )}
      </main>

      <Footer onOpenAdmin={() => handleNavigate('admin')} />
    </div>
  );
}
