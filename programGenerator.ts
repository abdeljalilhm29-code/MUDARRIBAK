import {
  EquipmentType,
  Exercise,
  FitnessGoal,
  GOAL_LABELS_AR,
  LEVEL_LABELS_AR,
  MuscleGroup,
  ProgramDay,
  RestrictionId,
  TrainingLevel,
  TrainingLocation,
  WorkoutProgram,
} from '../types/fitness';

export interface GeneratorInput {
  goal: FitnessGoal;
  level: TrainingLevel;
  daysPerWeek: number; // 2..6
  sessionDurationMin: number; // 20..90
  location: TrainingLocation; // home | gym | both
  equipment: EquipmentType;
  focusMuscles: MuscleGroup[];
  restrictions: RestrictionId[];
  excludedExerciseIds: string[];
  audienceTrack?: 'general' | 'women_optional' | 'men_optional';
}

function isEquipmentCompatible(ex: Exercise, eq: EquipmentType, location: TrainingLocation): boolean {
  if (location === 'home' && ex.location === 'gym') return false;
  if (location === 'gym' && ex.location === 'home') {
    // تمارين المنزل تبقى متاحة في النادي كخيارات إحماء/وزن جسم
    return true;
  }
  if (eq === 'full_gym') return true;
  if (eq === 'barbell_bench') {
    return ['بار', 'بار ومقعد', 'دمبل', 'وزن الجسم', 'شريط مقاومة', 'سجادة'].includes(ex.equipment);
  }
  if (eq === 'dumbbells_only') {
    return ['دمبل', 'وزن الجسم', 'شريط مقاومة', 'سجادة'].includes(ex.equipment);
  }
  // home_bodyweight
  return ['وزن الجسم', 'سجادة', 'شريط مقاومة'].includes(ex.equipment);
}

function getRepScheme(goal: FitnessGoal, level: TrainingLevel): { sets: number; repsMin: number; repsMax: number; restSec: number } {
  const baseSets = level === 'beginner' ? 3 : level === 'intermediate' ? 3 : 4;
  switch (goal) {
    case 'strength':
      return { sets: level === 'beginner' ? 3 : 4, repsMin: 5, repsMax: 8, restSec: 120 };
    case 'muscle_gain':
      return { sets: baseSets, repsMin: 8, repsMax: 12, restSec: 90 };
    case 'fat_loss':
      return { sets: baseSets, repsMin: 10, repsMax: 15, restSec: 60 };
    case 'tone_fitness':
    case 'lower_body_glutes':
      return { sets: 3, repsMin: 10, repsMax: 15, restSec: 60 };
    case 'mobility_flex':
      return { sets: 2, repsMin: 10, repsMax: 15, restSec: 35 };
    case 'recomp':
      return { sets: baseSets, repsMin: 8, repsMax: 12, restSec: 75 };
    case 'maintain':
    case 'general_health':
    default:
      return { sets: 3, repsMin: 10, repsMax: 12, restSec: 60 };
  }
}

