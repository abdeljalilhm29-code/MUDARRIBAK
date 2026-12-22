import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Home,
  BookOpen,
  Dumbbell,
  Utensils,
  TrendingUp,
  User,
  Shield,
  MoreHorizontal,
  Palette,
  X,
} from 'lucide-react';
import {
  AdminUserRecord,
  FoodItem,
  AppDataState,
  Article,
  BodyMeasurement,
  Exercise,
  MealFoodItem,
  NavTab,
  ProgressPhoto,
  ProgressiveSuggestion,
  UserProfile,
  WorkoutProgram,
  WorkoutSession,
} from './types/fitness';
import {
  computeProgressiveSuggestions,
  getTodayISO,
} from './utils/calculations';
import { createInitialState, loadAppState, saveAppState } from './utils/storage';
import { AppThemeId, applyTheme, getThemeMeta, loadSavedTheme } from './utils/themes';
import { HomeView } from './components/HomeView';
import { ExercisesView } from './components/ExercisesView';
import { WorkoutView } from './components/WorkoutView';
import { NutritionView } from './components/NutritionView';
import { ProgressView } from './components/ProgressView';
import { ProfileView } from './components/ProfileView';
import { AdminView } from './components/AdminView';
import { ThemePicker } from './components/ThemePicker';
import { ProgramWizardModal } from './components/ProgramWizardModal';

const NAV_LABELS: Record<NavTab, string> = {
  home: 'الرئيسية',
  exercises: 'التمارين',
  workout: 'تدرّب',
  nutrition: 'الأكل',
  progress: 'تقدّمك',
  profile: 'حسابي',
  admin: 'الإدارة',
};

