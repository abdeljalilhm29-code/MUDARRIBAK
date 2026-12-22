import { INITIAL_EXERCISES } from '../data/exercises';
import { INITIAL_ARABIC_FOODS } from '../data/foods';
import { INITIAL_ARTICLES, INITIAL_PROGRAMS } from '../data/programs';
import { AppDataState } from '../types/fitness';
import { getTodayISO } from './calculations';

const STORAGE_KEY = 'personal_coach_ar_state_v1';

function offsetDateISO(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createInitialState(): AppDataState {
  const today = getTodayISO();

  return {
    profile: {
      id: 'local-user-1',
      name: 'أحمد العلي',
      email: 'ahmed.athlete@example.com',
      role: 'admin',
      gender: 'male',
      age: 26,
      heightCm: 178,
      weightKg: 76.4,
      targetWeightKg: 80,
      level: 'intermediate',
      goal: 'muscle_gain',
      trainingDaysPerWeek: 4,
      sessionDurationMin: 60,
      equipment: 'full_gym',
      activityLevel: 'moderate',
      dailyWaterLitersGoal: 3.2,
      trainingLocation: 'both',
      focusMuscles: [],
      restrictions: [],
      excludedExerciseIds: [],
      onboardingCompleted: false,
      weeklyGoalSessions: 4,
      monthlyGoalSessions: 16,
      optionalHealthNote: { enabled: false, trackingMode: 'none' },
      createdAt: offsetDateISO(42),
    },
    selectedProgramId: 'prog-hypertrophy-int',
    customWorkingWeights: {
      'ex-chest-bench': 60,
      'ex-back-barbell-row': 50,
      'ex-shoulders-db-press': 16,
      'ex-legs-barbell-squat': 80,
      'ex-legs-rdl': 60,
      'ex-biceps-barbell-curl': 25,
      'ex-triceps-pushdown': 20,
    },
    dismissedSuggestions: {},
    exercises: INITIAL_EXERCISES,
    foods: INITIAL_ARABIC_FOODS,
    programs: INITIAL_PROGRAMS,
    // سجل أولي واقعي لتجربة الرسوم البيانية واقتراحات المدرب الذكي مباشرة
    sessions: [
      {
        id: 'sess-seed-1',
        date: offsetDateISO(10),
        programId: 'prog-hypertrophy-int',
        programDayId: 'day-upper-a',
        dayTitleAr: 'الجزء العلوي (أ) — صدر وظهر وأكتاف',
        durationSec: 3420,
        totalVolumeKg: 5460,
        completed: true,
        entries: [
          {
            exerciseId: 'ex-chest-bench',
            exerciseNameAr: 'ضغط الصدر بالبار المستوي',
            targetSets: 4,
            targetRepsMin: 6,
            targetRepsMax: 10,
            sets: [
              { setNumber: 1, weightKg: 60, reps: 10, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 60, reps: 10, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 60, reps: 10, completed: true, goodForm: true },
              { setNumber: 4, weightKg: 60, reps: 10, completed: true, goodForm: true },
            ],
          },
          {
            exerciseId: 'ex-back-barbell-row',
            exerciseNameAr: 'التجديف بالبار من الانحناء',
            targetSets: 4,
            targetRepsMin: 8,
            targetRepsMax: 10,
            sets: [
              { setNumber: 1, weightKg: 50, reps: 10, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 50, reps: 10, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 50, reps: 10, completed: true, goodForm: true },
              { setNumber: 4, weightKg: 50, reps: 10, completed: true, goodForm: true },
            ],
          },
          {
            exerciseId: 'ex-shoulders-db-press',
            exerciseNameAr: 'ضغط الأكتاف بالدمبل جالساً',
            targetSets: 3,
            targetRepsMin: 8,
            targetRepsMax: 12,
            sets: [
              { setNumber: 1, weightKg: 16, reps: 12, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 16, reps: 11, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 16, reps: 10, completed: true, goodForm: true },
            ],
          },
        ],
      },
      {
        id: 'sess-seed-2',
        date: offsetDateISO(7),
        programId: 'prog-hypertrophy-int',
        programDayId: 'day-lower-a',
        dayTitleAr: 'الجزء السفلي (أ) — أرجل وسمانة وبطن',
        durationSec: 3180,
        totalVolumeKg: 4920,
        completed: true,
        entries: [
          {
            exerciseId: 'ex-legs-barbell-squat',
            exerciseNameAr: 'القرفصاء بالبار الخلفي (السكوات)',
            targetSets: 4,
            targetRepsMin: 6,
            targetRepsMax: 10,
            sets: [
              { setNumber: 1, weightKg: 75, reps: 10, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 75, reps: 10, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 75, reps: 9, completed: true, goodForm: true },
              { setNumber: 4, weightKg: 75, reps: 9, completed: true, goodForm: true },
            ],
          },
          {
            exerciseId: 'ex-legs-rdl',
            exerciseNameAr: 'الرفعة الرومانية بالدمبل أو البار',
            targetSets: 3,
            targetRepsMin: 8,
            targetRepsMax: 12,
            sets: [
              { setNumber: 1, weightKg: 60, reps: 11, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 60, reps: 10, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 60, reps: 10, completed: true, goodForm: true },
            ],
          },
        ],
      },
      {
        id: 'sess-seed-3',
        date: offsetDateISO(3),
        programId: 'prog-hypertrophy-int',
        programDayId: 'day-upper-a',
        dayTitleAr: 'الجزء العلوي (أ) — صدر وظهر وأكتاف',
        durationSec: 3510,
        totalVolumeKg: 5820,
        completed: true,
        entries: [
          {
            exerciseId: 'ex-chest-bench',
            exerciseNameAr: 'ضغط الصدر بالبار المستوي',
            targetSets: 4,
            targetRepsMin: 6,
            targetRepsMax: 10,
            sets: [
              { setNumber: 1, weightKg: 60, reps: 10, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 60, reps: 10, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 60, reps: 10, completed: true, goodForm: true },
              { setNumber: 4, weightKg: 60, reps: 10, completed: true, goodForm: true },
            ],
          },
          {
            exerciseId: 'ex-back-barbell-row',
            exerciseNameAr: 'التجديف بالبار من الانحناء',
            targetSets: 4,
            targetRepsMin: 8,
            targetRepsMax: 10,
            sets: [
              { setNumber: 1, weightKg: 50, reps: 10, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 50, reps: 10, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 50, reps: 10, completed: true, goodForm: true },
              { setNumber: 4, weightKg: 50, reps: 10, completed: true, goodForm: true },
            ],
          },
          {
            exerciseId: 'ex-shoulders-db-press',
            exerciseNameAr: 'ضغط الأكتاف بالدمبل جالساً',
            targetSets: 3,
            targetRepsMin: 8,
            targetRepsMax: 12,
            sets: [
              { setNumber: 1, weightKg: 16, reps: 12, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 16, reps: 12, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 16, reps: 11, completed: true, goodForm: true },
            ],
          },
        ],
      },
      {
        id: 'sess-seed-4',
        date: offsetDateISO(1),
        programId: 'prog-hypertrophy-int',
        programDayId: 'day-lower-a',
        dayTitleAr: 'الجزء السفلي (أ) — أرجل وسمانة وبطن',
        durationSec: 3340,
        totalVolumeKg: 5380,
        completed: true,
        entries: [
          {
            exerciseId: 'ex-legs-barbell-squat',
            exerciseNameAr: 'القرفصاء بالبار الخلفي (السكوات)',
            targetSets: 4,
            targetRepsMin: 6,
            targetRepsMax: 10,
            sets: [
              { setNumber: 1, weightKg: 80, reps: 10, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 80, reps: 9, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 80, reps: 8, completed: true, goodForm: true },
              { setNumber: 4, weightKg: 80, reps: 8, completed: true, goodForm: true },
            ],
          },
          {
            exerciseId: 'ex-legs-rdl',
            exerciseNameAr: 'الرفعة الرومانية بالدمبل أو البار',
            targetSets: 3,
            targetRepsMin: 8,
            targetRepsMax: 12,
            sets: [
              { setNumber: 1, weightKg: 60, reps: 12, completed: true, goodForm: true },
              { setNumber: 2, weightKg: 60, reps: 11, completed: true, goodForm: true },
              { setNumber: 3, weightKg: 60, reps: 10, completed: true, goodForm: true },
            ],
          },
        ],
      },
    ],
    nutritionLogs: {
      [today]: {
        date: today,
        waterGlasses: 7,
        items: [
          { id: 'meal-seed-1', foodId: 'food-oats', grams: 60, meal: 'breakfast' },
          { id: 'meal-seed-2', foodId: 'food-milk-semi', grams: 250, meal: 'breakfast' },
          { id: 'meal-seed-3', foodId: 'food-egg', grams: 100, meal: 'breakfast' },
          { id: 'meal-seed-4', foodId: 'food-chicken-breast', grams: 160, meal: 'lunch' },
          { id: 'meal-seed-5', foodId: 'food-couscous', grams: 220, meal: 'lunch' },
          { id: 'meal-seed-6', foodId: 'food-chickpeas', grams: 80, meal: 'lunch' },
          { id: 'meal-seed-7', foodId: 'food-tomato', grams: 120, meal: 'lunch' },
          { id: 'meal-seed-8', foodId: 'food-dates', grams: 35, meal: 'snack' },
          { id: 'meal-seed-9', foodId: 'food-yogurt-natural', grams: 110, meal: 'snack' },
        ],
      },
    },
    measurements: [
      { id: 'm-1', date: offsetDateISO(35), weightKg: 74.2, heightCm: 178, chestCm: 97, waistCm: 84, armCm: 34.5, thighCm: 56 },
      { id: 'm-2', date: offsetDateISO(28), weightKg: 74.8, heightCm: 178, chestCm: 98, waistCm: 83.5, armCm: 34.8, thighCm: 56.5 },
      { id: 'm-3', date: offsetDateISO(21), weightKg: 75.3, heightCm: 178, chestCm: 98.5, waistCm: 83, armCm: 35.1, thighCm: 57 },
      { id: 'm-4', date: offsetDateISO(14), weightKg: 75.8, heightCm: 178, chestCm: 99, waistCm: 82.8, armCm: 35.4, thighCm: 57.2 },
      { id: 'm-5', date: offsetDateISO(7), weightKg: 76.1, heightCm: 178, chestCm: 99.8, waistCm: 82.5, armCm: 35.6, thighCm: 57.5 },
      { id: 'm-6', date: offsetDateISO(0), weightKg: 76.4, heightCm: 178, chestCm: 100.2, waistCm: 82.3, armCm: 36, thighCm: 57.8 },
    ],
    progressPhotos: [],
    articles: INITIAL_ARTICLES,
    adminUsers: [
      {
        id: 'u-1',
        name: 'أحمد العلي',
        email: 'ahmed.athlete@example.com',
        role: 'admin',
        goal: 'muscle_gain',
        level: 'intermediate',
        status: 'active',
        lastActiveDate: today,
      },
      {
        id: 'u-2',
        name: 'عمر حسن',
        email: 'omar.hassan@example.com',
        role: 'user',
        goal: 'fat_loss',
        level: 'beginner',
        status: 'active',
        lastActiveDate: offsetDateISO(2),
      },
      {
        id: 'u-3',
        name: 'ليلى محمود',
        email: 'layla.mahmoud@example.com',
        role: 'user',
        goal: 'recomp',
        level: 'intermediate',
        status: 'active',
        lastActiveDate: offsetDateISO(1),
      },
    ],
    activeSessionDraft: null,
  };
}

export function loadAppState(): AppDataState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppDataState>;
    const fallback = createInitialState();

    // ترحيل آمن للملف الشخصي مع الحفاظ على كل بيانات المستخدم القديمة
    const mergedProfile = {
      ...fallback.profile,
      ...(parsed.profile ?? {}),
      trainingLocation: parsed.profile?.trainingLocation ?? fallback.profile.trainingLocation,
      focusMuscles: Array.isArray(parsed.profile?.focusMuscles) ? parsed.profile.focusMuscles : [],
      restrictions: Array.isArray(parsed.profile?.restrictions) ? parsed.profile.restrictions : [],
      excludedExerciseIds: Array.isArray(parsed.profile?.excludedExerciseIds)
        ? parsed.profile.excludedExerciseIds
        : [],
      onboardingCompleted: parsed.profile?.onboardingCompleted ?? false,
      weeklyGoalSessions:
        typeof parsed.profile?.weeklyGoalSessions === 'number'
          ? parsed.profile.weeklyGoalSessions
          : parsed.profile?.trainingDaysPerWeek ?? 4,
      monthlyGoalSessions:
        typeof parsed.profile?.monthlyGoalSessions === 'number'
          ? parsed.profile.monthlyGoalSessions
          : (parsed.profile?.trainingDaysPerWeek ?? 4) * 4,
      optionalHealthNote: {
        enabled: parsed.profile?.optionalHealthNote?.enabled ?? false,
        trackingMode: parsed.profile?.optionalHealthNote?.trackingMode ?? 'none',
        cycleStartDate: parsed.profile?.optionalHealthNote?.cycleStartDate,
        cycleLengthDays: parsed.profile?.optionalHealthNote?.cycleLengthDays,
        privateNote: parsed.profile?.optionalHealthNote?.privateNote,
      },
    };

    // دمج التمارين الجديدة وإثراء القديمة بالحقول الاختيارية دون حذف أي تمرين للمستخدم
    const defaultExMap = new Map(fallback.exercises.map((e) => [e.id, e]));
    let exercises =
      Array.isArray(parsed.exercises) && parsed.exercises.length > 0
        ? parsed.exercises.map((ex) => {
            const def = defaultExMap.get(ex.id);
            if (!def) return ex;
            return {
              ...ex,
              location: ex.location ?? def.location,
              postureCue: ex.postureCue ?? def.postureCue,
              homeAlternative: ex.homeAlternative ?? def.homeAlternative,
              beginnerAlternative: ex.beginnerAlternative ?? def.beginnerAlternative,
              avoidIf: ex.avoidIf ?? def.avoidIf,
            };
          })
        : [...fallback.exercises];
    const existingExIds = new Set(exercises.map((e) => e.id));
    for (const defEx of fallback.exercises) {
      if (!existingExIds.has(defEx.id)) {
        exercises.push(defEx);
      }
    }

    // دمج البرامج الجديدة مع الإبقاء التام على البرامج الحالية وبرامج المستخدم المخصصة
    const defaultProgMap = new Map(fallback.programs.map((p) => [p.id, p]));
    let programs =
      Array.isArray(parsed.programs) && parsed.programs.length > 0
        ? parsed.programs.map((prog) => {
            const def = defaultProgMap.get(prog.id);
            if (!def) return prog;
            return {
              ...prog,
              audienceTrack: prog.audienceTrack ?? def.audienceTrack,
              location: prog.location ?? def.location,
            };
          })
        : [...fallback.programs];
    const existingProgIds = new Set(programs.map((p) => p.id));
    for (const defProg of fallback.programs) {
      if (!existingProgIds.has(defProg.id)) {
        programs.push(defProg);
      }
    }

    return {
      ...fallback,
      ...parsed,
      profile: mergedProfile,
      exercises,
      foods:
        Array.isArray(parsed.foods) && parsed.foods.length > 0 ? parsed.foods : fallback.foods,
      programs,
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : fallback.sessions,
      measurements: Array.isArray(parsed.measurements) ? parsed.measurements : fallback.measurements,
      progressPhotos: Array.isArray(parsed.progressPhotos) ? parsed.progressPhotos : [],
      articles: Array.isArray(parsed.articles) ? parsed.articles : fallback.articles,
      adminUsers: Array.isArray(parsed.adminUsers) ? parsed.adminUsers : fallback.adminUsers,
      nutritionLogs: parsed.nutritionLogs ?? fallback.nutritionLogs,
      customWorkingWeights: parsed.customWorkingWeights ?? fallback.customWorkingWeights,
      dismissedSuggestions: parsed.dismissedSuggestions ?? {},
      activeSessionDraft: parsed.activeSessionDraft ?? null,
    };
  } catch {
    return createInitialState();
  }
}

export function saveAppState(state: AppDataState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // في حال امتلاء مساحة التخزين (مثل الصور الكبيرة)
    console.warn('تعذر الحفظ الكامل في localStorage:', err);
  }
}

export function exportStateAsJson(state: AppDataState): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `personal-coach-dz-backup-${getTodayISO()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
