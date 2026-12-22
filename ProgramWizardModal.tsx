import React, { useMemo, useState } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Check,
  Search,
  AlertCircle,
} from 'lucide-react';
import {
  AUDIENCE_TRACK_LABELS_AR,
  AudienceTrack,
  EQUIPMENT_LABELS_AR,
  EquipmentType,
  Exercise,
  FitnessGoal,
  GOAL_LABELS_AR,
  LEVEL_LABELS_AR,
  LOCATION_LABELS_AR,
  MUSCLE_LABELS_AR,
  MuscleGroup,
  RESTRICTION_LABELS_AR,
  RestrictionId,
  TrainingLevel,
  TrainingLocation,
  UserProfile,
  WorkoutProgram,
} from '../types/fitness';
import { generateCustomProgram } from '../utils/programGenerator';

interface ProgramWizardModalProps {
  open: boolean;
  profile: UserProfile;
  exercises: Exercise[];
  onClose: () => void;
  onConfirm: (program: WorkoutProgram, profilePatch: Partial<UserProfile>) => void;
}

const ALL_GOALS: FitnessGoal[] = [
  'muscle_gain',
  'strength',
  'fat_loss',
  'maintain',
  'tone_fitness',
  'recomp',
  'lower_body_glutes',
  'mobility_flex',
  'general_health',
];

const FOCUS_MUSCLES: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'biceps',
  'triceps',
  'abs',
  'legs',
  'glutes',
  'full_body',
  'cardio',
  'mobility',
];

const ALL_RESTRICTIONS: RestrictionId[] = ['knee', 'lower_back', 'shoulder', 'wrist'];
const DURATION_OPTIONS = [20, 30, 45, 60, 75, 90];

