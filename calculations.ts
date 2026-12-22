import {
  FoodItem,
  Exercise,
  FitnessGoal,
  MealFoodItem,
  ProgressiveSuggestion,
  UserProfile,
  WorkoutSession,
} from '../types/fitness';

export interface NutritionTargets {
  bmr: number;
  tdee: number;
  targetCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  waterLiters: number;
  waterGlasses: number; // 250ml glasses
  goalLabelAr: string;
}

const ACTIVITY_MULTIPLIERS: Record<UserProfile['activityLevel'], number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

/**
 * حساب السعرات والماكروز والماء باستخدام معادلة Mifflin-St Jeor العلمية
 */
export function calculateNutritionTargets(
  profile: UserProfile,
  overrideGoal?: FitnessGoal
): NutritionTargets {
  const base =
    10 * profile.weightKg +
    6.25 * profile.heightCm -
    5 * profile.age +
    (profile.gender === 'male' ? 5 : -161);

  const bmr = Math.round(base);
  const tdee = Math.round(bmr * ACTIVITY_MULTIPLIERS[profile.activityLevel]);
  const safeMinCalories = profile.gender === 'male' ? 1500 : 1250;

  const effectiveGoal: FitnessGoal = overrideGoal ?? profile.goal;

  let targetCalories = tdee;
  let proteinPerKg = 1.7;
  let fatRatio = 0.25;
  let goalLabelAr = 'المحافظة على الوزن';

  switch (effectiveGoal) {
    case 'muscle_gain':
      targetCalories = tdee + 280;
      proteinPerKg = 1.9;
      fatRatio = 0.24;
      goalLabelAr = 'بناء العضلات وزيادة الكتلة';
      break;
    case 'fat_loss':
      // عجز معتدل وآمن دون حميات قاسية
      targetCalories = Math.max(safeMinCalories, tdee - 400);
      proteinPerKg = 2.0;
      fatRatio = 0.24;
      goalLabelAr = 'خسارة الدهون بشكل صحي';
      break;
    case 'strength':
      targetCalories = tdee + 200;
      proteinPerKg = 1.9;
      fatRatio = 0.26;
      goalLabelAr = 'زيادة القوة البدنية';
      break;
    case 'recomp':
      targetCalories = Math.max(safeMinCalories, tdee - 100);
      proteinPerKg = 2.0;
      fatRatio = 0.25;
      goalLabelAr = 'إعادة تشكيل الجسم';
      break;
    case 'tone_fitness':
      targetCalories = Math.max(safeMinCalories, tdee - 150);
      proteinPerKg = 1.8;
      fatRatio = 0.25;
      goalLabelAr = 'تحسين القوام واللياقة';
      break;
    case 'lower_body_glutes':
      targetCalories = Math.max(safeMinCalories, tdee + 100);
      proteinPerKg = 1.8;
      fatRatio = 0.25;
      goalLabelAr = 'تقوية الأرجل والأرداف';
      break;
    case 'mobility_flex':
      targetCalories = Math.max(safeMinCalories, tdee);
      proteinPerKg = 1.5;
      fatRatio = 0.27;
      goalLabelAr = 'تحسين المرونة والحركة';
      break;
    case 'general_health':
      targetCalories = Math.max(safeMinCalories, tdee);
      proteinPerKg = 1.5;
      fatRatio = 0.27;
      goalLabelAr = 'اللياقة والصحة العامة';
      break;
    case 'maintain':
    default:
      targetCalories = Math.max(safeMinCalories, tdee);
      proteinPerKg = 1.6;
      fatRatio = 0.26;
      goalLabelAr = 'المحافظة على الوزن';
      break;
  }

  const proteinGrams = Math.round(profile.weightKg * proteinPerKg);
  const fatGrams = Math.round((targetCalories * fatRatio) / 9);
  const remainingCals = Math.max(0, targetCalories - proteinGrams * 4 - fatGrams * 9);
  const carbsGrams = Math.round(remainingCals / 4);

  // احتياج الماء الأساسي: ~35 مل لكل كغ + تعويض أيام التدريب
  const waterLiters = Number(
    Math.max(2.0, profile.weightKg * 0.035 + (profile.trainingDaysPerWeek >= 4 ? 0.5 : 0.3)).toFixed(1)
  );
  const waterGlasses = Math.ceil((waterLiters * 1000) / 250);

  return {
    bmr,
    tdee,
    targetCalories,
    proteinGrams,
    carbsGrams,
    fatGrams,
    waterLiters,
    waterGlasses,
    goalLabelAr,
  };
}

