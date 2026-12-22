import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Droplets,
  Calculator,
  Check,
  RefreshCw,
  Info,
} from 'lucide-react';
import { ASSETS } from '../data/assets';
import {
  FoodItem,
  AppDataState,
  FOOD_CATEGORY_LABELS_AR,
  FoodCategory,
  FitnessGoal,
  GOAL_LABELS_AR,
  MEAL_LABELS_AR,
  MealFoodItem,
  MealSlot,
} from '../types/fitness';
import {
  ARABIC_SAMPLE_PLANS,
  SampleMealPlan,
  calculateFoodTotals,
  calculateMealTotals,
  calculateNutritionTargets,
  getFoodAlternatives,
  getTodayISO,
} from '../utils/calculations';

interface NutritionViewProps {
  state: AppDataState;
  onAddFoodItem: (item: Omit<MealFoodItem, 'id'>) => void;
  onRemoveFoodItem: (itemId: string) => void;
  onApplySamplePlan: (items: Omit<MealFoodItem, 'id'>[]) => void;
  onUpdateWater: (deltaGlasses: number) => void;
  onClearTodayMeals: () => void;
}

const MEAL_ORDER: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];
const CATEGORIES: (FoodCategory | 'all')[] = [
  'all',
  'protein',
  'carbs',
  'legumes',
  'dairy',
  'bread',
  'vegetables',
  'fruits',
  'fats',
];