export const ProgramWizardModal: React.FC<ProgramWizardModalProps> = ({
  open,
  profile,
  exercises,
  onClose,
  onConfirm,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [goal, setGoal] = useState<FitnessGoal>(profile.goal);
  const [level, setLevel] = useState<TrainingLevel>(profile.level);
  const [audienceTrack, setAudienceTrack] = useState<AudienceTrack>('general');
  const [daysPerWeek, setDaysPerWeek] = useState<number>(profile.trainingDaysPerWeek || 3);
  const [sessionDurationMin, setSessionDurationMin] = useState<number>(profile.sessionDurationMin || 45);
  const [location, setLocation] = useState<TrainingLocation>(profile.trainingLocation ?? 'both');
  const [equipment, setEquipment] = useState<EquipmentType>(profile.equipment);
  const [focusMuscles, setFocusMuscles] = useState<MuscleGroup[]>(profile.focusMuscles ?? []);
  const [restrictions, setRestrictions] = useState<RestrictionId[]>(profile.restrictions ?? []);
  const [excludedIds, setExcludedIds] = useState<string[]>(profile.excludedExerciseIds ?? []);
  const [excludeQuery, setExcludeQuery] = useState('');

  const exMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const previewProgram = useMemo(
    () =>
      generateCustomProgram(
        {
          goal,
          level,
          daysPerWeek,
          sessionDurationMin,
          location,
          equipment,
          focusMuscles,
          restrictions,
          excludedExerciseIds: excludedIds,
          audienceTrack,
        },
        exercises
      ),
    [
      goal,
      level,
      daysPerWeek,
      sessionDurationMin,
      location,
      equipment,
      focusMuscles,
      restrictions,
      excludedIds,
      audienceTrack,
      exercises,
    ]
  );

  const searchableExercises = useMemo(() => {
    const q = excludeQuery.trim().toLowerCase();
    if (!q) return exercises.slice(0, 12);
    return exercises
      .filter(
        (ex) =>
          ex.nameAr.toLowerCase().includes(q) ||
          MUSCLE_LABELS_AR[ex.muscleGroup].includes(q)
      )
      .slice(0, 16);
  }, [exercises, excludeQuery]);

  if (!open) return null;

  const toggleFocusMuscle = (m: MuscleGroup) => {
    setFocusMuscles((prev) =>
      prev.includes(m) ? prev.filter((item) => item !== m) : [...prev, m]
    );
  };

  const toggleRestriction = (r: RestrictionId) => {
    setRestrictions((prev) =>
      prev.includes(r) ? prev.filter((item) => item !== r) : [...prev, r]
    );
  };

  const toggleExcluded = (id: string) => {
    setExcludedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    onConfirm(previewProgram, {
      goal,
      level,
      trainingDaysPerWeek: daysPerWeek,
      sessionDurationMin,
      trainingLocation: location,
      equipment,
      focusMuscles,
      restrictions,
      excludedExerciseIds: excludedIds,
      onboardingCompleted: true,
      weeklyGoalSessions: daysPerWeek,
      monthlyGoalSessions: daysPerWeek * 4,
    });
    setStep(1);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wizard-modal-title"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-3xl border-t border-x border-[var(--t-line)] bg-[var(--t-surface-modal)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* الرأس */}
        <div className="flex items-center justify-between gap-2 border-b border-[var(--t-line)] px-4 py-3">
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-[10px] font-semibold text-[var(--t-accent-light)]">
              <Sparkles className="h-3 w-3" />
              <span>الخطوة {step} من 4</span>
            </p>
            <h2 id="wizard-modal-title" className="truncate text-sm font-bold text-[var(--t-text)]">
              اصنع برنامجك الذكي
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق المعالج"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--t-line)] text-[var(--t-text-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* مؤشر التقدم */}
        <div className="grid grid-cols-4 gap-1 px-4 pt-2.5">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= step ? 'bg-[var(--t-accent)]' : 'bg-[var(--t-surface-deep)]'
              }`}
            />
          ))}
        </div>

        {/* المحتوى */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4">
          {step === 1 && (
            <>
              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">1) ما هدفك الرئيسي؟</h3>
                <p className="mt-0.5 text-[11px] text-[var(--t-text-muted)]">
                  لا نختار البرنامج حسب الجنس وحده — هدفك وراحتك هما الأهم.
                </p>
                <div className="mt-2.5 grid grid-cols-1 gap-1.5">
                  {ALL_GOALS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGoal(g)}
                      className={`flex min-h-[42px] items-center justify-between rounded-xl border px-3 py-2 text-right text-xs cursor-pointer ${
                        goal === g
                          ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] font-bold text-[var(--t-accent-light)]'
                          : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text)]'
                      }`}
                    >
                      <span>{GOAL_LABELS_AR[g]}</span>
                      {goal === g && <Check className="h-4 w-4 shrink-0 text-[var(--t-accent)]" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">2) مستواك الحالي</h3>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(['beginner', 'intermediate', 'advanced'] as TrainingLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`min-h-[40px] rounded-xl border text-xs cursor-pointer ${
                        level === lvl
                          ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] font-bold text-[var(--t-accent-light)]'
                          : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
                      }`}
                    >
                      {LEVEL_LABELS_AR[lvl]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">3) وصف المسار (اختياري)</h3>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(['general', 'women_optional', 'men_optional'] as AudienceTrack[]).map((tr) => (
                    <button
                      key={tr}
                      type="button"
                      onClick={() => setAudienceTrack(tr)}
                      className={`min-h-[38px] rounded-xl border px-1.5 text-[10px] cursor-pointer ${
                        audienceTrack === tr
                          ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] font-bold text-[var(--t-accent-light)]'
                          : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
                      }`}
                    >
                      {AUDIENCE_TRACK_LABELS_AR[tr]}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">كم يوماً في الأسبوع؟</h3>
                <div className="mt-2 grid grid-cols-5 gap-1.5">
                  {[2, 3, 4, 5, 6].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDaysPerWeek(d)}
                      className={`tabular-nums min-h-[44px] rounded-xl border text-sm font-bold cursor-pointer ${
                        daysPerWeek === d
                          ? 'border-[var(--t-accent)] bg-[var(--t-accent)] text-[var(--t-accent-ink)]'
                          : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text)]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">مدة التمرين الواحد (دقيقة)</h3>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {DURATION_OPTIONS.map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => setSessionDurationMin(min)}
                      className={`tabular-nums min-h-[40px] rounded-xl border text-xs cursor-pointer ${
                        sessionDurationMin === min
                          ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] font-bold text-[var(--t-accent-light)]'
                          : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
                      }`}
                    >
                      {min} دقيقة
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">أين تتمرن؟</h3>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(['home', 'gym', 'both'] as TrainingLocation[]).map((loc) => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => {
                        setLocation(loc);
                        if (loc === 'home' && equipment === 'full_gym') {
                          setEquipment('home_bodyweight');
                        }
                      }}
                      className={`min-h-[40px] rounded-xl border px-1.5 text-[11px] cursor-pointer ${
                        location === loc
                          ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] font-bold text-[var(--t-accent-light)]'
                          : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
                      }`}
                    >
                      {LOCATION_LABELS_AR[loc]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">المعدات المتوفرة لديك</h3>
                <div className="mt-2 grid grid-cols-1 gap-1.5">
                  {(Object.keys(EQUIPMENT_LABELS_AR) as EquipmentType[]).map((eq) => (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => setEquipment(eq)}
                      className={`flex min-h-[40px] items-center justify-between rounded-xl border px-3 text-xs cursor-pointer ${
                        equipment === eq
                          ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] font-bold text-[var(--t-accent-light)]'
                          : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text)]'
                      }`}
                    >
                      <span>{EQUIPMENT_LABELS_AR[eq]}</span>
                      {equipment === eq && <Check className="h-4 w-4 text-[var(--t-accent)]" />}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">
                  مناطق تريد التركيز عليها أكثر (اختياري)
                </h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FOCUS_MUSCLES.map((m) => {
                    const active = focusMuscles.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => toggleFocusMuscle(m)}
                        className={`min-h-[34px] rounded-lg border px-2.5 text-[11px] cursor-pointer ${
                          active
                            ? 'border-[var(--t-accent)] bg-[var(--t-accent)] font-bold text-[var(--t-accent-ink)]'
                            : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
                        }`}
                      >
                        {MUSCLE_LABELS_AR[m]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">
                  هل لديك حساسية أو ألم في منطقة معينة؟ (اختياري)
                </h3>
                <p className="mt-0.5 text-[11px] text-[var(--t-text-muted)]">
                  سنستبعد التمارين المجهدة لهذه المناطق تلقائياً من الاقتراح.
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1.5">
                  {ALL_RESTRICTIONS.map((r) => {
                    const active = restrictions.includes(r);
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggleRestriction(r)}
                        className={`flex min-h-[40px] items-center justify-between rounded-xl border px-3 text-xs cursor-pointer ${
                          active
                            ? 'border-[var(--t-warn)] bg-[var(--t-warn-bg)] font-bold text-[var(--t-warn)]'
                            : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text)]'
                        }`}
                      >
                        <span>{RESTRICTION_LABELS_AR[r]}</span>
                        {active && <Check className="h-3.5 w-3.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">
                  استبعاد تمارين لا تفضلها ({excludedIds.length})
                </h3>
                <div className="relative mt-2">
                  <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--t-text-subtle)]" />
                  <input
                    type="search"
                    value={excludeQuery}
                    onChange={(e) => setExcludeQuery(e.target.value)}
                    placeholder="ابحث عن تمرين لاستبعاده..."
                    className="obsidian-input h-9 w-full pr-8 pl-3 text-xs"
                  />
                </div>
                <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-2">
                  {searchableExercises.map((ex) => {
                    const isExcluded = excludedIds.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggleExcluded(ex.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-right text-[11px] cursor-pointer ${
                          isExcluded
                            ? 'bg-[var(--t-danger-bg)] text-[var(--t-danger)]'
                            : 'bg-[var(--t-surface)] text-[var(--t-text)]'
                        }`}
                      >
                        <span className="truncate">{ex.nameAr}</span>
                        <span className="shrink-0 text-[10px]">
                          {isExcluded ? 'مستبعد' : 'متاح'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="rounded-xl border border-[var(--t-line-accent)] bg-[var(--t-surface-elevated)] p-3">
                <p className="text-[10px] font-semibold text-[var(--t-accent-light)]">
                  معاينة برنامجك المقترح
                </p>
                <h3 className="mt-0.5 text-sm font-bold text-[var(--t-text)]">
                  {previewProgram.nameAr}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--t-text-muted)]">
                  {previewProgram.descriptionAr}
                </p>
              </div>

              <div className="space-y-2">
                {previewProgram.days.map((day) => (
                  <div
                    key={day.id}
                    className="rounded-xl border border-[var(--t-line)] bg-[var(--t-surface)] p-3"
                  >
                    <p className="text-[10px] text-[var(--t-accent-light)]">
                      اليوم {day.dayNumber} · {day.estimatedMin} دقيقة
                    </p>
                    <h4 className="text-xs font-bold text-[var(--t-text)]">{day.titleAr}</h4>
                    <ul className="mt-1.5 space-y-1 text-[11px] text-[var(--t-text-muted)]">
                      {day.exercises.map((slot) => (
                        <li key={slot.exerciseId} className="flex items-center justify-between gap-2">
                          <span className="truncate text-[var(--t-text)]">
                            {exMap.get(slot.exerciseId)?.nameAr ?? slot.exerciseId}
                          </span>
                          <span className="tabular-nums shrink-0 text-[10px]">
                            {slot.sets}×{slot.repsMin}-{slot.repsMax}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2 rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-3 text-[11px] text-[var(--t-text-muted)]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--t-accent)]" />
                <span>
                  البرنامج أداة تنظيم شخصية قابلة للتعديل اليدوي في أي وقت، ولا يغني عن استشارة مختص عند وجود إصابات، ولا نَعِد بنتائج مضمونة أو حرق دهون موضعي.
                </span>
              </div>
            </>
          )}
        </div>

        {/* أزرار التنقل */}
        <div className="flex items-center gap-2 border-t border-[var(--t-line)] bg-[var(--t-surface-modal)] px-4 py-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
              className="ghost-btn inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl px-3.5 text-xs cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
              <span>السابق</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="ghost-btn min-h-[44px] rounded-xl px-3.5 text-xs cursor-pointer"
            >
              إلغاء
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : s))}
              className="gold-btn inline-flex min-h-[44px] flex-1 items-center justify-center gap-1 rounded-xl text-xs cursor-pointer"
            >
              <span>التالي</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              className="gold-btn inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl text-xs cursor-pointer"
            >
              <Check className="h-4 w-4" />
              <span>اعتماد البرنامج والبدء</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