/**
 * اقتراح بدائل طعام متقاربة في الفئة أو القيمة الغذائية (سعرات وبروتين)
 */
export function getFoodAlternatives(
  food: FoodItem,
  allFoods: FoodItem[],
  limit = 4
): FoodItem[] {
  const byId = new Map(allFoods.map((f) => [f.id, f]));
  const picked: FoodItem[] = [];
  const seen = new Set<string>([food.id]);

  // 1) تفضيل البدائل المحددة يدوياً في سجل الطعام إن وجدت
  if (Array.isArray(food.alternatives)) {
    for (const id of food.alternatives) {
      if (seen.has(id)) continue;
      const alt = byId.get(id);
      if (alt) {
        picked.push(alt);
        seen.add(alt.id);
      }
      if (picked.length >= limit) return picked;
    }
  }

  // 2) إكمال القائمة بأقرب أطعمة من نفس الفئة أو ذات بروتين/سعرات متقاربة
  const candidates = allFoods
    .filter((f) => !seen.has(f.id))
    .map((f) => {
      const sameCategoryPenalty = f.category === food.category ? 0 : 120;
      const calDiff = Math.abs(f.caloriesPer100g - food.caloriesPer100g) * 0.45;
      const protDiff = Math.abs(f.proteinPer100g - food.proteinPer100g) * 4.5;
      const carbDiff = Math.abs(f.carbsPer100g - food.carbsPer100g) * 1.2;
      return { food: f, score: sameCategoryPenalty + calDiff + protDiff + carbDiff };
    })
    .sort((a, b) => a.score - b.score);

  for (const c of candidates) {
    picked.push(c.food);
    seen.add(c.food.id);
    if (picked.length >= limit) break;
  }

  return picked;
}

export function calculateFoodTotals(food: FoodItem, grams: number) {
  const ratio = Math.max(0, grams) / 100;
  return {
    calories: Math.round(food.caloriesPer100g * ratio),
    protein: Number((food.proteinPer100g * ratio).toFixed(1)),
    carbs: Number((food.carbsPer100g * ratio).toFixed(1)),
    fat: Number((food.fatPer100g * ratio).toFixed(1)),
    fiber: Number((food.fiberPer100g * ratio).toFixed(1)),
  };
}

