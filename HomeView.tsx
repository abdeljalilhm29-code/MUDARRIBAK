import React from 'react';
import {
  ArrowLeft,
  Check,
  Droplets,
  Flame,
  Plus,
  Minus,
  TrendingUp,
  Bell,
  Dumbbell,
  Utensils,
  Sparkles,
} from 'lucide-react';
import { ASSETS } from '../data/assets';
import {
  AppDataState,
  GOAL_LABELS_AR,
  LEVEL_LABELS_AR,
  NavTab,
  ProgressiveSuggestion,
} from '../types/fitness';
import {
  calculateMealTotals,
  calculateNutritionTargets,
  formatArabicDate,
  getLastNDaysISO,
  getTodayISO,
} from '../utils/calculations';

interface HomeViewProps {
  state: AppDataState;
  suggestions: ProgressiveSuggestion[];
  onNavigate: (tab: NavTab) => void;
  onStartTodayWorkout: (programDayId: string) => void;
  onAcceptSuggestion: (suggestion: ProgressiveSuggestion) => void;
  onDismissSuggestion: (exerciseId: string) => void;
  onUpdateWater: (deltaGlasses: number) => void;
  onOpenWizard?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  suggestions,
  onNavigate,
  onStartTodayWorkout,
  onAcceptSuggestion,
  onDismissSuggestion,
  onUpdateWater,
  onOpenWizard,
}) => {
  const { profile, programs, selectedProgramId, sessions, nutritionLogs, foods } = state;
  const activeProgram = programs.find((p) => p.id === selectedProgramId) ?? programs[0];

  const lastProgramSession = [...sessions]
    .filter((s) => s.completed && s.programId === activeProgram?.id)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const lastDayIndex = activeProgram
    ? activeProgram.days.findIndex((d) => d.id === lastProgramSession?.programDayId)
    : -1;
  const todayDay = activeProgram
    ? activeProgram.days[(lastDayIndex + 1) % activeProgram.days.length]
    : undefined;

  const todayISO = getTodayISO();
  const todayLog = nutritionLogs[todayISO] ?? { date: todayISO, waterGlasses: 0, items: [] };
  const todayTotals = calculateMealTotals(todayLog.items, foods);
  const targets = calculateNutritionTargets(profile);

  const last7 = getLastNDaysISO(7);
  const sessionsThisWeek = sessions.filter(
    (s) => s.completed && last7.includes(s.date)
  ).length;
  const weeklyGoal = Math.max(1, profile.weeklyGoalSessions ?? profile.trainingDaysPerWeek);
  const adherencePct = Math.min(100, Math.round((sessionsThisWeek / weeklyGoal) * 100));

  const weightDiff = Number((profile.targetWeightKg - profile.weightKg).toFixed(1));
  const caloriePct = Math.min(
    100,
    Math.round((todayTotals.calories / Math.max(1, targets.targetCalories)) * 100)
  );
  const waterLitersToday = Number((todayLog.waterGlasses * 0.25).toFixed(2));
  const waterGoalLiters = profile.dailyWaterLitersGoal || targets.waterLiters;
  const waterGoalGlasses = Math.max(1, Math.round(waterGoalLiters * 4));
  const waterPct = Math.min(100, Math.round((todayLog.waterGlasses / waterGoalGlasses) * 100));

  const alerts: { id: string; text: string; actionLabel?: string; onAction?: () => void }[] = [];
  if (state.activeSessionDraft) {
    alerts.push({
      id: 'draft',
      text: `عندك تمرين لم تنتهِ منه: ${state.activeSessionDraft.dayTitleAr}.`,
      actionLabel: 'أكمل الآن',
      onAction: () => onNavigate('workout'),
    });
  }
  if (suggestions.length > 0) {
    alerts.push({
      id: 'overload',
      text: `يمكنك زيادة الوزن في ${suggestions.length} تمرين.`,
    });
  }
  if (todayTotals.calories < targets.targetCalories * 0.7) {
    alerts.push({
      id: 'nutrition',
      text: `ما زال ينقصك ${Math.max(0, targets.targetCalories - todayTotals.calories)} سعرة اليوم.`,
      actionLabel: 'أضف أكلة',
      onAction: () => onNavigate('nutrition'),
    });
  }
  if (todayLog.waterGlasses < Math.ceil(waterGoalGlasses * 0.6)) {
    alerts.push({
      id: 'water',
      text: `شربت ${todayLog.waterGlasses} من ${waterGoalGlasses} أكواب ماء فقط.`,
    });
  }

  return (
    <div className="space-y-4">
      {/* بطاقة تمرين اليوم الواضحة */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--t-line)]">
        <img
          src={ASSETS.heroGym}
          alt="صالة تدريب رياضية"
          referrerPolicy="no-referrer"
          className="h-44 w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B0A08]/95 via-[#0B0A08]/70 to-[#0B0A08]/25"
        />
        <div className="absolute inset-0 flex flex-col justify-between p-4">
          <p className="text-[11px] text-white/85">
            {GOAL_LABELS_AR[profile.goal]} · {LEVEL_LABELS_AR[profile.level]} · {formatArabicDate(todayISO)}
          </p>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#F2D880]">
              أهلاً يا {profile.name} — تمرين اليوم
            </p>
            <h1 className="text-lg font-bold leading-snug text-white">
              {todayDay ? todayDay.titleAr : 'اختر خطتك'}
            </h1>
            {todayDay && (
              <p className="text-[11px] text-white/85">
                {todayDay.focusAr} · يحتاج <span className="tabular-nums">{todayDay.estimatedMin}</span> دقيقة
              </p>
            )}

            <div className="flex items-center gap-2 pt-1.5">
              {todayDay && (
                <button
                  type="button"
                  onClick={() => onStartTodayWorkout(todayDay.id)}
                  className="gold-btn inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs whitespace-nowrap cursor-pointer"
                >
                  <Dumbbell className="h-4 w-4" />
                  <span>{state.activeSessionDraft ? 'أكمل تمرينك' : 'ابدأ تمرين اليوم'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigate('exercises')}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl border border-white/35 bg-black/35 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm hover:bg-black/55 whitespace-nowrap cursor-pointer"
              >
                <span>التمارين</span>
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* نشاطك هذا الأسبوع */}
      <section className="luxury-card p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] text-[var(--t-text-subtle)]">خطتك الآن</p>
            <h2 className="truncate text-sm font-bold text-[var(--t-text)]">
              {activeProgram?.nameAr}
            </h2>
          </div>
          <span className="tabular-nums shrink-0 text-lg font-bold text-[var(--t-accent)]">
            {adherencePct}%
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--t-track)]">
          <div
            className="h-full rounded-full bg-gradient-to-l from-[var(--t-accent-light)] to-[var(--t-accent-dark)] transition-all duration-300"
            style={{ width: `${adherencePct}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--t-text-muted)]">
          <span>
            تدرّبت <span className="tabular-nums font-bold text-[var(--t-text)]">{sessionsThisWeek}</span> من{' '}
            <span className="tabular-nums font-bold text-[var(--t-text)]">{weeklyGoal}</span> جلسات هذا الأسبوع
          </span>
          <button
            type="button"
            onClick={() => onNavigate('workout')}
            className="font-bold text-[var(--t-accent-light)] whitespace-nowrap cursor-pointer"
          >
            كل الأيام
          </button>
        </div>
      </section>

      {onOpenWizard && (
        <button
          type="button"
          onClick={onOpenWizard}
          className="luxury-card flex w-full items-center justify-between gap-3 border-[var(--t-line-accent)] p-3.5 text-right cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--t-accent-soft)] text-[var(--t-accent-light)]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[var(--t-text)]">اصنع برنامجاً يناسب هدفك</p>
              <p className="truncate text-[11px] text-[var(--t-text-muted)]">
                المنزل أو النادي · للرجال والنساء · حسب قيودك البدنية
              </p>
            </div>
          </div>
          <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--t-accent)]" />
        </button>
      )}

      {/* أرقامك المهمة 2×2 */}
      <section className="grid grid-cols-2 gap-2.5">
        <div className="luxury-card p-3.5">
          <p className="text-[11px] text-[var(--t-text-subtle)]">وزنك الآن</p>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="tabular-nums text-xl font-bold text-[var(--t-text)]">
              {profile.weightKg}
            </span>
            <span className="text-xs text-[var(--t-text-muted)]">كغ</span>
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--t-text-muted)]">
            الهدف: <span className="tabular-nums font-semibold text-[var(--t-accent-light)]">{profile.targetWeightKg}</span> كغ
            {weightDiff !== 0 && ` (${weightDiff > 0 ? `+${weightDiff}` : weightDiff})`}
          </p>
        </div>

        <div className="luxury-card p-3.5">
          <p className="text-[11px] text-[var(--t-text-subtle)]">مرات التمرين</p>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="tabular-nums text-xl font-bold text-[var(--t-text)]">
              {sessions.filter((s) => s.completed).length}
            </span>
            <span className="text-xs text-[var(--t-text-muted)]">مرة</span>
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--t-text-muted)]">
            هذا الأسبوع: <span className="tabular-nums font-semibold text-[var(--t-accent-light)]">{sessionsThisWeek}</span>
          </p>
        </div>

        <div className="luxury-card p-3.5">
          <p className="flex items-center justify-between text-[11px] text-[var(--t-text-subtle)]">
            <span>أكلك اليوم</span>
            <Flame className="h-3.5 w-3.5 text-[var(--t-accent)]" />
          </p>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="tabular-nums text-xl font-bold text-[var(--t-text)]">
              {todayTotals.calories}
            </span>
            <span className="tabular-nums text-[11px] text-[var(--t-text-muted)]">
              من {targets.targetCalories}
            </span>
          </p>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--t-track)]">
            <div className="h-full rounded-full bg-[var(--t-accent)]" style={{ width: `${caloriePct}%` }} />
          </div>
        </div>

        <div className="luxury-card p-3.5">
          <p className="flex items-center justify-between text-[11px] text-[var(--t-text-subtle)]">
            <span>الماء (أكواب)</span>
            <Droplets className="h-3.5 w-3.5 text-[var(--t-accent)]" />
          </p>
          <p className="mt-1 flex items-baseline gap-1">
            <span className="tabular-nums text-xl font-bold text-[var(--t-text)]">
              {todayLog.waterGlasses}
            </span>
            <span className="tabular-nums text-[11px] text-[var(--t-text-muted)]">
              من {waterGoalGlasses} أكواب
            </span>
          </p>
          <div className="mt-1.5 flex items-center gap-1.5">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--t-track)]">
              <div className="h-full rounded-full bg-[var(--t-accent-light)]" style={{ width: `${waterPct}%` }} />
            </div>
            <button
              type="button"
              onClick={() => onUpdateWater(-1)}
              aria-label="نقص كوب ماء"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--t-line-strong)] text-[var(--t-text-muted)] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onUpdateWater(1)}
              aria-label="أضف كوب ماء"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--t-line-accent)] bg-[var(--t-accent-soft)] text-[var(--t-accent-light)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* اقتراح زيادة الوزن البسيط */}
      {suggestions.length > 0 && (
        <section className="luxury-card border-[var(--t-line-accent)] p-4">
          <div className="flex items-center gap-2 border-b border-[var(--t-line)] pb-2.5">
            <TrendingUp className="h-4 w-4 shrink-0 text-[var(--t-accent)]" />
            <div>
              <h2 className="text-sm font-bold text-[var(--t-text)]">أصبحت أقوى!</h2>
              <p className="text-[11px] text-[var(--t-text-muted)]">هل تريد زيادة الوزن قليلاً؟ لن يتغير شيء إلا بموافقتك</p>
            </div>
          </div>

          <div className="mt-2 divide-y divide-[var(--t-line)]">
            {suggestions.map((sug) => (
              <div key={sug.exerciseId} className="space-y-2 py-3 first:pt-1 last:pb-0">
                <div>
                  <h3 className="text-sm font-bold text-[var(--t-text)]">{sug.exerciseNameAr}</h3>
                  <p className="mt-0.5 text-xs text-[var(--t-accent-light)]">
                    من <span className="tabular-nums font-bold">{sug.currentWeightKg} كغ</span> إلى{' '}
                    <span className="tabular-nums font-bold">{sug.suggestedWeightKg} كغ</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onAcceptSuggestion(sug)}
                    className="gold-btn inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>نعم، زد الوزن</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDismissSuggestion(sug.exerciseId)}
                    className="ghost-btn inline-flex min-h-[40px] items-center justify-center rounded-xl px-3 py-1.5 text-xs cursor-pointer"
                  >
                    ليس الآن
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ملخص أكل اليوم ببساطة */}
      <section className="luxury-card p-4">
        <div className="flex items-center justify-between border-b border-[var(--t-line)] pb-2.5">
          <div className="flex items-center gap-2">
            <Utensils className="h-4 w-4 text-[var(--t-accent)]" />
            <h2 className="text-sm font-bold text-[var(--t-text)]">أكل اليوم</h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('nutrition')}
            className="text-xs font-bold text-[var(--t-accent-light)] cursor-pointer"
          >
            أضف أكلة
          </button>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-[var(--t-surface-deep)] p-2.5">
            <p className="text-[11px] font-semibold text-[var(--t-text-muted)]">بروتين</p>
            <p className="mt-0.5 tabular-nums text-base font-bold text-[var(--t-accent-light)]">
              {todayTotals.protein}غ
            </p>
            <p className="tabular-nums text-[10px] text-[var(--t-text-subtle)]">من {targets.proteinGrams}غ</p>
          </div>
          <div className="rounded-xl bg-[var(--t-surface-deep)] p-2.5">
            <p className="text-[11px] font-semibold text-[var(--t-text-muted)]">نشويات</p>
            <p className="mt-0.5 tabular-nums text-base font-bold text-[var(--t-text)]">
              {todayTotals.carbs}غ
            </p>
            <p className="tabular-nums text-[10px] text-[var(--t-text-subtle)]">من {targets.carbsGrams}غ</p>
          </div>
          <div className="rounded-xl bg-[var(--t-surface-deep)] p-2.5">
            <p className="text-[11px] font-semibold text-[var(--t-text-muted)]">دهون</p>
            <p className="mt-0.5 tabular-nums text-base font-bold text-[var(--t-text)]">
              {todayTotals.fat}غ
            </p>
            <p className="tabular-nums text-[10px] text-[var(--t-text-subtle)]">من {targets.fatGrams}غ</p>
          </div>
        </div>
      </section>

      {/* خطوات سريعة لليوم */}
      <section className="luxury-card p-4">
        <div className="flex items-center gap-2 border-b border-[var(--t-line)] pb-2.5">
          <Bell className="h-4 w-4 text-[var(--t-accent)]" />
          <h2 className="text-sm font-bold text-[var(--t-text)]">ماذا تفعل الآن؟</h2>
        </div>

        {alerts.length === 0 ? (
          <p className="mt-3 text-xs font-medium text-[var(--t-ok)]">ممتاز! أنجزت كل شيء لهذا اليوم.</p>
        ) : (
          <ul className="mt-1 divide-y divide-[var(--t-line)]">
            {alerts.map((alert) => (
              <li key={alert.id} className="flex items-center justify-between gap-2 py-2.5 text-xs text-[var(--t-text-body)]">
                <span>{alert.text}</span>
                {alert.actionLabel && alert.onAction && (
                  <button
                    type="button"
                    onClick={alert.onAction}
                    className="shrink-0 font-bold text-[var(--t-accent-light)] cursor-pointer"
                  >
                    {alert.actionLabel}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};
