import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ShieldCheck,
  BookOpen,
  X,
} from 'lucide-react';
import {
  AdminUserRecord,
  FoodItem,
  AppDataState,
  Article,
  Exercise,
  FOOD_CATEGORY_LABELS_AR,
  FoodCategory,
  GOAL_LABELS_AR,
  LEVEL_LABELS_AR,
  MUSCLE_LABELS_AR,
  MuscleGroup,
  TrainingLevel,
} from '../types/fitness';
import { getTodayISO } from '../utils/calculations';

interface AdminViewProps {
  state: AppDataState;
  onAddExercise: (ex: Exercise) => void;
  onDeleteExercise: (id: string) => void;
  onAddFood: (food: FoodItem) => void;
  onDeleteFood: (id: string) => void;
  onAddArticle: (art: Article) => void;
  onDeleteArticle: (id: string) => void;
  onAddUser: (u: AdminUserRecord) => void;
  onToggleUserStatus: (id: string) => void;
  onDeleteUser: (id: string) => void;
  onNotify: (msg: string) => void;
}

type AdminTab = 'users' | 'exercises' | 'foods' | 'programs' | 'articles';

export const AdminView: React.FC<AdminViewProps> = ({
  state,
  onAddExercise,
  onDeleteExercise,
  onAddFood,
  onDeleteFood,
  onAddArticle,
  onDeleteArticle,
  onAddUser,
  onToggleUserStatus,
  onDeleteUser,
  onNotify,
}) => {
  const [tab, setTab] = useState<AdminTab>('exercises');
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);

  const [exNameAr, setExNameAr] = useState('');
  const [exNameEn, setExNameEn] = useState('');
  const [exMuscle, setExMuscle] = useState<MuscleGroup>('chest');
  const [exLevel, setExLevel] = useState<TrainingLevel>('beginner');
  const [exImg, setExImg] = useState('');

  const [foodName, setFoodName] = useState('');
  const [foodCat, setFoodCat] = useState<FoodCategory>('protein');
  const [foodCal, setFoodCal] = useState('150');
  const [foodP, setFoodP] = useState('20');
  const [foodC, setFoodC] = useState('5');
  const [foodF, setFoodF] = useState('5');

  const [artTitle, setArtTitle] = useState('');
  const [artCat, setArtCat] = useState('أسس التدريب');
  const [artSummary, setArtSummary] = useState('');
  const [artBody, setArtBody] = useState('');

  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userRole, setUserRole] = useState<'user' | 'admin'>('user');

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exNameAr.trim() || !exNameEn.trim()) {
      onNotify('يرجى إدخال اسم التمرين بالعربية والإنجليزية.');
      return;
    }
    onAddExercise({
      id: `ex-custom-${Date.now()}`,
      nameAr: exNameAr.trim(),
      nameEn: exNameEn.trim(),
      muscleGroup: exMuscle,
      primaryMuscles: [MUSCLE_LABELS_AR[exMuscle]],
      secondaryMuscles: [],
      equipment: 'دمبل',
      difficulty: exLevel,
      imageUrl: exImg.trim() || undefined,
      anatomyView:
        exMuscle === 'back' ||
        exMuscle === 'triceps' ||
        exMuscle === 'calves' ||
        exMuscle === 'glutes'
          ? 'back'
          : 'front',
      anatomyHighlightIds:
        exMuscle === 'chest' ? ['chest'] :
        exMuscle === 'back' ? ['lats', 'upper-back'] :
        exMuscle === 'shoulders' ? ['front-delts', 'side-delts'] :
        exMuscle === 'biceps' ? ['biceps'] :
        exMuscle === 'triceps' ? ['triceps-back'] :
        exMuscle === 'forearms' ? ['forearms-front'] :
        exMuscle === 'legs' ? ['quads'] :
        exMuscle === 'glutes' ? ['glutes'] :
        exMuscle === 'full_body' ? ['quads', 'chest', 'abs'] :
        exMuscle === 'cardio' ? ['quads', 'calves-front'] :
        exMuscle === 'mobility' ? ['abs', 'front-delts'] :
        exMuscle === 'abs' ? ['abs'] : ['calves-back'],
      anatomySecondaryIds: [],
      instructions: ['أدِّ التمرين بتحكم كامل ومدى حركي سليم.'],
      commonMistakes: ['الاستعجال أو رفع وزن يفوق القدرة.'],
      safetyTips: ['أدِّ إحماءً مناسباً قبل البدء.'],
      defaultSets: 3,
      defaultRepsMin: 8,
      defaultRepsMax: 12,
      defaultRestSec: 75,
      incrementKg: 2,
      isCompound: false,
    });
    setExNameAr('');
    setExNameEn('');
    setExImg('');
  };

  const handleCreateFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) {
      onNotify('يرجى إدخال اسم الطعام.');
      return;
    }
    onAddFood({
      id: `food-custom-${Date.now()}`,
      nameAr: foodName.trim(),
      category: foodCat,
      caloriesPer100g: Math.max(0, Number(foodCal) || 0),
      proteinPer100g: Math.max(0, Number(foodP) || 0),
      carbsPer100g: Math.max(0, Number(foodC) || 0),
      fatPer100g: Math.max(0, Number(foodF) || 0),
      fiberPer100g: 0,
      servingExampleAr: 'حصة 100غ',
      defaultGrams: 100,
    });
    setFoodName('');
  };

  const handleCreateArticle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!artTitle.trim() || !artBody.trim()) {
      onNotify('يرجى إدخال العنوان والمحتوى.');
      return;
    }
    onAddArticle({
      id: `art-${Date.now()}`,
      titleAr: artTitle.trim(),
      categoryAr: artCat.trim() || 'عام',
      summaryAr: artSummary.trim() || artBody.trim().slice(0, 80),
      contentAr: artBody.trim(),
      readMin: Math.max(1, Math.round(artBody.trim().split(/\s+/).length / 150)),
      publishedAt: getTodayISO(),
    });
    setArtTitle('');
    setArtSummary('');
    setArtBody('');
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userEmail.trim()) {
      onNotify('يرجى إدخال الاسم والبريد.');
      return;
    }
    onAddUser({
      id: `u-${Date.now()}`,
      name: userName.trim(),
      email: userEmail.trim(),
      role: userRole,
      goal: 'muscle_gain',
      level: 'beginner',
      status: 'active',
      lastActiveDate: getTodayISO(),
    });
    setUserName('');
    setUserEmail('');
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-[var(--t-text)]">الإدارة والمقالات</h1>
        <p className="text-xs text-[var(--t-text-muted)]">أضف أو احذف التمارين والأكلات والمقالات</p>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-[var(--t-line-accent)] bg-[var(--t-surface-elevated)] p-3 text-xs leading-relaxed text-[var(--t-text-muted)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--t-accent)]" />
        <p>كل التعديلات هنا تُحفظ على هذا الهاتف فقط.</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {([
          ['exercises', `التمارين (${state.exercises.length})`],
          ['foods', `الأطعمة (${state.foods.length})`],
          ['programs', `البرامج (${state.programs.length})`],
          ['articles', `المقالات (${state.articles.length})`],
          ['users', `المستخدمون (${state.adminUsers.length})`],
        ] as [AdminTab, string][]).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`min-h-[34px] rounded-lg px-3 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              tab === key ? 'bg-[var(--t-accent)] text-[var(--t-accent-ink)] font-bold' : 'border border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'exercises' && (
        <div className="space-y-3">
          <form onSubmit={handleCreateExercise} className="luxury-card space-y-2.5 p-3.5">
            <input type="text" placeholder="الاسم بالعربية *" value={exNameAr} onChange={(e) => setExNameAr(e.target.value)} className="obsidian-input h-9 w-full px-3 text-xs" />
            <input type="text" dir="ltr" placeholder="English Name *" value={exNameEn} onChange={(e) => setExNameEn(e.target.value)} className="obsidian-input h-9 w-full px-3 text-left text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <select value={exMuscle} onChange={(e) => setExMuscle(e.target.value as MuscleGroup)} className="obsidian-input h-9 px-2 text-xs">
                {(Object.keys(MUSCLE_LABELS_AR) as MuscleGroup[]).map((m) => (
                  <option key={m} value={m}>{MUSCLE_LABELS_AR[m]}</option>
                ))}
              </select>
              <select value={exLevel} onChange={(e) => setExLevel(e.target.value as TrainingLevel)} className="obsidian-input h-9 px-2 text-xs">
                {(Object.keys(LEVEL_LABELS_AR) as TrainingLevel[]).map((l) => (
                  <option key={l} value={l}>{LEVEL_LABELS_AR[l]}</option>
                ))}
              </select>
            </div>
            <input type="url" dir="ltr" placeholder="رابط صورة اختياري (https://...)" value={exImg} onChange={(e) => setExImg(e.target.value)} className="obsidian-input h-9 w-full px-3 text-left text-xs" />
            <button type="submit" className="gold-btn inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded-xl text-xs cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>إضافة تمرين</span>
            </button>
          </form>

          <div className="luxury-card divide-y divide-[var(--t-line-subtle)] px-3.5">
            {state.exercises.map((ex) => (
              <div key={ex.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--t-text)]">{ex.nameAr}</p>
                  <p className="text-[10px] text-[var(--t-text-subtle)]">
                    {MUSCLE_LABELS_AR[ex.muscleGroup]} · {LEVEL_LABELS_AR[ex.difficulty]} · {ex.imageUrl ? 'صورة' : 'تشريح'}
                  </p>
                </div>
                <button type="button" onClick={() => onDeleteExercise(ex.id)} aria-label="حذف" className="text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] cursor-pointer">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'foods' && (
        <div className="space-y-3">
          <form onSubmit={handleCreateFood} className="luxury-card space-y-2.5 p-3.5">
            <input type="text" placeholder="اسم الطعام *" value={foodName} onChange={(e) => setFoodName(e.target.value)} className="obsidian-input h-9 w-full px-3 text-xs" />
            <select value={foodCat} onChange={(e) => setFoodCat(e.target.value as FoodCategory)} className="obsidian-input h-9 w-full px-2 text-xs">
              {(Object.keys(FOOD_CATEGORY_LABELS_AR) as FoodCategory[]).map((c) => (
                <option key={c} value={c}>{FOOD_CATEGORY_LABELS_AR[c]}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min={0} placeholder="سعرات/100غ" value={foodCal} onChange={(e) => setFoodCal(e.target.value)} className="obsidian-input tabular-nums h-9 px-2.5 text-xs" />
              <input type="number" min={0} step="0.1" placeholder="بروتين غ" value={foodP} onChange={(e) => setFoodP(e.target.value)} className="obsidian-input tabular-nums h-9 px-2.5 text-xs" />
              <input type="number" min={0} step="0.1" placeholder="كربوهيدرات غ" value={foodC} onChange={(e) => setFoodC(e.target.value)} className="obsidian-input tabular-nums h-9 px-2.5 text-xs" />
              <input type="number" min={0} step="0.1" placeholder="دهون غ" value={foodF} onChange={(e) => setFoodF(e.target.value)} className="obsidian-input tabular-nums h-9 px-2.5 text-xs" />
            </div>
            <button type="submit" className="gold-btn inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded-xl text-xs cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>إضافة طعام</span>
            </button>
          </form>

          <div className="luxury-card divide-y divide-[var(--t-line-subtle)] px-3.5">
            {state.foods.map((f) => (
              <div key={f.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--t-text)]">{f.nameAr}</p>
                  <p className="tabular-nums text-[10px] text-[var(--t-text-subtle)]">
                    {f.caloriesPer100g} سعرة · بروتين {f.proteinPer100g} · نشويات {f.carbsPer100g} · دهون {f.fatPer100g}
                  </p>
                </div>
                <button type="button" onClick={() => onDeleteFood(f.id)} aria-label="حذف" className="text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] cursor-pointer">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'programs' && (
        <div className="space-y-2.5">
          {state.programs.map((prog) => (
            <div key={prog.id} className="luxury-card p-3.5">
              <p className="text-[10px] text-[var(--t-accent-light)]">
                {GOAL_LABELS_AR[prog.goal]} · {LEVEL_LABELS_AR[prog.level]}
              </p>
              <h3 className="mt-0.5 text-sm font-bold text-[var(--t-text)]">{prog.nameAr}</h3>
              <p className="mt-1 text-xs text-[var(--t-text-muted)]">{prog.descriptionAr}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'articles' && (
        <div className="space-y-3">
          <form onSubmit={handleCreateArticle} className="luxury-card space-y-2.5 p-3.5">
            <input type="text" placeholder="عنوان المقال *" value={artTitle} onChange={(e) => setArtTitle(e.target.value)} className="obsidian-input h-9 w-full px-3 text-xs" />
            <input type="text" placeholder="التصنيف" value={artCat} onChange={(e) => setArtCat(e.target.value)} className="obsidian-input h-9 w-full px-3 text-xs" />
            <input type="text" placeholder="ملخص قصير" value={artSummary} onChange={(e) => setArtSummary(e.target.value)} className="obsidian-input h-9 w-full px-3 text-xs" />
            <textarea rows={3} placeholder="محتوى المقال *" value={artBody} onChange={(e) => setArtBody(e.target.value)} className="obsidian-input w-full p-2.5 text-xs" />
            <button type="submit" className="gold-btn inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded-xl text-xs cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>نشر المقال</span>
            </button>
          </form>

          <div className="space-y-2.5">
            {state.articles.map((art) => (
              <div key={art.id} className="luxury-card p-3.5">
                <p className="text-[10px] text-[var(--t-accent-light)]">{art.categoryAr} · {art.readMin} د</p>
                <h3 className="mt-0.5 text-sm font-bold text-[var(--t-text)]">{art.titleAr}</h3>
                <p className="mt-1 text-xs text-[var(--t-text-muted)]">{art.summaryAr}</p>
                <div className="mt-2.5 flex items-center justify-between border-t border-[var(--t-line-subtle)] pt-2">
                  <button type="button" onClick={() => setReadingArticle(art)} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--t-accent-light)] cursor-pointer">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>قراءة</span>
                  </button>
                  <button type="button" onClick={() => onDeleteArticle(art.id)} aria-label="حذف" className="text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] cursor-pointer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="space-y-3">
          <form onSubmit={handleCreateUser} className="luxury-card space-y-2.5 p-3.5">
            <input type="text" placeholder="اسم المتدرب *" value={userName} onChange={(e) => setUserName(e.target.value)} className="obsidian-input h-9 w-full px-3 text-xs" />
            <input type="email" dir="ltr" placeholder="email@example.com *" value={userEmail} onChange={(e) => setUserEmail(e.target.value)} className="obsidian-input h-9 w-full px-3 text-left text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <select value={userRole} onChange={(e) => setUserRole(e.target.value as 'user' | 'admin')} className="obsidian-input h-9 px-2 text-xs">
                <option value="user">متدرب</option>
                <option value="admin">مشرف</option>
              </select>
              <button type="submit" className="gold-btn inline-flex min-h-[36px] items-center justify-center gap-1 rounded-xl text-xs cursor-pointer">
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة</span>
              </button>
            </div>
          </form>

          <p className="rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-2.5 text-[11px] text-[var(--t-text-muted)]">
            هذه السجلات الأولية أمثلة محلية توضيحية لتجربة الواجهة فقط، وليست حسابات مستخدمين حقيقية.
          </p>

          <div className="luxury-card divide-y divide-[var(--t-line-subtle)] px-3.5">
            {state.adminUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--t-text)]">{u.name}</p>
                  <p className="truncate text-[10px] text-[var(--t-text-subtle)]" dir="ltr">{u.email}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleUserStatus(u.id)}
                    className={`text-[11px] font-semibold cursor-pointer ${u.status === 'active' ? 'text-[var(--t-ok)]' : 'text-[var(--t-warn)]'}`}
                  >
                    {u.status === 'active' ? 'نشط' : 'موقوف'}
                  </button>
                  <button type="button" onClick={() => onDeleteUser(u.id)} aria-label="حذف" className="text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] cursor-pointer">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {readingArticle && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => setReadingArticle(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[85vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl border-t border-x border-[var(--t-line)] bg-[var(--t-surface-modal)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2 border-b border-[var(--t-line)] pb-3">
              <div>
                <p className="text-[10px] text-[var(--t-accent-light)]">{readingArticle.categoryAr}</p>
                <h2 className="text-base font-bold text-[var(--t-text)]">{readingArticle.titleAr}</h2>
              </div>
              <button type="button" onClick={() => setReadingArticle(null)} aria-label="إغلاق" className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--t-line)] text-[var(--t-text-muted)] cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 whitespace-pre-line text-xs leading-loose text-[var(--t-text-body)]">
              {readingArticle.contentAr}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