function dayTemplatesForCount(
  daysPerWeek: number,
  goal: FitnessGoal,
  focus: MuscleGroup[]
): { titleAr: string; focusAr: string; muscles: MuscleGroup[] }[] {
  const extraFocus = focus.length > 0 ? focus : [];
  const lowerEmphasis = goal === 'lower_body_glutes' || extraFocus.includes('glutes');
  const mobilityEmphasis = goal === 'mobility_flex';

  if (mobilityEmphasis) {
    const base = [
      { titleAr: 'مرونة العمود الفقري والجذع', focusAr: 'مرونة · بطن · أرداف', muscles: ['mobility', 'abs', 'glutes'] as MuscleGroup[] },
      { titleAr: 'مرونة الورك والحركة اليومية', focusAr: 'مرونة · جسم كامل · كارديو خفيف', muscles: ['mobility', 'full_body', 'cardio'] as MuscleGroup[] },
      { titleAr: 'استرخاء وتوازن عضلي', focusAr: 'مرونة · ظهر · أكتاف', muscles: ['mobility', 'back', 'shoulders', 'abs'] as MuscleGroup[] },
    ];
    return Array.from({ length: daysPerWeek }, (_, i) => base[i % base.length]);
  }

  if (daysPerWeek <= 2) {
    return [
      { titleAr: 'جسم كامل متوازن (أ)', focusAr: 'أرجل · أرداف · صدر · ظهر · بطن', muscles: ['legs', 'glutes', 'chest', 'back', 'abs'] },
      { titleAr: 'جسم كامل ولياقة (ب)', focusAr: 'أرداف · أكتاف · ذراعان · كارديو', muscles: ['glutes', 'shoulders', 'biceps', 'triceps', 'cardio', 'mobility'] },
    ];
  }

  if (daysPerWeek === 3) {
    if (lowerEmphasis) {
      return [
        { titleAr: 'تركيز الأرجل والأرداف (أ)', focusAr: 'أرداف · أرجل · بطن', muscles: ['mobility', 'glutes', 'legs', 'abs'] },
        { titleAr: 'الجزء العلوي واللياقة', focusAr: 'ظهر · صدر · أكتاف · كارديو', muscles: ['back', 'chest', 'shoulders', 'cardio'] },
        { titleAr: 'أرداف وجسم كامل', focusAr: 'أرداف · جسم كامل · جذع', muscles: ['glutes', 'full_body', 'calves', 'abs'] },
      ];
    }
    return [
      { titleAr: 'كامل الجسم (أ) — تأسيس', focusAr: 'صدر · ظهر · أرجل · بطن', muscles: ['chest', 'back', 'legs', 'abs'] },
      { titleAr: 'كامل الجسم (ب) — توازن', focusAr: 'أرداف · أكتاف · ذراعان · كارديو', muscles: ['glutes', 'shoulders', 'biceps', 'triceps', 'cardio'] },
      { titleAr: 'كامل الجسم (ج) — حركة وقوة', focusAr: 'جسم كامل · سمانة · مرونة', muscles: ['full_body', 'legs', 'back', 'mobility', 'abs'] },
    ];
  }

  if (daysPerWeek === 4) {
    if (lowerEmphasis) {
      return [
        { titleAr: 'الأرجل والأرداف (أ)', focusAr: 'أرداف · أرجل · بطن', muscles: ['mobility', 'glutes', 'legs', 'abs'] },
        { titleAr: 'الجزء العلوي المتوازن', focusAr: 'ظهر · صدر · أكتاف', muscles: ['back', 'chest', 'shoulders', 'triceps'] },
        { titleAr: 'الأرداف والفخذ الخلفي (ب)', focusAr: 'أرداف · سمانة · بطن', muscles: ['glutes', 'legs', 'calves', 'abs'] },
        { titleAr: 'جسم كامل ولياقة قلبية', focusAr: 'جسم كامل · ذراعان · كارديو', muscles: ['full_body', 'biceps', 'cardio', 'mobility'] },
      ];
    }
    return [
      { titleAr: 'الجزء العلوي (أ)', focusAr: 'صدر · ظهر · أكتاف', muscles: ['chest', 'back', 'shoulders', 'biceps'] },
      { titleAr: 'الجزء السفلي (أ)', focusAr: 'أرجل · أرداف · سمانة · بطن', muscles: ['legs', 'glutes', 'calves', 'abs'] },
      { titleAr: 'الجزء العلوي (ب)', focusAr: 'ظهر · صدر · ذراعان', muscles: ['back', 'chest', 'triceps', 'biceps', 'forearms'] },
      { titleAr: 'السفلي واللياقة (ب)', focusAr: 'أرداف · جسم كامل · كارديو', muscles: ['glutes', 'legs', 'full_body', 'cardio', 'mobility'] },
    ];
  }

  // 5 أو 6 أيام
  const split5 = [
    { titleAr: 'دفع — صدر وأكتاف وترايسبس', focusAr: 'صدر · أكتاف · ترايسبس', muscles: ['chest', 'shoulders', 'triceps'] as MuscleGroup[] },
    { titleAr: 'سحب — ظهر وبايسبس وساعد', focusAr: 'ظهر · بايسبس · ساعد', muscles: ['back', 'biceps', 'forearms'] as MuscleGroup[] },
    { titleAr: 'أرجل وأرداف (أ)', focusAr: 'أرجل · أرداف · سمانة', muscles: ['legs', 'glutes', 'calves'] as MuscleGroup[] },
    { titleAr: 'بطن ولياقة ومرونة', focusAr: 'بطن · كارديو · مرونة', muscles: ['mobility', 'abs', 'cardio', 'full_body'] as MuscleGroup[] },
    { titleAr: 'جسم كامل وتقوية شاملة', focusAr: 'أرداف · ظهر · صدر · أكتاف', muscles: ['glutes', 'back', 'chest', 'shoulders'] as MuscleGroup[] },
    { titleAr: 'نشاط خفيف ومرونة واستشفاء', focusAr: 'مرونة · كارديو خفيف · جذع', muscles: ['mobility', 'cardio', 'abs'] as MuscleGroup[] },
  ];
  return split5.slice(0, Math.min(6, daysPerWeek));
}