export function calculateMealTotals(items: MealFoodItem[], foods: FoodItem[]) {
  const map = new Map(foods.map((f) => [f.id, f]));
  return items.reduce(
    (acc, item) => {
      const food = map.get(item.foodId);
      if (!food) return acc;
      const t = calculateFoodTotals(food, item.grams);
      return {
        calories: acc.calories + t.calories,
        protein: Number((acc.protein + t.protein).toFixed(1)),
        carbs: Number((acc.carbs + t.carbs).toFixed(1)),
        fat: Number((acc.fat + t.fat).toFixed(1)),
        fiber: Number((acc.fiber + t.fiber).toFixed(1)),
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  );
}

/**
 * خوارزمية المدرب الذكي للزيادة التدريجية (Progressive Overload):
 * تقترح زيادة الوزن فقط عندما يُكمل المتدرب جميع المجموعات والتكرارات بإتقان في جلستين متتاليتين.
 * لا تقوم أبداً بتغيير الأوزان تلقائياً دون موافقة المستخدم.
 */
export function computeProgressiveSuggestions(
  sessions: WorkoutSession[],
  exercises: Exercise[],
  customWorkingWeights: Record<string, number>,
  dismissedSuggestions: Record<string, string>
): ProgressiveSuggestion[] {
  const completedSessions = [...sessions]
    .filter((s) => s.completed)
    .sort((a, b) => a.date.localeCompare(b.date));

  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));
  const suggestions: ProgressiveSuggestion[] = [];

  for (const exercise of exercises) {
    // جمع جميع ظهور هذا التمرين في الجلسات المكتملة مرتباً زمنياً
    const appearances: { sessionDate: string; entry: WorkoutSession['entries'][number] }[] = [];
    for (const session of completedSessions) {
      const found = session.entries.find((e) => e.exerciseId === exercise.id);
      if (found && found.sets.length > 0) {
        appearances.push({ sessionDate: session.date, entry: found });
      }
    }

    if (appearances.length < 2) continue;

    const lastTwo = appearances.slice(-2);
    const latest = lastTwo[1];

    // تخطي إذا رفض المستخدم الاقتراح لنفس آخر جلسة
    if (dismissedSuggestions[exercise.id] === latest.sessionDate) {
      continue;
    }

    // التحقق من أن كل مجموعة في كلتا الجلستين مكتملة وبإتقان وبالتكرار المطلوب أو أعلى
    const bothPerfect = lastTwo.every(({ entry }) => {
      const completedSets = entry.sets.filter((s) => s.completed);
      if (completedSets.length < entry.targetSets) return false;
      return completedSets.every(
        (s) => s.goodForm && s.reps >= entry.targetRepsMax
      );
    });

    if (!bothPerfect) continue;

    const lastWeights = latest.entry.sets
      .filter((s) => s.completed)
      .map((s) => s.weightKg);
    const latestAvgWeight =
      lastWeights.length > 0 ? Math.max(...lastWeights) : 0;

    // إذا كان للمستخدم وزن عمل محدث يدوياً أعلى من آخر جلسة، نعتمد أنه قبل الزيادة بالفعل
    const currentWorking = customWorkingWeights[exercise.id];
    if (typeof currentWorking === 'number' && currentWorking > latestAvgWeight) {
      continue;
    }

    const baseWeight = latestAvgWeight;
    const exMeta = exerciseMap.get(exercise.id);
    const step = exMeta?.incrementKg ?? 2.5;
    const suggestedWeight = Number((baseWeight + step).toFixed(2));

    suggestions.push({
      exerciseId: exercise.id,
      exerciseNameAr: exercise.nameAr,
      muscleGroup: exercise.muscleGroup,
      currentWeightKg: baseWeight,
      suggestedWeightKg: suggestedWeight,
      incrementKg: step,
      consecutivePerfectSessions: 2,
      reasonAr: `أكملت جميع المجموعات (${latest.entry.targetSets}×${latest.entry.targetRepsMax}) بإتقان في جلستين متتاليتين بوزن ${baseWeight} كغ.`,
      status: 'pending',
    });
  }

  return suggestions;
}

/**
 * تقدير الحد الأقصى للتكرار الواحد (Epley Formula)
 */
