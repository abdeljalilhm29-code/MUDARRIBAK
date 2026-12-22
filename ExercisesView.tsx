import React, { useMemo, useState } from 'react';
import {
  Search,
  X,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Ban,
  Home,
  Sparkles,
} from 'lucide-react';
import {
  Exercise,
  LEVEL_LABELS_AR,
  LOCATION_LABELS_AR,
  MUSCLE_LABELS_AR,
  RESTRICTION_LABELS_AR,
  TrainingLevel,
  TrainingLocation,
} from '../types/fitness';
import { ExerciseImage } from './ExerciseImage';
import { AnatomyDiagram } from './AnatomyDiagram';

interface ExercisesViewProps {
  exercises: Exercise[];
  excludedExerciseIds?: string[];
  onToggleExcludeExercise?: (exerciseId: string) => void;
}

type CategoryTabId =
  | 'all'
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'abs'
  | 'legs'
  | 'glutes'
  | 'full_body'
  | 'cardio'
  | 'mobility';

const CATEGORY_TABS: { id: CategoryTabId; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'chest', label: 'الصدر' },
  { id: 'back', label: 'الظهر' },
  { id: 'shoulders', label: 'الأكتاف' },
  { id: 'arms', label: 'الذراعان' },
  { id: 'abs', label: 'البطن' },
  { id: 'legs', label: 'الأرجل' },
  { id: 'glutes', label: 'الأرداف' },
  { id: 'full_body', label: 'جسم كامل' },
  { id: 'cardio', label: 'كارديو' },
  { id: 'mobility', label: 'مرونة' },
];

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  exercises,
  excludedExerciseIds = [],
  onToggleExcludeExercise,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryTabId>('all');
  const [selectedLevel, setSelectedLevel] = useState<TrainingLevel | 'all'>('all');
  const [selectedLocation, setSelectedLocation] = useState<'all' | 'home' | 'gym'>('all');
  const [selectedEquipment, setSelectedEquipment] = useState<string>('all');
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  const [anatomySide, setAnatomySide] = useState<'front' | 'back'>('front');

  const equipmentOptions = useMemo(() => {
    const set = new Set<string>();
    exercises.forEach((ex) => set.add(ex.equipment));
    return Array.from(set);
  }, [exercises]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'arms') {
          if (!['biceps', 'triceps', 'forearms'].includes(ex.muscleGroup)) return false;
        } else if (ex.muscleGroup !== selectedCategory) {
          return false;
        }
      }
      if (selectedLevel !== 'all' && ex.difficulty !== selectedLevel) return false;
      if (selectedEquipment !== 'all' && ex.equipment !== selectedEquipment) return false;
      if (selectedLocation !== 'all') {
        const loc: TrainingLocation = ex.location ?? (ex.equipment === 'وزن الجسم' ? 'both' : 'gym');
        if (selectedLocation === 'home' && loc === 'gym') return false;
        if (selectedLocation === 'gym' && loc === 'home') return false;
      }
      if (!q) return true;
      return (
        ex.nameAr.toLowerCase().includes(q) ||
        ex.nameEn.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
        MUSCLE_LABELS_AR[ex.muscleGroup].toLowerCase().includes(q)
      );
    });
  }, [exercises, query, selectedCategory, selectedLevel, selectedLocation, selectedEquipment]);

  const openDetails = (ex: Exercise) => {
    setActiveExercise(ex);
    setAnatomySide(ex.anatomyView === 'back' ? 'back' : 'front');
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setSelectedLevel('all');
    setSelectedLocation('all');
    setSelectedEquipment('all');
  };

  return (
    <div className="space-y-3.5">
      <div>
        <h1 className="text-lg font-bold text-[var(--t-text)]">كل التمارين</h1>
        <p className="text-xs text-[var(--t-text-muted)]">
          اختر العضلة أو المكان، واضغط على التمرين لترى الشرح والبدائل
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--t-text-subtle)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ابحث عن تمرين أو عضلة أو أداة..."
          className="obsidian-input h-10 w-full pr-9 pl-3 text-xs"
        />
      </div>

      {/* 10 فئات واضحة للعضلات — شريط أفقي للهاتف */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-[var(--t-accent)] text-[var(--t-accent-ink)] font-bold'
                : 'border border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* فلاتر المستوى والمكان والمعدات */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5 rounded-lg border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-0.5">
            {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`min-h-[30px] rounded-md px-2 py-1 text-[10px] font-medium whitespace-nowrap cursor-pointer ${
                  selectedLevel === lvl
                    ? 'bg-[var(--t-accent-soft)] text-[var(--t-accent-light)]'
                    : 'text-[var(--t-text-subtle)]'
                }`}
              >
                {lvl === 'all' ? 'الكل' : LEVEL_LABELS_AR[lvl]}
              </button>
            ))}
          </div>
          <span className="tabular-nums text-[11px] text-[var(--t-text-subtle)]">
            {filtered.length} تمرين
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value as 'all' | 'home' | 'gym')}
            aria-label="تصفية حسب مكان التمرين"
            className="obsidian-input h-9 w-full px-2.5 text-[11px]"
          >
            <option value="all">كل الأماكن</option>
            <option value="home">في المنزل</option>
            <option value="gym">في النادي</option>
          </select>

          <select
            value={selectedEquipment}
            onChange={(e) => setSelectedEquipment(e.target.value)}
            aria-label="تصفية حسب المعدات"
            className="obsidian-input h-9 w-full px-2.5 text-[11px]"
          >
            <option value="all">كل المعدات</option>
            {equipmentOptions.map((eq) => (
              <option key={eq} value={eq}>
                {eq}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* شبكة عمودين مدمجة بمقاس الهاتف */}
      {filtered.length === 0 ? (
        <div className="luxury-card p-8 text-center">
          <p className="text-xs text-[var(--t-text-muted)]">لا توجد تمارين مطابقة.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="ghost-btn mt-3 min-h-[36px] rounded-lg px-4 py-1.5 text-xs cursor-pointer"
          >
            إعادة ضبط
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          {filtered.map((ex) => {
            const isExcluded = excludedExerciseIds.includes(ex.id);
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => openDetails(ex)}
                className={`group luxury-card luxury-card-hover relative flex flex-col overflow-hidden text-right cursor-pointer ${
                  isExcluded ? 'opacity-70 border-[var(--t-danger)]' : ''
                }`}
              >
                <ExerciseImage exercise={ex} className="h-28 w-full" />
                {isExcluded && (
                  <span className="absolute top-1.5 right-1.5 rounded-md bg-black/80 px-1.5 py-0.5 text-[9px] font-bold text-red-300">
                    مستبعد
                  </span>
                )}
                <div className="flex flex-1 flex-col justify-between p-2.5">
                  <div>
                    <p className="text-[10px] text-[var(--t-accent-light)]">
                      {MUSCLE_LABELS_AR[ex.muscleGroup]} · {LEVEL_LABELS_AR[ex.difficulty]}
                    </p>
                    <h3 className="mt-0.5 line-clamp-2 font-display text-xs font-bold leading-snug text-[var(--t-text)]">
                      {ex.nameAr}
                    </h3>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-[var(--t-line-subtle)] pt-1.5 text-[10px] text-[var(--t-text-muted)]">
                    <span className="tabular-nums">
                      {ex.defaultSets} × {ex.defaultRepsMin}
                    </span>
                    <span className="truncate">{ex.equipment}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* نافذة تفاصيل التمرين داخل إطار الهاتف */}
      {activeExercise && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setActiveExercise(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="exercise-modal-title"
        >
          <div
            className="max-h-[90vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl border-t border-x border-[var(--t-line)] bg-[var(--t-surface-modal)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-[var(--t-line)] bg-[var(--t-surface-modal)] px-4 py-3 backdrop-blur">
              <div className="min-w-0">
                <p className="text-[10px] text-[var(--t-accent-light)]">
                  {MUSCLE_LABELS_AR[activeExercise.muscleGroup]} · {LEVEL_LABELS_AR[activeExercise.difficulty]} · {activeExercise.equipment}
                </p>
                <h2 id="exercise-modal-title" className="truncate text-base font-bold text-[var(--t-text)]">
                  {activeExercise.nameAr}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveExercise(null)}
                aria-label="إغلاق تفاصيل التمرين"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--t-line)] text-[var(--t-text-muted)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 p-4">
              {/* صورة مدمجة بمقاس الهاتف */}
              <div className="overflow-hidden rounded-xl border border-[var(--t-line)]">
                <ExerciseImage exercise={activeExercise} className="h-44 w-full" />
                <div className="bg-[var(--t-surface-deep)] px-3 py-1.5 text-center text-[11px] text-[var(--t-text-muted)]" dir="ltr">
                  {activeExercise.nameEn}
                </div>
              </div>

              {/* الرسم التشريحي المدمج */}
              <div className="flex flex-col items-center rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-3">
                <div className="mb-2 flex items-center gap-1 rounded-lg border border-[var(--t-line)] bg-[var(--t-surface)] p-0.5">
                  <button
                    type="button"
                    onClick={() => setAnatomySide('front')}
                    className={`rounded-md px-3 py-1 text-[11px] cursor-pointer ${
                      anatomySide === 'front'
                        ? 'bg-[var(--t-accent)] text-[var(--t-accent-ink)] font-bold'
                        : 'text-[var(--t-text-muted)]'
                    }`}
                  >
                    من الأمام
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnatomySide('back')}
                    className={`rounded-md px-3 py-1 text-[11px] cursor-pointer ${
                      anatomySide === 'back'
                        ? 'bg-[var(--t-accent)] text-[var(--t-accent-ink)] font-bold'
                        : 'text-[var(--t-text-muted)]'
                    }`}
                  >
                    من الخلف
                  </button>
                </div>
                <AnatomyDiagram
                  view={anatomySide}
                  primaryIds={activeExercise.anatomyHighlightIds}
                  secondaryIds={activeExercise.anatomySecondaryIds}
                />
              </div>

              {/* معلومات سريعة */}
              <div className="space-y-2 rounded-xl border border-[var(--t-line)] bg-[var(--t-surface)] p-3.5 text-xs">
                <p>
                  <span className="text-[var(--t-text-subtle)]">العضلة الأساسية: </span>
                  <span className="font-semibold text-[var(--t-accent-light)]">
                    {activeExercise.primaryMuscles.join('، ')}
                  </span>
                </p>
                {activeExercise.secondaryMuscles.length > 0 && (
                  <p>
                    <span className="text-[var(--t-text-subtle)]">تساعدها: </span>
                    <span className="text-[var(--t-text)]">
                      {activeExercise.secondaryMuscles.join('، ')}
                    </span>
                  </p>
                )}
                {activeExercise.location && (
                  <p>
                    <span className="text-[var(--t-text-subtle)]">المكان المناسب: </span>
                    <span className="font-medium text-[var(--t-text)]">
                      {LOCATION_LABELS_AR[activeExercise.location]}
                    </span>
                  </p>
                )}
                <p className="tabular-nums">
                  <span className="text-[var(--t-text-subtle)]">كم تلعب: </span>
                  <span className="font-semibold text-[var(--t-text)]">
                    {activeExercise.defaultSets} مرات · {activeExercise.defaultRepsMin} إلى {activeExercise.defaultRepsMax} · راحة {activeExercise.defaultRestSec} ثانية
                  </span>
                </p>
              </div>

              {/* تلميح الوضعية الصحيحة */}
              {activeExercise.postureCue && (
                <section className="rounded-xl border border-[var(--t-line-accent)] bg-[var(--t-surface-elevated)] p-3 text-xs">
                  <p className="flex items-center gap-1.5 font-bold text-[var(--t-accent-light)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>تذكّر هذه الوضعية:</span>
                  </p>
                  <p className="mt-1 leading-relaxed text-[var(--t-text)]">
                    {activeExercise.postureCue}
                  </p>
                </section>
              )}

              {/* خطوات التنفيذ */}
              <section className="space-y-2">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-[var(--t-text)]">
                  <CheckCircle2 className="h-4 w-4 text-[var(--t-accent)]" />
                  <span>كيف تعمل التمرين؟</span>
                </h3>
                <ol className="space-y-2 text-xs leading-relaxed text-[var(--t-text-body)]">
                  {activeExercise.instructions.map((step, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="tabular-nums flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[var(--t-accent-soft)] text-[10px] font-bold text-[var(--t-accent-light)]">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {/* البديل المنزلي وبديل المبتدئين */}
              {(activeExercise.homeAlternative || activeExercise.beginnerAlternative) && (
                <section className="space-y-2 rounded-xl border border-[var(--t-line)] bg-[var(--t-surface)] p-3.5 text-xs">
                  <h3 className="flex items-center gap-1.5 font-bold text-[var(--t-text)]">
                    <Home className="h-3.5 w-3.5 text-[var(--t-accent)]" />
                    <span>بدائل أسهل أو منزلية</span>
                  </h3>
                  {activeExercise.homeAlternative && (
                    <p className="leading-relaxed text-[var(--t-text-body)]">
                      <span className="font-semibold text-[var(--t-accent-light)]">في المنزل: </span>
                      {activeExercise.homeAlternative}
                    </p>
                  )}
                  {activeExercise.beginnerAlternative && (
                    <p className="leading-relaxed text-[var(--t-text-body)]">
                      <span className="font-semibold text-[var(--t-accent-light)]">للمبتدئين: </span>
                      {activeExercise.beginnerAlternative}
                    </p>
                  )}
                </section>
              )}

              {/* الأخطاء الشائعة */}
              <section className="rounded-xl border border-[var(--t-warn-border)] bg-[var(--t-warn-bg)] p-3.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--t-warn)]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>انتبه، لا تفعل هذا:</span>
                </h3>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[var(--t-text-body)]">
                  {activeExercise.commonMistakes.map((mistake, idx) => (
                    <li key={idx}>• {mistake}</li>
                  ))}
                </ul>
              </section>

              {/* السلامة + تنبيه المناطق الحساسة */}
              <section className="rounded-xl border border-[var(--t-ok-border)] bg-[var(--t-ok-bg)] p-3.5">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[var(--t-ok)]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>نصائح لتبقى بأمان:</span>
                </h3>
                <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[var(--t-text-body)]">
                  {activeExercise.safetyTips.map((tip, idx) => (
                    <li key={idx}>• {tip}</li>
                  ))}
                </ul>
                {activeExercise.avoidIf && activeExercise.avoidIf.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--t-ok-border)] pt-2">
                    <span className="text-[10px] text-[var(--t-text-muted)]">يُراعى الحذر عند ألم:</span>
                    {activeExercise.avoidIf.map((r) => (
                      <span
                        key={r}
                        className="rounded-md bg-[var(--t-warn-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--t-warn)]"
                      >
                        {RESTRICTION_LABELS_AR[r]}
                      </span>
                    ))}
                  </div>
                )}
              </section>

              {/* زر استبعاد أو إعادة إدراج التمرين */}
              {onToggleExcludeExercise && (
                <button
                  type="button"
                  onClick={() => onToggleExcludeExercise(activeExercise.id)}
                  className={`flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                    excludedExerciseIds.includes(activeExercise.id)
                      ? 'border-[var(--t-ok-border)] bg-[var(--t-ok-bg)] text-[var(--t-ok)]'
                      : 'border-[var(--t-danger)] bg-[var(--t-danger-bg)] text-[var(--t-danger)]'
                  }`}
                >
                  <Ban className="h-4 w-4" />
                  <span>
                    {excludedExerciseIds.includes(activeExercise.id)
                      ? 'إعادة إتاحة التمرين في برنامجي'
                      : 'استبعاد التمرين من برامجي المقترحة'}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

