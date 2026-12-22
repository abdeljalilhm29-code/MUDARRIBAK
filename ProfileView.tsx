import React, { useEffect, useState } from 'react';
import {
  Save,
  Download,
  Upload,
  RotateCcw,
  CloudOff,
  Check,
  ShieldAlert,
  Sparkles,
  Lock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ACTIVITY_LABELS_AR,
  AppDataState,
  EQUIPMENT_LABELS_AR,
  EquipmentType,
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
} from '../types/fitness';
import { exportStateAsJson } from '../utils/storage';
import { AppThemeId } from '../utils/themes';
import { ThemePicker } from './ThemePicker';

interface ProfileViewProps {
  state: AppDataState;
  themeId: AppThemeId;
  onSelectTheme: (id: AppThemeId) => void;
  onUpdateProfile: (next: UserProfile) => void;
  onImportState: (data: AppDataState) => void;
  onResetAll: () => void;
  onOpenWizard?: () => void;
  onNotify: (msg: string) => void;
}

const FOCUS_CHIPS: MuscleGroup[] = [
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

const RESTRICTION_LIST: RestrictionId[] = ['knee', 'lower_back', 'shoulder', 'wrist'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  themeId,
  onSelectTheme,
  onUpdateProfile,
  onImportState,
  onResetAll,
  onOpenWizard,
  onNotify,
}) => {
  const [form, setForm] = useState<UserProfile>(state.profile);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [healthOpen, setHealthOpen] = useState(false);

  useEffect(() => {
    setForm(state.profile);
  }, [state.profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      onNotify('يرجى إدخال الاسم.');
      return;
    }
    if (form.age < 12 || form.age > 95) {
      onNotify('يرجى إدخال عمر صحيح.');
      return;
    }
    if (form.heightCm < 100 || form.heightCm > 240 || form.weightKg < 25 || form.weightKg > 300) {
      onNotify('يرجى التأكد من صحة الطول والوزن.');
      return;
    }
    onUpdateProfile({ ...form, name: form.name.trim(), email: form.email.trim() });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppDataState;
        if (!parsed.profile || !Array.isArray(parsed.exercises) || !Array.isArray(parsed.foods)) {
          onNotify('ملف النسخة غير صالح.');
          return;
        }
        onImportState(parsed);
        setForm(parsed.profile);
        onNotify('تم استيراد بياناتك بنجاح.');
      } catch {
        onNotify('تعذرت قراءة الملف.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-[var(--t-text)]">حسابي والألوان</h1>
        <p className="text-xs text-[var(--t-text-muted)]">غيّر لون التطبيق أو حدّث معلوماتك بسهولة</p>
      </div>

      {onOpenWizard && (
        <section className="luxury-card border-[var(--t-line-accent)] p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--t-accent)]" />
            <h2 className="text-sm font-bold text-[var(--t-text)]">معالج البرنامج الذكي</h2>
          </div>
          <p className="text-xs leading-relaxed text-[var(--t-text-muted)]">
            أجب عن 3 خطوات قصيرة لإنشاء خطة تناسب هدفك ومكان تمرينك ومعداتك وقيودك البدنية.
          </p>
          <button
            type="button"
            onClick={onOpenWizard}
            className="gold-btn inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl text-xs cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>اصنع أو حدّث برنامجي</span>
          </button>
        </section>
      )}

      <section className="luxury-card p-4">
        <ThemePicker
          themeId={themeId}
          onSelect={onSelectTheme}
          title="اختر لون التطبيق"
        />
      </section>

      <form onSubmit={handleSubmit} className="luxury-card space-y-3 p-4">
        <h2 className="text-sm font-bold text-[var(--t-text)]">معلوماتك</h2>
        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">اسمك</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="obsidian-input mt-1 h-10 w-full px-3 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">بريدك الإلكتروني (اختياري)</label>
            <input type="email" dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="obsidian-input mt-1 h-10 w-full px-3 text-left text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">ذكر / أنثى</label>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as 'male' | 'female' })} className="obsidian-input mt-1 h-10 w-full px-2 text-xs">
              <option value="male">ذكر</option>
              <option value="female">أنثى</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">كم عمرك؟</label>
            <input type="number" min={12} max={95} value={form.age} onChange={(e) => setForm({ ...form, age: Number(e.target.value) || 0 })} className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">طولك (سم)</label>
            <input type="number" min={100} max={240} value={form.heightCm} onChange={(e) => setForm({ ...form, heightCm: Number(e.target.value) || 0 })} className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">وزنك الآن (كغ)</label>
            <input type="number" step="0.1" min={25} max={300} value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) || 0 })} className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">الوزن الذي تريده</label>
            <input type="number" step="0.1" min={25} max={300} value={form.targetWeightKg} onChange={(e) => setForm({ ...form, targetWeightKg: Number(e.target.value) || 0 })} className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">أكواب الماء يومياً</label>
            <input
              type="number"
              min={4}
              max={24}
              value={Math.round(form.dailyWaterLitersGoal * 4)}
              onChange={(e) =>
                setForm({
                  ...form,
                  dailyWaterLitersGoal: Math.max(1, (Number(e.target.value) || 8) / 4),
                })
              }
              className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">أيام التمرين بالأسبوع</label>
            <input type="number" min={1} max={7} value={form.trainingDaysPerWeek} onChange={(e) => setForm({ ...form, trainingDaysPerWeek: Math.min(7, Math.max(1, Number(e.target.value) || 1)) })} className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-xs" />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">مدة التمرين (دقيقة)</label>
            <input type="number" min={20} max={180} step={5} value={form.sessionDurationMin} onChange={(e) => setForm({ ...form, sessionDurationMin: Number(e.target.value) || 45 })} className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-xs" />
          </div>
        </div>

        <div className="space-y-2.5">
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">مستواك</label>
            <select value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value as TrainingLevel })} className="obsidian-input mt-1 h-10 w-full px-2.5 text-xs">
              {(Object.keys(LEVEL_LABELS_AR) as TrainingLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>{LEVEL_LABELS_AR[lvl]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">ما هدفك؟</label>
            <select value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value as FitnessGoal })} className="obsidian-input mt-1 h-10 w-full px-2.5 text-xs">
              {(Object.keys(GOAL_LABELS_AR) as FitnessGoal[]).map((g) => (
                <option key={g} value={g}>{GOAL_LABELS_AR[g]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">أين تفضّل التمرين؟</label>
            <select
              value={form.trainingLocation ?? 'both'}
              onChange={(e) => setForm({ ...form, trainingLocation: e.target.value as TrainingLocation })}
              className="obsidian-input mt-1 h-10 w-full px-2.5 text-xs"
            >
              {(Object.keys(LOCATION_LABELS_AR) as TrainingLocation[]).map((loc) => (
                <option key={loc} value={loc}>{LOCATION_LABELS_AR[loc]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">المعدات المتوفرة</label>
            <select value={form.equipment} onChange={(e) => setForm({ ...form, equipment: e.target.value as EquipmentType })} className="obsidian-input mt-1 h-10 w-full px-2.5 text-xs">
              {(Object.keys(EQUIPMENT_LABELS_AR) as EquipmentType[]).map((eq) => (
                <option key={eq} value={eq}>{EQUIPMENT_LABELS_AR[eq]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">نشاطك في اليوم</label>
            <select value={form.activityLevel} onChange={(e) => setForm({ ...form, activityLevel: e.target.value as UserProfile['activityLevel'] })} className="obsidian-input mt-1 h-10 w-full px-2.5 text-xs">
              {(Object.keys(ACTIVITY_LABELS_AR) as UserProfile['activityLevel'][]).map((act) => (
                <option key={act} value={act}>{ACTIVITY_LABELS_AR[act]}</option>
              ))}
            </select>
          </div>

          <div className="pt-1">
            <p className="text-[11px] text-[var(--t-text-muted)]">العضلات التي تريد التركيز عليها (اختياري)</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {FOCUS_CHIPS.map((m) => {
                const cur = form.focusMuscles ?? [];
                const active = cur.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        focusMuscles: active ? cur.filter((x) => x !== m) : [...cur, m],
                      })
                    }
                    className={`rounded-lg border px-2 py-1 text-[10px] cursor-pointer ${
                      active
                        ? 'border-[var(--t-accent)] bg-[var(--t-accent)] font-bold text-[var(--t-accent-ink)]'
                        : 'border-[var(--t-line)] bg-[var(--t-surface-deep)] text-[var(--t-text-muted)]'
                    }`}
                  >
                    {MUSCLE_LABELS_AR[m]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1">
            <p className="text-[11px] text-[var(--t-text-muted)]">قيود أو مناطق حساسة (اختياري)</p>
            <div className="mt-1.5 grid grid-cols-2 gap-1.5">
              {RESTRICTION_LIST.map((r) => {
                const cur = form.restrictions ?? [];
                const active = cur.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        restrictions: active ? cur.filter((x) => x !== r) : [...cur, r],
                      })
                    }
                    className={`min-h-[34px] rounded-lg border px-2 text-[10px] cursor-pointer ${
                      active
                        ? 'border-[var(--t-warn)] bg-[var(--t-warn-bg)] font-bold text-[var(--t-warn)]'
                        : 'border-[var(--t-line)] bg-[var(--t-surface-deep)] text-[var(--t-text-muted)]'
                    }`}
                  >
                    {RESTRICTION_LABELS_AR[r]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* قسم متابعة صحية خاصة واختياري ومغلق افتراضياً */}
        <div className="rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)]">
          <button
            type="button"
            onClick={() => setHealthOpen((v) => !v)}
            className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-right text-[11px] cursor-pointer"
          >
            <span className="flex items-center gap-1.5 font-semibold text-[var(--t-text-muted)]">
              <Lock className="h-3.5 w-3.5 text-[var(--t-accent)]" />
              <span>ملاحظة صحية خاصة (اختياري تماماً)</span>
            </span>
            {healthOpen ? (
              <ChevronUp className="h-4 w-4 text-[var(--t-text-subtle)]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--t-text-subtle)]" />
            )}
          </button>
          {healthOpen && (
            <div className="space-y-2.5 border-t border-[var(--t-line)] p-3 text-[11px]">
              <p className="leading-relaxed text-[var(--t-text-subtle)]">
                هذا القسم خاص ومحلي على جهازك فقط، ولا يُطلب افتراضياً، وليس تشخيصاً أو نصيحة طبية.
              </p>
              <label className="flex items-center gap-2 text-[var(--t-text)]">
                <input
                  type="checkbox"
                  checked={form.optionalHealthNote?.enabled ?? false}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      optionalHealthNote: {
                        enabled: e.target.checked,
                        trackingMode: e.target.checked
                          ? form.optionalHealthNote?.trackingMode ?? 'none'
                          : 'none',
                        cycleStartDate: form.optionalHealthNote?.cycleStartDate,
                        cycleLengthDays: form.optionalHealthNote?.cycleLengthDays,
                        privateNote: form.optionalHealthNote?.privateNote,
                      },
                    })
                  }
                />
                <span>تفعيل التدوين الخاص على هذا الجهاز</span>
              </label>

              {form.optionalHealthNote?.enabled && (
                <div className="space-y-2 pt-1">
                  <select
                    value={form.optionalHealthNote.trackingMode}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        optionalHealthNote: {
                          ...form.optionalHealthNote!,
                          trackingMode: e.target.value as 'none' | 'cycle' | 'pregnancy' | 'postpartum',
                        },
                      })
                    }
                    className="obsidian-input h-9 w-full px-2 text-xs"
                  >
                    <option value="none">بدون تحديد</option>
                    <option value="cycle">متابعة شخصية للدورة الشهرية</option>
                    <option value="pregnancy">ملاحظات فترة الحمل (للتنظيم الشخصي)</option>
                    <option value="postpartum">ملاحظات ما بعد الولادة</option>
                  </select>
                  {form.optionalHealthNote.trackingMode === 'cycle' && (
                    <div className="grid grid-cols-2 gap-2">
                      <label className="text-[10px] text-[var(--t-text-muted)]">
                        تاريخ آخر بداية (اختياري)
                        <input
                          type="date"
                          value={form.optionalHealthNote.cycleStartDate ?? ''}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              optionalHealthNote: {
                                ...form.optionalHealthNote!,
                                cycleStartDate: e.target.value || undefined,
                              },
                            })
                          }
                          className="obsidian-input mt-1 h-8 w-full px-2 text-[11px]"
                        />
                      </label>
                      <label className="text-[10px] text-[var(--t-text-muted)]">
                        متوسط الأيام
                        <input
                          type="number"
                          min={20}
                          max={45}
                          value={form.optionalHealthNote.cycleLengthDays ?? 28}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              optionalHealthNote: {
                                ...form.optionalHealthNote!,
                                cycleLengthDays: Number(e.target.value) || 28,
                              },
                            })
                          }
                          className="obsidian-input tabular-nums mt-1 h-8 w-full px-2 text-[11px]"
                        />
                      </label>
                    </div>
                  )}
                  <textarea
                    rows={2}
                    placeholder="ملاحظة خاصة بك (تبقى على هذا الجهاز فقط)..."
                    value={form.optionalHealthNote.privateNote ?? ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        optionalHealthNote: {
                          ...form.optionalHealthNote!,
                          privateNote: e.target.value,
                        },
                      })
                    }
                    className="obsidian-input w-full p-2 text-[11px]"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <button type="submit" className="gold-btn inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl text-xs cursor-pointer">
          {savedNotice ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          <span>{savedNotice ? 'تم الحفظ!' : 'احفظ معلوماتي'}</span>
        </button>
      </form>

      <section className="luxury-card border-[var(--t-line-accent)] p-4 space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold text-[var(--t-text)]">
          <CloudOff className="h-4 w-4 text-[var(--t-warn)]" />
          <span>أين تُحفظ بياناتك؟</span>
        </div>
        <p className="text-xs leading-relaxed text-[var(--t-text-muted)]">
          كل تمارينك وأكلاتك محفوظة بأمان على هذا الهاتف فقط. لا نستخدم حسابات سحابية أو اشتراكات مدفوعة.
        </p>
        <p className="flex items-center gap-1.5 text-[11px] text-[var(--t-text-subtle)]">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[var(--t-accent)]" />
          <span>عند أول تشغيل تظهر بيانات توضيحية مبدئية لتجربة الرسوم، ويمكنك تعديلها أو تصفيرها في أي وقت.</span>
        </p>
      </section>

      <section className="luxury-card space-y-2.5 p-4">
        <h2 className="text-sm font-bold text-[var(--t-text)]">نسخة احتياطية</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              exportStateAsJson(state);
              onNotify('تم حفظ نسخة من بياناتك على جهازك.');
            }}
            className="ghost-btn inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-[var(--t-accent)]" />
            <span>احفظ نسخة</span>
          </button>
          <label className="ghost-btn inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl text-xs cursor-pointer">
            <Upload className="h-3.5 w-3.5 text-[var(--t-accent)]" />
            <span>استرجع نسخة</span>
            <input type="file" accept="application/json" onChange={handleImport} className="sr-only" />
          </label>
        </div>

        {confirmReset ? (
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-xs text-[var(--t-danger)]">هل تريد مسح كل شيء والبدء من جديد؟</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetAll();
                }}
                className="min-h-[34px] rounded-lg border border-[var(--t-danger)] bg-[var(--t-danger-bg)] px-3 text-xs text-[var(--t-danger)] cursor-pointer"
              >
                نعم
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="ghost-btn min-h-[34px] rounded-lg px-3 text-xs cursor-pointer"
              >
                لا
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="ghost-btn inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-xl text-xs text-[var(--t-text-muted)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>البدء من جديد</span>
          </button>
        )}
      </section>
    </div>
  );
};