export const NutritionView: React.FC<NutritionViewProps> = ({
  state,
  onAddFoodItem,
  onRemoveFoodItem,
  onApplySamplePlan,
  onUpdateWater,
  onClearTodayMeals,
}) => {
  const { profile, foods, nutritionLogs } = state;
  const todayISO = getTodayISO();
  const todayLog = nutritionLogs[todayISO] ?? { date: todayISO, waterGlasses: 0, items: [] };

  const [calcMode, setCalcMode] = useState<'profile' | FitnessGoal>('profile');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'all'>('all');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(foods[2] ?? foods[0] ?? null);
  const [grams, setGrams] = useState<number>(150);
  const [mealSlot, setMealSlot] = useState<MealSlot>('lunch');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const targets = useMemo(
    () => calculateNutritionTargets(profile, calcMode === 'profile' ? undefined : calcMode),
    [profile, calcMode]
  );

  const selectedAlternatives = useMemo(
    () => (selectedFood ? getFoodAlternatives(selectedFood, foods, 4) : []),
    [selectedFood, foods]
  );

  const foodMap = useMemo(() => new Map(foods.map((f) => [f.id, f])), [foods]);
  const totals = useMemo(() => calculateMealTotals(todayLog.items, foods), [todayLog.items, foods]);

  const filteredFoods = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foods.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (!q) return true;
      return (
        f.nameAr.toLowerCase().includes(q) ||
        (f.localNoteAr ?? '').toLowerCase().includes(q)
      );
    });
  }, [foods, search, category]);

  const previewTotals = useMemo(
    () => (selectedFood ? calculateFoodTotals(selectedFood, grams) : null),
    [selectedFood, grams]
  );

  const handleAddSelected = () => {
    if (!selectedFood || grams <= 0) return;
    onAddFoodItem({ foodId: selectedFood.id, grams: Math.round(grams), meal: mealSlot });
    setJustAddedId(selectedFood.id);
    setTimeout(() => setJustAddedId(null), 1400);
  };

  const applyPlan = (plan: SampleMealPlan) => {
    onApplySamplePlan(plan.items);
  };

  const waterGoal = profile.dailyWaterLitersGoal || targets.waterLiters;
  const waterGoalGlasses = Math.max(1, Math.round(waterGoal * 4));
  const calRatio = Math.min(100, Math.round((totals.calories / Math.max(1, targets.targetCalories)) * 100));
  const protRatio = Math.min(100, Math.round((totals.protein / Math.max(1, targets.proteinGrams)) * 100));
  const nutritionAdherencePct = Math.round((calRatio + protRatio) / 2);

  const macroBar = (label: string, consumed: number, target: number, unit: string, colorClass: string) => {
    const pct = Math.min(100, Math.round((consumed / Math.max(1, target)) * 100));
    const over = consumed > target;
    return (
      <div className="space-y-1">
        <div className="flex items-baseline justify-between text-[11px]">
          <span className="font-medium text-[var(--t-text)]">{label}</span>
          <span className={`tabular-nums ${over ? 'text-[var(--t-warn)]' : 'text-[var(--t-text-muted)]'}`}>
            {consumed} من {target}{unit}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--t-track)]">
          <div
            className={`h-full rounded-full ${over ? 'bg-[var(--t-warn)]' : colorClass}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* صورة مدمجة بمقاس الهاتف */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--t-line)]">
        <img
          src={ASSETS.nutritionBowl}
          alt="وجبة صحية متوازنة"
          referrerPolicy="no-referrer"
          className="h-36 w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0A08]/90 via-[#0B0A08]/45 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-3.5">
          <p className="text-[11px] text-[#F2D880]">أكلاتنا العربية</p>
          <h1 className="text-base font-bold text-white">أكلك وماءك اليوم</h1>
        </div>
      </section>

      {/* كم تحتاج اليوم؟ */}
      <section className="luxury-card space-y-3 p-4">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-[var(--t-accent)]" />
          <h2 className="text-sm font-bold text-[var(--t-text)]">كم تحتاج في اليوم؟</h2>
        </div>

        <div className="flex gap-1 overflow-x-auto rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-1">
          {([
            ['profile', 'هدفي'],
            ['muscle_gain', GOAL_LABELS_AR.muscle_gain],
            ['strength', GOAL_LABELS_AR.strength],
            ['fat_loss', GOAL_LABELS_AR.fat_loss],
            ['maintain', GOAL_LABELS_AR.maintain],
            ['tone_fitness', GOAL_LABELS_AR.tone_fitness],
            ['recomp', GOAL_LABELS_AR.recomp],
            ['lower_body_glutes', GOAL_LABELS_AR.lower_body_glutes],
            ['mobility_flex', GOAL_LABELS_AR.mobility_flex],
            ['general_health', GOAL_LABELS_AR.general_health],
          ] as ['profile' | FitnessGoal, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setCalcMode(key)}
              className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-lg px-2.5 text-[11px] font-medium cursor-pointer ${
                calcMode === key
                  ? 'bg-[var(--t-accent)] text-[var(--t-accent-ink)] font-bold'
                  : 'text-[var(--t-text-subtle)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-[var(--t-surface-elevated)] p-3 text-center">
          <p className="text-[11px] text-[var(--t-text-muted)]">{targets.goalLabelAr}</p>
          <p className="mt-0.5 tabular-nums text-xl font-bold text-[var(--t-accent-light)]">
            {targets.targetCalories} <span className="text-xs font-normal">سعرة تقريباً</span>
          </p>
          <p className="mt-1 tabular-nums text-[10px] text-[var(--t-text-subtle)]">
            نسبة التزام اليوم (السعرات والبروتين): <strong className="text-[var(--t-accent-light)]">{nutritionAdherencePct}%</strong>
          </p>
        </div>

        <div className="space-y-2.5">
          {macroBar('الطاقة (سعرات)', totals.calories, targets.targetCalories, '', 'bg-[var(--t-accent)]')}
          {macroBar('البروتين (للعضلات)', totals.protein, targets.proteinGrams, 'غ', 'bg-[var(--t-accent-light)]')}
          {macroBar('النشويات (للنشاط)', totals.carbs, targets.carbsGrams, 'غ', 'bg-[var(--t-macro-2)]')}
          {macroBar('الدهون الصحية', totals.fat, targets.fatGrams, 'غ', 'bg-[var(--t-macro-3)]')}
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-2.5 text-[10px] leading-relaxed text-[var(--t-text-muted)]">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--t-accent)]" />
          <span>
            أرقام تقديرية آمنة ومتوازنة (دون حميات قاسية)، وليست تشخيصاً أو وصفة طبية. عند وجود حالة صحية خاصة راجع أخصائي تغذية.
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[var(--t-line)] pt-3">
          <span className="flex items-center gap-1.5 text-xs text-[var(--t-text-muted)]">
            <Droplets className="h-4 w-4 text-[var(--t-accent)]" />
            <span>
              شربت <strong className="tabular-nums text-[var(--t-text)]">{todayLog.waterGlasses}</strong> من {waterGoalGlasses} أكواب ماء
            </span>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateWater(-1)}
              aria-label="نقص كوب ماء"
              className="ghost-btn flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onUpdateWater(1)}
              className="gold-btn inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-[11px] cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              <span>كوب ماء</span>
            </button>
          </div>
        </div>
      </section>

      {/* يوم أكل كامل جاهز */}
      <section className="space-y-2">
        <h2 className="text-sm font-bold text-[var(--t-text)]">أيام أكل جاهزة</h2>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {ARABIC_SAMPLE_PLANS.map((plan) => (
            <div key={plan.id} className="luxury-card flex w-56 shrink-0 flex-col justify-between p-3">
              <div>
                <h3 className="text-xs font-bold text-[var(--t-text)]">{plan.titleAr}</h3>
                <p className="mt-1 tabular-nums text-[10px] text-[var(--t-accent-light)]">{plan.targetNoteAr}</p>
              </div>
              <button
                type="button"
                onClick={() => applyPlan(plan)}
                className="ghost-btn mt-2.5 min-h-[36px] w-full rounded-lg text-[11px] font-semibold cursor-pointer"
              >
                اختر هذا اليوم
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* إضافة أكلة */}
      <section className="luxury-card space-y-3 p-4">
        <div>
          <h2 className="text-sm font-bold text-[var(--t-text)]">أضف أكلة أكلتها</h2>
          <p className="text-[11px] text-[var(--t-text-muted)]">اختر الأكلة، ثم الكمية، ثم اضغط «أضف»</p>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--t-text-subtle)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث: فول، أرز، كسكس، بيض، سمك..."
            className="obsidian-input h-10 w-full pr-9 pl-3 text-xs"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 text-[11px] whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[var(--t-accent)] text-[var(--t-accent-ink)] font-bold'
                  : 'border border-[var(--t-line)] bg-[var(--t-surface-deep)] text-[var(--t-text-muted)]'
              }`}
            >
              {cat === 'all' ? 'الكل' : FOOD_CATEGORY_LABELS_AR[cat]}
            </button>
          ))}
        </div>

        <div className="max-h-56 divide-y divide-[var(--t-line-subtle)] overflow-y-auto rounded-xl border border-[var(--t-line-subtle)] bg-[var(--t-surface-deep)]">
          {filteredFoods.map((food) => {
            const active = selectedFood?.id === food.id;
            return (
              <button
                key={food.id}
                type="button"
                onClick={() => {
                  setSelectedFood(food);
                  setGrams(food.defaultGrams);
                }}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2.5 text-right cursor-pointer ${
                  active ? 'bg-[var(--t-surface-hover)]' : ''
                }`}
              >
                <div className="min-w-0">
                  <p className={`truncate text-xs font-semibold ${active ? 'text-[var(--t-accent-light)]' : 'text-[var(--t-text)]'}`}>
                    {food.nameAr}
                  </p>
                  <p className="tabular-nums text-[10px] text-[var(--t-text-subtle)]">
                    لكل 100غ: بروتين {food.proteinPer100g} · نشويات {food.carbsPer100g} · دهون {food.fatPer100g}
                  </p>
                </div>
                <span className="tabular-nums shrink-0 text-[11px] font-bold text-[var(--t-text)]">
                  {food.caloriesPer100g} سعرة
                </span>
              </button>
            );
          })}
        </div>

        {selectedFood && previewTotals && (
          <div className="space-y-3 rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-3">
            <div>
              <p className="text-xs font-bold text-[var(--t-accent-light)]">{selectedFood.nameAr}</p>
              {selectedFood.localNoteAr && (
                <p className="text-[10px] text-[var(--t-text-subtle)]">{selectedFood.localNoteAr}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-[11px] text-[var(--t-text-muted)]">كم غرام؟ اختر سريعاً أو اكتب الرقم:</p>
              <div className="grid grid-cols-5 gap-1">
                {[50, 100, 150, 200, 250].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGrams(g)}
                    className={`tabular-nums min-h-[30px] rounded-md text-[11px] font-medium cursor-pointer ${
                      grams === g
                        ? 'bg-[var(--t-accent)] text-[var(--t-accent-ink)] font-bold'
                        : 'border border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
                    }`}
                  >
                    {g}غ
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">الوزن بالغرام</label>
                <input
                  type="number"
                  min={5}
                  max={2000}
                  step={5}
                  value={grams}
                  onChange={(e) => setGrams(Math.max(0, Number(e.target.value) || 0))}
                  className="obsidian-input tabular-nums mt-1 h-9 w-full px-2.5 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">في أي وجبة؟</label>
                <select
                  value={mealSlot}
                  onChange={(e) => setMealSlot(e.target.value as MealSlot)}
                  className="obsidian-input mt-1 h-9 w-full px-2 text-xs"
                >
                  {MEAL_ORDER.map((m) => (
                    <option key={m} value={m}>
                      {MEAL_LABELS_AR[m]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-[var(--t-text-muted)]">
              <span className="tabular-nums font-bold text-[var(--t-accent-light)]">
                {previewTotals.calories} سعرة
              </span>
              <span className="tabular-nums">
                بروتين {previewTotals.protein}غ · نشويات {previewTotals.carbs}غ · دهون {previewTotals.fat}غ
              </span>
            </div>

            <button
              type="button"
              onClick={handleAddSelected}
              disabled={grams <= 0}
              className="gold-btn inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl text-xs cursor-pointer"
            >
              {justAddedId === selectedFood.id ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>تمت الإضافة!</span>
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />
                  <span>أضف إلى {MEAL_LABELS_AR[mealSlot]}</span>
                </>
              )}
            </button>

            {/* بدائل الطعام الذكية */}
            {selectedAlternatives.length > 0 && (
              <div className="border-t border-[var(--t-line)] pt-2.5 space-y-1.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--t-text-muted)]">
                  <RefreshCw className="h-3 w-3 text-[var(--t-accent)]" />
                  <span>بدائل مشابهة إذا لم يتوفر لديك:</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedAlternatives.map((alt) => (
                    <button
                      key={alt.id}
                      type="button"
                      onClick={() => {
                        setSelectedFood(alt);
                        setGrams(alt.defaultGrams);
                      }}
                      className="rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] px-2.5 py-1.5 text-[10px] text-[var(--t-text)] hover:border-[var(--t-line-accent)] cursor-pointer"
                    >
                      {alt.nameAr}{' '}
                      <span className="tabular-nums text-[var(--t-accent-light)]">
                        ({alt.caloriesPer100g} سعرة)
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* سجل أكلات اليوم */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--t-text)]">أكلات اليوم</h2>
          {todayLog.items.length > 0 && (
            <button
              type="button"
              onClick={onClearTodayMeals}
              className="text-[11px] text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] cursor-pointer"
            >
              مسح الكل
            </button>
          )}
        </div>

        {MEAL_ORDER.map((slot) => {
          const slotItems = todayLog.items.filter((i) => i.meal === slot);
          const slotTotals = calculateMealTotals(slotItems, foods);
          return (
            <div key={slot} className="luxury-card p-3.5">
              <div className="flex items-baseline justify-between border-b border-[var(--t-line)] pb-2">
                <h3 className="text-xs font-bold text-[var(--t-text)]">{MEAL_LABELS_AR[slot]}</h3>
                <span className="tabular-nums text-[11px] text-[var(--t-accent-light)]">
                  {slotTotals.calories} سعرة · بروتين {slotTotals.protein}غ
                </span>
              </div>
              {slotItems.length === 0 ? (
                <p className="py-2 text-[11px] text-[var(--t-text-subtle)]">لم تضف شيئاً بعد</p>
              ) : (
                <ul className="mt-1 divide-y divide-[var(--t-line-subtle)]">
                  {slotItems.map((item) => {
                    const food = foodMap.get(item.foodId);
                    if (!food) return null;
                    const t = calculateFoodTotals(food, item.grams);
                    return (
                      <li key={item.id} className="flex items-center justify-between gap-2 py-2">
                        <div className="min-w-0">
                          <p className="truncate text-xs text-[var(--t-text)]">{food.nameAr}</p>
                          <p className="tabular-nums text-[10px] text-[var(--t-text-subtle)]">
                            {item.grams} غرام · {t.calories} سعرة · بروتين {t.protein}غ
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveFoodItem(item.id)}
                          aria-label={`حذف ${food.nameAr}`}
                          className="flex h-7 w-7 items-center justify-center text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
};