export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (reps <= 0 || weightKg <= 0) return 0;
  if (reps === 1) return weightKg;
  return Math.round(weightKg * (1 + reps / 30));
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getTodayISO(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * قوالب الوجبات العربية الجاهزة للتضخيم أو خسارة الدهون أو المحافظة
 */
export interface SampleMealPlan {
  id: 'bulking' | 'cutting' | 'maintenance';
  titleAr: string;
  subtitleAr: string;
  targetNoteAr: string;
  items: Omit<MealFoodItem, 'id'>[];
}

export const ARABIC_SAMPLE_PLANS: SampleMealPlan[] = [
  {
    id: 'bulking',
    titleAr: 'خطة التضخيم العربية',
    subtitleAr: 'فائض سعرات نظيف لبناء الكتلة العضلية',
    targetNoteAr: '≈ 2850 سعرة · 175غ بروتين',
    items: [
      { meal: 'breakfast', foodId: 'food-oats', grams: 80 },
      { meal: 'breakfast', foodId: 'food-milk-semi', grams: 250 },
      { meal: 'breakfast', foodId: 'food-egg', grams: 150 },
      { meal: 'breakfast', foodId: 'food-dates', grams: 40 },
      { meal: 'lunch', foodId: 'food-chicken-breast', grams: 180 },
      { meal: 'lunch', foodId: 'food-couscous', grams: 280 },
      { meal: 'lunch', foodId: 'food-chickpeas', grams: 100 },
      { meal: 'lunch', foodId: 'food-tomato', grams: 120 },
      { meal: 'lunch', foodId: 'food-olive-oil', grams: 12 },
      { meal: 'snack', foodId: 'food-banana', grams: 120 },
      { meal: 'snack', foodId: 'food-almonds', grams: 30 },
      { meal: 'snack', foodId: 'food-yogurt-natural', grams: 110 },
      { meal: 'dinner', foodId: 'food-sardines', grams: 160 },
      { meal: 'dinner', foodId: 'food-rice-white', grams: 240 },
      { meal: 'dinner', foodId: 'food-cucumber', grams: 100 },
      { meal: 'dinner', foodId: 'food-petit-suisse', grams: 100 },
    ],
  },
  {
    id: 'maintenance',
    titleAr: 'خطة المحافظة والتوازن',
    subtitleAr: 'توازن مثالي للأداء اليومي والطاقة المستمرة',
    targetNoteAr: '≈ 2300 سعرة · 155غ بروتين',
    items: [
      { meal: 'breakfast', foodId: 'food-egg', grams: 150 },
      { meal: 'breakfast', foodId: 'food-bread-whole', grams: 60 },
      { meal: 'breakfast', foodId: 'food-yogurt-natural', grams: 110 },
      { meal: 'lunch', foodId: 'food-chicken-breast', grams: 160 },
      { meal: 'lunch', foodId: 'food-couscous', grams: 220 },
      { meal: 'lunch', foodId: 'food-broccoli', grams: 120 },
      { meal: 'lunch', foodId: 'food-olive-oil', grams: 10 },
      { meal: 'snack', foodId: 'food-apple', grams: 150 },
      { meal: 'snack', foodId: 'food-almonds', grams: 20 },
      { meal: 'dinner', foodId: 'food-tuna-water', grams: 120 },
      { meal: 'dinner', foodId: 'food-potato-boiled', grams: 250 },
      { meal: 'dinner', foodId: 'food-tomato', grams: 120 },
      { meal: 'dinner', foodId: 'food-petit-suisse', grams: 100 },
    ],
  },
  {
    id: 'cutting',
    titleAr: 'خطة خسارة الدهون (التنشيف)',
    subtitleAr: 'بروتين عالٍ وشبَع قوي مع عجز سعرات ذكي',
    targetNoteAr: '≈ 1800 سعرة · 150غ بروتين',
    items: [
      { meal: 'breakfast', foodId: 'food-egg', grams: 100 },
      { meal: 'breakfast', foodId: 'food-egg-white', grams: 100 },
      { meal: 'breakfast', foodId: 'food-oats', grams: 40 },
      { meal: 'lunch', foodId: 'food-chicken-breast', grams: 180 },
      { meal: 'lunch', foodId: 'food-lentils', grams: 160 },
      { meal: 'lunch', foodId: 'food-cucumber', grams: 150 },
      { meal: 'lunch', foodId: 'food-tomato', grams: 150 },
      { meal: 'snack', foodId: 'food-yogurt-natural', grams: 110 },
      { meal: 'snack', foodId: 'food-apple', grams: 150 },
      { meal: 'dinner', foodId: 'food-tuna-water', grams: 160 },
      { meal: 'dinner', foodId: 'food-potato-boiled', grams: 200 },
      { meal: 'dinner', foodId: 'food-broccoli', grams: 150 },
      { meal: 'dinner', foodId: 'food-olive-oil', grams: 8 },
    ],
  },
];

export function formatArabicDate(isoDate: string): string {
  try {
    const d = new Date(isoDate + 'T00:00:00');
    return new Intl.DateTimeFormat('ar', {
      day: 'numeric',
      month: 'short',
    }).format(d);
  } catch {
    return isoDate;
  }
}

export function getLastNDaysISO(n: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    days.push(`${y}-${m}-${day}`);
  }
  return days;
}
