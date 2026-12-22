export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'legs'
  | 'glutes'
  | 'abs'
  | 'calves'
  | 'full_body'
  | 'cardio'
  | 'mobility';

export type FitnessGoal =
  | 'muscle_gain'
  | 'strength'
  | 'fat_loss'
  | 'maintain'
  | 'tone_fitness'
  | 'recomp'
  | 'lower_body_glutes'
  | 'mobility_flex'
  | 'general_health';

export type TrainingLevel = 'beginner' | 'intermediate' | 'advanced';

export type TrainingLocation = 'gym' | 'home' | 'both';

export type RestrictionId = 'knee' | 'lower_back' | 'shoulder' | 'wrist';

export type AudienceTrack = 'general' | 'women_optional' | 'men_optional';

export type EquipmentType = 'full_gym' | 'dumbbells_only' | 'home_bodyweight' | 'barbell_bench';

export type ExerciseEquipment =
  | 'بار'
  | 'دمبل'
  | 'جهاز'
  | 'كابل'
  | 'وزن الجسم'
  | 'حبل'
  | 'بار ومقعد'
  | 'شريط مقاومة'
  | 'سجادة';

export type NavTab =
  | 'home'
  | 'exercises'
  | 'workout'
  | 'nutrition'
  | 'progress'
  | 'profile'
  | 'admin';

export interface OptionalHealthNote {
  enabled: boolean;
  trackingMode: 'none' | 'cycle' | 'pregnancy' | 'postpartum';
  cycleStartDate?: string;
  cycleLengthDays?: number;
  privateNote?: string;
  note?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  gender: 'male' | 'female';
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  level: TrainingLevel;
  goal: FitnessGoal;
  trainingDaysPerWeek: number;
  sessionDurationMin: number;
  equipment: EquipmentType;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  dailyWaterLitersGoal: number;
  createdAt: string;
  // حقول اختيارية مضافة بتوافق كامل مع البيانات القديمة
  trainingLocation?: TrainingLocation;
  focusMuscles?: MuscleGroup[];
  restrictions?: RestrictionId[];
  excludedExerciseIds?: string[];
  onboardingCompleted?: boolean;
  weeklyGoalSessions?: number;
  monthlyGoalSessions?: number;
  optionalHealthNote?: OptionalHealthNote;
}

export interface Exercise {
  id: string;
  nameAr: string;
  nameEn: string;
  muscleGroup: MuscleGroup;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: ExerciseEquipment;
  difficulty: TrainingLevel;
  imageUrl?: string;
  anatomyView: 'front' | 'back' | 'both';
  anatomyHighlightIds: string[];
  anatomySecondaryIds: string[];
  instructions: string[];
  commonMistakes: string[];
  safetyTips: string[];
  defaultSets: number;
  defaultRepsMin: number;
  defaultRepsMax: number;
  defaultRestSec: number;
  incrementKg: number;
  isCompound: boolean;
  // حقول إضافية اختيارية
  location?: TrainingLocation;
  postureCue?: string;
  homeAlternative?: string;
  beginnerAlternative?: string;
  avoidIf?: RestrictionId[];
}

export interface ProgramExerciseSlot {
  exerciseId: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  restSec: number;
}

export interface ProgramDay {
  id: string;
  dayNumber: number;
  titleAr: string;
  focusAr: string;
  estimatedMin: number;
  exercises: ProgramExerciseSlot[];
}

export interface WorkoutProgram {
  id: string;
  nameAr: string;
  descriptionAr: string;
  goal: FitnessGoal;
  level: TrainingLevel;
  daysPerWeek: number;
  durationWeeks: number;
  days: ProgramDay[];
  // حقول إضافية اختيارية لدعم المسارات والإنشاء الذكي
  audienceTrack?: AudienceTrack;
  location?: TrainingLocation;
  isCustom?: boolean;
}

export interface LoggedSet {
  setNumber: number;
  weightKg: number;
  reps: number;
  completed: boolean;
  goodForm: boolean;
}

export interface LoggedExerciseEntry {
  exerciseId: string;
  exerciseNameAr: string;
  targetSets: number;
  targetRepsMin: number;
  targetRepsMax: number;
  sets: LoggedSet[];
}

export interface WorkoutSession {
  id: string;
  date: string;
  programId: string;
  programDayId: string;
  dayTitleAr: string;
  durationSec: number;
  totalVolumeKg: number;
  entries: LoggedExerciseEntry[];
  notes?: string;
  completed: boolean;
}

export interface ProgressiveSuggestion {
  exerciseId: string;
  exerciseNameAr: string;
  muscleGroup: MuscleGroup;
  currentWeightKg: number;
  suggestedWeightKg: number;
  incrementKg: number;
  reasonAr: string;
  consecutivePerfectSessions: number;
  status: 'pending' | 'accepted' | 'dismissed';
}

export type FoodCategory =
  | 'protein'
  | 'carbs'
  | 'legumes'
  | 'dairy'
  | 'bread'
  | 'vegetables'
  | 'fruits'
  | 'fats';

export interface FoodItem {
  id: string;
  nameAr: string;
  localNoteAr?: string;
  category: FoodCategory;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  fiberPer100g: number;
  servingExampleAr: string;
  defaultGrams: number;
  alternatives?: string[];
}

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface MealFoodItem {
  id: string;
  foodId: string;
  grams: number;
  meal: MealSlot;
}