export function generateCustomProgram(
  input: GeneratorInput,
  allExercises: Exercise[]
): WorkoutProgram {
  const safeDays = Math.min(6, Math.max(2, Math.round(input.daysPerWeek || 3)));
  const maxExercisesPerDay =
    input.sessionDurationMin <= 30
      ? 4
      : input.sessionDurationMin <= 50
      ? 5
      : 6;

  // استبعاد التمارين التي تتعارض مع القيود أو التي اختار المستخدم تجنبها
  const eligible = allExercises.filter((ex) => {
    if (input.excludedExerciseIds.includes(ex.id)) return false;
    if (ex.avoidIf && ex.avoidIf.some((r) => input.restrictions.includes(r))) return false;
    if (!isEquipmentCompatible(ex, input.equipment, input.location)) return false;
    if (input.level === 'beginner' && ex.difficulty === 'advanced') return false;
    return true;
  });

  // احتياطي آمن إذا كانت الفلاتر صارمة جداً: نبقي التمارين الآمنة بدون قيود
  const fallbackPool = allExercises.filter(
    (ex) =>
      !input.excludedExerciseIds.includes(ex.id) &&
      !(ex.avoidIf && ex.avoidIf.some((r) => input.restrictions.includes(r)))
  );

  const pool = eligible.length >= 4 ? eligible : fallbackPool.length > 0 ? fallbackPool : allExercises;
  const scheme = getRepScheme(input.goal, input.level);
  const templates = dayTemplatesForCount(safeDays, input.goal, input.focusMuscles);

  const days: ProgramDay[] = templates.map((tpl, idx) => {
    const chosen: Exercise[] = [];
    const usedIds = new Set<string>();

    // أولوية لمجموعات اليوم + العضلات التي اختار المستخدم التركيز عليها
    const priorityGroups: MuscleGroup[] = [
      ...tpl.muscles,
      ...input.focusMuscles.filter((m) => !tpl.muscles.includes(m)),
    ];

    for (const group of priorityGroups) {
      if (chosen.length >= maxExercisesPerDay) break;
      const candidate = pool.find(
        (ex) => ex.muscleGroup === group && !usedIds.has(ex.id)
      );
      if (candidate) {
        chosen.push(candidate);
        usedIds.add(candidate.id);
      }
    }

    // إكمال العدد المطلوب لليوم إن لزم الأمر
    for (const ex of pool) {
      if (chosen.length >= maxExercisesPerDay) break;
      if (!usedIds.has(ex.id)) {
        chosen.push(ex);
        usedIds.add(ex.id);
      }
    }

    return {
      id: `custom-day-${Date.now()}-${idx + 1}`,
      dayNumber: idx + 1,
      titleAr: tpl.titleAr,
      focusAr: tpl.focusAr,
      estimatedMin: input.sessionDurationMin,
      exercises: chosen.map((ex) => {
        const isTimedOrMobility = ex.muscleGroup === 'cardio' || ex.muscleGroup === 'mobility';
        return {
          exerciseId: ex.id,
          sets: isTimedOrMobility ? Math.min(3, ex.defaultSets) : scheme.sets,
          repsMin: isTimedOrMobility ? ex.defaultRepsMin : scheme.repsMin,
          repsMax: isTimedOrMobility ? ex.defaultRepsMax : scheme.repsMax,
          restSec: isTimedOrMobility ? Math.min(45, ex.defaultRestSec) : scheme.restSec,
        };
      }),
    };
  });

  const locationAr =
    input.location === 'home' ? 'منزلي' : input.location === 'gym' ? 'النادي' : 'مرن (منزل/نادي)';

  return {
    id: `prog-custom-${Date.now()}`,
    nameAr: `برنامجي المخصص — ${GOAL_LABELS_AR[input.goal]}`,
    descriptionAr: `برنامج ${LEVEL_LABELS_AR[input.level]} لمدة ${safeDays} أيام أسبوعياً (${locationAr}) — تم إنشاؤه حسب هدفك ووقتك ومعداتك وقيودك البدنية، ويمكنك تعديله يدوياً في أي وقت.`,
    goal: input.goal,
    level: input.level,
    daysPerWeek: safeDays,
    durationWeeks: 8,
    audienceTrack: input.audienceTrack ?? 'general',
    location: input.location,
    isCustom: true,
    days,
  };
}