export default function App() {
  const [state, setState] = useState<AppDataState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);
  const [themeId, setThemeId] = useState<AppThemeId>(() => loadSavedTheme());
  const [themeSheetOpen, setThemeSheetOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    applyTheme(themeId);
  }, [themeId]);

  const handleSelectTheme = useCallback(
    (id: AppThemeId) => {
      setThemeId(id);
      notify(`تم تطبيق هوية «${getThemeMeta(id).nameAr}».`);
    },
    [notify]
  );

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // الحفظ التلقائي الفوري في التخزين المحلي
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // حساب اقتراحات المدرب الذكي (لا يغير أي وزن تلقائياً أبداً)
  const suggestions = useMemo(
    () =>
      computeProgressiveSuggestions(
        state.sessions,
        state.exercises,
        state.customWorkingWeights,
        state.dismissedSuggestions
      ),
    [state.sessions, state.exercises, state.customWorkingWeights, state.dismissedSuggestions]
  );

  const navigate = (tab: NavTab) => {
    setActiveTab(tab);
    setMoreDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ========== معالجات التدريب والمدرب الذكي ==========
  const handleStartDay = (program: WorkoutProgram, dayId: string) => {
    const day = program.days.find((d) => d.id === dayId);
    if (!day) return;
    const exMap = new Map(state.exercises.map((e) => [e.id, e]));

    const entries = day.exercises.map((slot) => {
      const ex = exMap.get(slot.exerciseId);
      const lastWorking = state.customWorkingWeights[slot.exerciseId] ?? 0;
      return {
        exerciseId: slot.exerciseId,
        exerciseNameAr: ex?.nameAr ?? slot.exerciseId,
        targetSets: slot.sets,
        targetRepsMin: slot.repsMin,
        targetRepsMax: slot.repsMax,
        sets: Array.from({ length: slot.sets }, (_, i) => ({
          setNumber: i + 1,
          weightKg: lastWorking,
          reps: slot.repsMin,
          completed: false,
          goodForm: true,
        })),
      };
    });

    setState((prev) => ({
      ...prev,
      selectedProgramId: program.id,
      activeSessionDraft: {
        startedAt: Date.now(),
        programId: program.id,
        programDayId: day.id,
        dayTitleAr: day.titleAr,
        entries,
        notes: '',
      },
    }));
    navigate('workout');
  };

  const handleStartTodayFromHome = (dayId: string) => {
    if (state.activeSessionDraft) {
      navigate('workout');
      return;
    }
    const prog = state.programs.find((p) => p.id === state.selectedProgramId) ?? state.programs[0];
    if (prog) handleStartDay(prog, dayId);
  };

  const handleFinishSession = (session: WorkoutSession) => {
    setState((prev) => {
      const nextWeights = { ...prev.customWorkingWeights };
      for (const entry of session.entries) {
        const done = entry.sets.filter((s) => s.completed);
        if (done.length > 0) {
          const topW = Math.max(...done.map((s) => s.weightKg));
          if (topW > 0) nextWeights[entry.exerciseId] = topW;
        }
      }
      return {
        ...prev,
        sessions: [...prev.sessions, session],
        customWorkingWeights: nextWeights,
        activeSessionDraft: null,
      };
    });
    notify('تم حفظ تمرينك بنجاح! أحسنت.');
  };

  const handleAcceptSuggestion = (sug: ProgressiveSuggestion) => {
    setState((prev) => ({
      ...prev,
      customWorkingWeights: {
        ...prev.customWorkingWeights,
        [sug.exerciseId]: sug.suggestedWeightKg,
      },
    }));
    notify(`رائع! صار وزن ${sug.exerciseNameAr}: ${sug.suggestedWeightKg} كغ.`);
  };

  const handleDismissSuggestion = (exerciseId: string) => {
    const latestSessionDate = [...state.sessions]
      .filter((s) => s.completed && s.entries.some((e) => e.exerciseId === exerciseId))
      .sort((a, b) => b.date.localeCompare(a.date))[0]?.date;

    if (!latestSessionDate) return;
    setState((prev) => ({
      ...prev,
      dismissedSuggestions: {
        ...prev.dismissedSuggestions,
        [exerciseId]: latestSessionDate,
      },
    }));
    notify('حسناً، سنذكّرك بها لاحقاً.');
  };

  // ========== معالجات التغذية والماء ==========
  const handleUpdateWater = (deltaGlasses: number) => {
    const today = getTodayISO();
    setState((prev) => {
      const current = prev.nutritionLogs[today] ?? { date: today, waterGlasses: 0, items: [] };
      const nextGlasses = Math.max(0, Math.min(30, current.waterGlasses + deltaGlasses));
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [today]: { ...current, waterGlasses: nextGlasses },
        },
      };
    });
  };

  const handleAddFoodItem = (item: Omit<MealFoodItem, 'id'>) => {
    const today = getTodayISO();
    setState((prev) => {
      const current = prev.nutritionLogs[today] ?? { date: today, waterGlasses: 0, items: [] };
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [today]: {
            ...current,
            items: [
              ...current.items,
              { ...item, id: `mi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
            ],
          },
        },
      };
    });
    notify('تمت إضافة الأكلة إلى يومك.');
  };

  const handleRemoveFoodItem = (itemId: string) => {
    const today = getTodayISO();
    setState((prev) => {
      const current = prev.nutritionLogs[today];
      if (!current) return prev;
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [today]: { ...current, items: current.items.filter((i) => i.id !== itemId) },
        },
      };
    });
  };

  const handleApplySamplePlan = (items: Omit<MealFoodItem, 'id'>[]) => {
    const today = getTodayISO();
    setState((prev) => {
      const current = prev.nutritionLogs[today] ?? { date: today, waterGlasses: 0, items: [] };
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [today]: {
            ...current,
            items: items.map((it, idx) => ({ ...it, id: `plan-${Date.now()}-${idx}` })),
          },
        },
      };
    });
    notify('تم وضع وجبات اليوم لك جاهزة.');
  };

  const handleClearTodayMeals = () => {
    const today = getTodayISO();
    setState((prev) => {
      const current = prev.nutritionLogs[today];
      if (!current) return prev;
      return {
        ...prev,
        nutritionLogs: {
          ...prev.nutritionLogs,
          [today]: { ...current, items: [] },
        },
      };
    });
    notify('تم مسح أكلات اليوم.');
  };

  // ========== معالجات القياسات والصور ==========
  const handleAddMeasurement = (m: Omit<BodyMeasurement, 'id'>) => {
    setState((prev) => ({
      ...prev,
      measurements: [...prev.measurements, { ...m, id: `m-${Date.now()}` }],
      profile: { ...prev.profile, weightKg: m.weightKg, heightCm: m.heightCm },
    }));
    notify('تم حفظ قياسات الجسم وتحديث وزنك الحالي.');
  };

  const handleDeleteMeasurement = (id: string) => {
    setState((prev) => ({
      ...prev,
      measurements: prev.measurements.filter((m) => m.id !== id),
    }));
  };

  const handleAddPhoto = (p: Omit<ProgressPhoto, 'id'>) => {
    setState((prev) => ({
      ...prev,
      progressPhotos: [{ ...p, id: `ph-${Date.now()}` }, ...prev.progressPhotos],
    }));
    notify('تم حفظ صورة المتابعة محلياً.');
  };

  const handleDeletePhoto = (id: string) => {
    setState((prev) => ({
      ...prev,
      progressPhotos: prev.progressPhotos.filter((p) => p.id !== id),
    }));
  };

  // ========== معالجات الملف الشخصي والإدارة ==========
  const handleUpdateProfile = (next: UserProfile) => {
    setState((prev) => ({ ...prev, profile: next }));
    notify('تم تحديث ملفك الشخصي وحاسبة السعرات.');
  };

  const handleAddExercise = (ex: Exercise) => {
    setState((prev) => ({ ...prev, exercises: [ex, ...prev.exercises] }));
    notify('تمت إضافة التمرين الجديد إلى المكتبة.');
  };

  const handleDeleteExercise = (id: string) => {
    setState((prev) => ({ ...prev, exercises: prev.exercises.filter((e) => e.id !== id) }));
    notify('تم حذف التمرين.');
  };

  const handleAddFood = (food: FoodItem) => {
    setState((prev) => ({ ...prev, foods: [food, ...prev.foods] }));
    notify('تمت إضافة الطعام إلى قاعدة البيانات.');
  };

  const handleDeleteFood = (id: string) => {
    setState((prev) => ({ ...prev, foods: prev.foods.filter((f) => f.id !== id) }));
    notify('تم حذف الطعام.');
  };

  const handleAddArticle = (art: Article) => {
    setState((prev) => ({ ...prev, articles: [art, ...prev.articles] }));
    notify('تم نشر المقال.');
  };

  const handleDeleteArticle = (id: string) => {
    setState((prev) => ({ ...prev, articles: prev.articles.filter((a) => a.id !== id) }));
    notify('تم حذف المقال.');
  };

  const handleAddUser = (u: AdminUserRecord) => {
    setState((prev) => ({ ...prev, adminUsers: [u, ...prev.adminUsers] }));
    notify('تمت إضافة سجل المستخدم.');
  };

  const handleToggleUserStatus = (id: string) => {
    setState((prev) => ({
      ...prev,
      adminUsers: prev.adminUsers.map((u) =>
        u.id === id ? { ...u, status: u.status === 'active' ? 'paused' : 'active' } : u
      ),
    }));
  };

  const handleDeleteUser = (id: string) => {
    setState((prev) => ({ ...prev, adminUsers: prev.adminUsers.filter((u) => u.id !== id) }));
    notify('تم حذف سجل المستخدم.');
  };

  const handleSaveGeneratedProgram = (program: WorkoutProgram, profilePatch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...profilePatch },
      programs: [program, ...prev.programs],
      selectedProgramId: program.id,
    }));
    navigate('workout');
    notify('تم إنشاء واعتماد برنامجك المخصص! يمكنك تعديله يدوياً بأي وقت.');
  };

  const handleUpdateProgram = (nextProgram: WorkoutProgram) => {
    setState((prev) => ({
      ...prev,
      programs: prev.programs.map((p) => (p.id === nextProgram.id ? nextProgram : p)),
    }));
  };

  const handleDeleteCustomProgram = (programId: string) => {
    setState((prev) => {
      const remaining = prev.programs.filter((p) => p.id !== programId);
      const nextSelected =
        prev.selectedProgramId === programId ? remaining[0]?.id ?? '' : prev.selectedProgramId;
      return {
        ...prev,
        programs: remaining,
        selectedProgramId: nextSelected,
      };
    });
    notify('تم حذف البرنامج المخصص.');
  };

  const handleToggleExcludeExercise = (exerciseId: string) => {
    setState((prev) => {
      const cur = prev.profile.excludedExerciseIds ?? [];
      const exists = cur.includes(exerciseId);
      const next = exists ? cur.filter((id) => id !== exerciseId) : [...cur, exerciseId];
      notify(exists ? 'تمت إعادة إتاحة التمرين.' : 'تم استبعاد التمرين من البرامج المقترحة.');
      return {
        ...prev,
        profile: {
          ...prev.profile,
          excludedExerciseIds: next,
        },
      };
    });
  };

  const handleUpdateGoalCounts = (weekly: number, monthly: number) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        weeklyGoalSessions: weekly,
        monthlyGoalSessions: monthly,
      },
    }));
  };

  const handleResetAll = () => {
    const fresh = createInitialState();
    setState(fresh);
    notify('تمت إعادة ضبط التطبيق إلى البيانات الأولية.');
  };

  return (
    <div className="min-h-screen bg-[var(--t-outer-bg)] text-[var(--t-text)] flex justify-center">
      {/* إطار شاشة الهاتف بالضبط (390px–430px) */}
      <div className="relative flex min-h-screen w-full max-w-[430px] flex-col bg-[var(--t-canvas)] shadow-[var(--t-shadow)] min-[431px]:border-x min-[431px]:border-[var(--t-line)]">
        {/* الشريط العلوي بمقاس الهاتف */}
        <header className="sticky top-0 z-20 flex h-13 items-center justify-between gap-2 border-b border-[var(--t-line)] bg-[var(--t-header-bg)] px-3.5 backdrop-blur-md">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-display text-base font-bold text-[var(--t-accent)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            مدرّبك الشخصي
          </button>

          <span className="truncate text-xs font-medium text-[var(--t-text-muted)]">
            {NAV_LABELS[activeTab]}
          </span>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setThemeSheetOpen(true)}
              aria-label="تغيير الألوان والهوية"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-accent)] hover:border-[var(--t-line-accent)] cursor-pointer"
            >
              <Palette className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('profile')}
              aria-label="الملف الشخصي"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-accent)] hover:border-[var(--t-line-accent)] cursor-pointer"
            >
              <User className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* المحتوى الرئيسي بمقاس الهاتف */}
        <main className="flex-1 px-3.5 pt-3.5 pb-20">
          {activeTab === 'home' && (
            <HomeView
              state={state}
              suggestions={suggestions}
              onNavigate={navigate}
              onStartTodayWorkout={handleStartTodayFromHome}
              onAcceptSuggestion={handleAcceptSuggestion}
              onDismissSuggestion={handleDismissSuggestion}
              onUpdateWater={handleUpdateWater}
              onOpenWizard={() => setWizardOpen(true)}
            />
          )}
          {activeTab === 'exercises' && (
            <ExercisesView
              exercises={state.exercises}
              excludedExerciseIds={state.profile.excludedExerciseIds}
              onToggleExcludeExercise={handleToggleExcludeExercise}
            />
          )}
          {activeTab === 'workout' && (
            <WorkoutView
              state={state}
              suggestions={suggestions}
              onSelectProgram={(programId) =>
                setState((prev) => ({ ...prev, selectedProgramId: programId }))
              }
              onStartDay={handleStartDay}
              onUpdateDraft={(draft) =>
                setState((prev) => ({ ...prev, activeSessionDraft: draft }))
              }
              onFinishSession={handleFinishSession}
              onCancelDraft={() =>
                setState((prev) => ({ ...prev, activeSessionDraft: null }))
              }
              onAcceptSuggestion={handleAcceptSuggestion}
              onDismissSuggestion={handleDismissSuggestion}
              onOpenWizard={() => setWizardOpen(true)}
              onUpdateProgram={handleUpdateProgram}
              onDeleteCustomProgram={handleDeleteCustomProgram}
              onNotify={notify}
            />
          )}
          {activeTab === 'nutrition' && (
            <NutritionView
              state={state}
              onAddFoodItem={handleAddFoodItem}
              onRemoveFoodItem={handleRemoveFoodItem}
              onApplySamplePlan={handleApplySamplePlan}
              onUpdateWater={handleUpdateWater}
              onClearTodayMeals={handleClearTodayMeals}
            />
          )}
          {activeTab === 'progress' && (
            <ProgressView
              state={state}
              themeMeta={getThemeMeta(themeId)}
              onAddMeasurement={handleAddMeasurement}
              onDeleteMeasurement={handleDeleteMeasurement}
              onAddPhoto={handleAddPhoto}
              onDeletePhoto={handleDeletePhoto}
              onUpdateGoalCounts={handleUpdateGoalCounts}
              onNotify={notify}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileView
              state={state}
              themeId={themeId}
              onSelectTheme={handleSelectTheme}
              onUpdateProfile={handleUpdateProfile}
              onImportState={(imported) => setState(imported)}
              onResetAll={handleResetAll}
              onOpenWizard={() => setWizardOpen(true)}
              onNotify={notify}
            />
          )}
          {activeTab === 'admin' && (
            <AdminView
              state={state}
              onAddExercise={handleAddExercise}
              onDeleteExercise={handleDeleteExercise}
              onAddFood={handleAddFood}
              onDeleteFood={handleDeleteFood}
              onAddArticle={handleAddArticle}
              onDeleteArticle={handleDeleteArticle}
              onAddUser={handleAddUser}
              onToggleUserStatus={handleToggleUserStatus}
              onDeleteUser={handleDeleteUser}
              onNotify={notify}
            />
          )}
        </main>

        {/* شريط التنقل السفلي الملتصق بمقاس الهاتف */}
        <nav
          aria-label="التنقل السفلي"
          className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-[var(--t-line)] bg-[var(--t-nav-bg)] pb-safe backdrop-blur-md"
        >
          <div className="grid h-15 grid-cols-5 items-center">
            {([
              { id: 'home', label: 'الرئيسية', icon: Home },
              { id: 'exercises', label: 'التمارين', icon: BookOpen },
              { id: 'workout', label: 'تدرّب', icon: Dumbbell },
              { id: 'nutrition', label: 'الأكل', icon: Utensils },
            ] as { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[]).map(
              ({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => navigate(id)}
                    className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                      active ? 'text-[var(--t-accent)]' : 'text-[var(--t-text-subtle)]'
                    }`}
                  >
                    <Icon className="h-[19px] w-[19px]" />
                    <span className="text-[11px] font-medium whitespace-nowrap">{label}</span>
                  </button>
                );
              }
            )}
            <button
              type="button"
              onClick={() => setMoreDrawerOpen(true)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                activeTab === 'progress' || activeTab === 'profile' || activeTab === 'admin'
                  ? 'text-[var(--t-accent)]'
                  : 'text-[var(--t-text-subtle)]'
              }`}
            >
              <MoreHorizontal className="h-[19px] w-[19px]" />
              <span className="text-[11px] font-medium whitespace-nowrap">المزيد</span>
            </button>
          </div>
        </nav>

        {/* قائمة المزيد داخل حدود الهاتف */}
        {moreDrawerOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
            onClick={() => setMoreDrawerOpen(false)}
          >
            <div
              className="w-full max-w-[430px] rounded-t-3xl border-t border-x border-[var(--t-line)] bg-[var(--t-surface-modal)] p-5 pb-7"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--t-line-strong)]" aria-hidden="true" />
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--t-text)]">صفحات أخرى</h2>
                <button
                  type="button"
                  onClick={() => setMoreDrawerOpen(false)}
                  aria-label="إغلاق القائمة"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--t-line)] text-[var(--t-text-muted)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-2">
                {([
                  { id: 'progress', label: 'تقدّمك وأرقامك', icon: TrendingUp },
                  { id: 'profile', label: 'حسابي والألوان', icon: User },
                  { id: 'admin', label: 'إدارة التمارين والأكل والمقالات', icon: Shield },
                ] as { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[]).map(
                  ({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => navigate(id)}
                      className={`flex min-h-[48px] w-full items-center gap-3 rounded-xl border px-3.5 text-sm font-medium cursor-pointer ${
                        activeTab === id
                          ? 'border-[var(--t-accent)] bg-[var(--t-accent-soft)] text-[var(--t-accent-light)]'
                          : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-[var(--t-accent)]" />
                      <span>{label}</span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        {/* منتقي الألوان داخل حدود الهاتف */}
        {themeSheetOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm"
            onClick={() => setThemeSheetOpen(false)}
          >
            <div
              className="w-full max-w-[430px] rounded-t-3xl border-t border-x border-[var(--t-line)] bg-[var(--t-surface-modal)] p-5 pb-7"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--t-line-strong)]" aria-hidden="true" />
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--t-text)]">ألوان التطبيق</h2>
                <button
                  type="button"
                  onClick={() => setThemeSheetOpen(false)}
                  aria-label="إغلاق الألوان"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--t-line)] text-[var(--t-text-muted)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ThemePicker
                themeId={themeId}
                onSelect={(id) => {
                  handleSelectTheme(id);
                  setThemeSheetOpen(false);
                }}
                title="اختر اللون الذي تحبه"
              />
            </div>
          </div>
        )}

        {/* معالج البرنامج الذكي */}
        <ProgramWizardModal
          open={wizardOpen}
          profile={state.profile}
          exercises={state.exercises}
          onClose={() => setWizardOpen(false)}
          onConfirm={handleSaveGeneratedProgram}
        />

        {/* إشعار Toast مؤقت بمقاس الهاتف */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-18 left-1/2 z-50 w-[calc(100%-28px)] max-w-[402px] -translate-x-1/2 rounded-xl border border-[var(--t-line-accent)] bg-[var(--t-surface-elevated)] px-3.5 py-2.5 text-center text-xs font-medium text-[var(--t-text)] shadow-2xl backdrop-blur"
          >
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