export interface DailyNutritionLog {
  date: string;
  waterGlasses: number; // each glass = 250ml
  items: MealFoodItem[];
}

export interface BodyMeasurement {
  id: string;
  date: string;
  weightKg: number;
  heightCm: number;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  armCm?: number;
  thighCm?: number;
  calfCm?: number;
  bodyFatPct?: number;
  notes?: string;
}

export interface ProgressPhoto {
  id: string;
  date: string;
  label: string;
  dataUrl: string;
  weightKg?: number;
}

export interface Article {
  id: string;
  titleAr: string;
  categoryAr: string;
  summaryAr: string;
  contentAr: string;
  readMin: number;
  publishedAt: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  goal: FitnessGoal;
  level: TrainingLevel;
  status: 'active' | 'paused';
  lastActiveDate: string;
}

export interface AppDataState {
  profile: UserProfile;
  selectedProgramId: string;
  customWorkingWeights: Record<string, number>;
  dismissedSuggestions: Record<string, string>; // exerciseId -> lastSessionDate
  exercises: Exercise[];
  foods: FoodItem[];
  programs: WorkoutProgram[];
  sessions: WorkoutSession[];
  nutritionLogs: Record<string, DailyNutritionLog>;
  measurements: BodyMeasurement[];
  progressPhotos: ProgressPhoto[];
  articles: Article[];
  adminUsers: AdminUserRecord[];
  activeSessionDraft: {
    startedAt: number;
    programId: string;
    programDayId: string;
    dayTitleAr: string;
    entries: LoggedExerciseEntry[];
    notes: string;
  } | null;
}

export const MUSCLE_LABELS_AR: Record<MuscleGroup, string> = {
  chest: 'الصدر',
  back: 'الظهر',
  shoulders: 'الكتفين',
  biceps: 'البايسبس',
  triceps: 'الترايسبس',
  forearms: 'الساعد',
  legs: 'الأرجل',
  glutes: 'الأرداف',
  abs: 'البطن',
  calves: 'السمانة',
  full_body: 'الجسم الكامل',
  cardio: 'الكارديو',
  mobility: 'المرونة والإحماء',
};

export const GOAL_LABELS_AR: Record<FitnessGoal, string> = {
  muscle_gain: 'بناء العضلات وزيادة الكتلة',
  strength: 'زيادة القوة',
  fat_loss: 'خسارة الدهون',
  maintain: 'المحافظة على الوزن',
  tone_fitness: 'تحسين القوام واللياقة',
  recomp: 'إعادة تشكيل الجسم',
  lower_body_glutes: 'تقوية الأرجل والأرداف',
  mobility_flex: 'تحسين المرونة والحركة',
  general_health: 'تحسين اللياقة والصحة العامة',
};

export const LEVEL_LABELS_AR: Record<TrainingLevel, string> = {
  beginner: 'مبتدئ',
  intermediate: 'متوسط',
  advanced: 'محترف',
};

export const LOCATION_LABELS_AR: Record<TrainingLocation, string> = {
  gym: 'النادي الرياضي',
  home: 'المنزل',
  both: 'المنزل والنادي',
};

export const RESTRICTION_LABELS_AR: Record<RestrictionId, string> = {
  knee: 'حساسية الركبتين',
  lower_back: 'ألم أسفل الظهر',
  shoulder: 'إجهاد الكتفين',
  wrist: 'حساسية المعصمين',
};

export const AUDIENCE_TRACK_LABELS_AR: Record<AudienceTrack, string> = {
  general: 'عام (للرجال والنساء)',
  women_optional: 'مسار نسائي اختياري',
  men_optional: 'مسار رجالي اختياري',
};

export const EQUIPMENT_LABELS_AR: Record<EquipmentType, string> = {
  full_gym: 'نادي رياضي متكامل',
  barbell_bench: 'بار ودمبل ومقعد',
  dumbbells_only: 'دمبل منزلي فقط',
  home_bodyweight: 'وزن الجسم في المنزل',
};

export const ACTIVITY_LABELS_AR: Record<UserProfile['activityLevel'], string> = {
  sedentary: 'قليل الحركة (عمل مكتبي)',
  light: 'نشاط خفيف (1-2 أيام أسبوعياً)',
  moderate: 'نشاط متوسط (3-4 أيام أسبوعياً)',
  active: 'نشاط عالٍ (5-6 أيام أسبوعياً)',
  very_active: 'نشاط رياضي مكثف يومياً',
};

export const MEAL_LABELS_AR: Record<MealSlot, string> = {
  breakfast: 'وجبة الإفطار',
  lunch: 'وجبة الغداء',
  dinner: 'وجبة العشاء',
  snack: 'وجبة خفيفة',
};

export const FOOD_CATEGORY_LABELS_AR: Record<FoodCategory, string> = {
  protein: 'بروتينات حيوانية',
  carbs: 'كربوهيدرات ونشويات',
  legumes: 'بقوليات',
  dairy: 'حليب ومشتقاته',
  bread: 'خبز ومخبوزات',
  vegetables: 'خضروات',
  fruits: 'فواكه',
  fats: 'دهون صحية ومكسرات',
};
