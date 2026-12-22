import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Timer,
  Check,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Clock,
  Save,
  X,
  Sparkles,
  Pencil,
  CheckCircle2,
} from 'lucide-react';
import {
  AUDIENCE_TRACK_LABELS_AR,
  AppDataState,
  GOAL_LABELS_AR,
  LEVEL_LABELS_AR,
  LOCATION_LABELS_AR,
  LoggedExerciseEntry,
  ProgressiveSuggestion,
  WorkoutProgram,
  WorkoutSession,
} from '../types/fitness';
import { formatArabicDate, formatDuration, getTodayISO } from '../utils/calculations';

interface WorkoutViewProps {
  state: AppDataState;
  suggestions: ProgressiveSuggestion[];
  onSelectProgram: (programId: string) => void;
  onStartDay: (program: WorkoutProgram, dayId: string) => void;
  onUpdateDraft: (draft: AppDataState['activeSessionDraft']) => void;
  onFinishSession: (session: WorkoutSession) => void;
  onCancelDraft: () => void;
  onAcceptSuggestion: (suggestion: ProgressiveSuggestion) => void;
  onDismissSuggestion: (exerciseId: string) => void;
  onOpenWizard?: () => void;
  onUpdateProgram?: (program: WorkoutProgram) => void;
  onDeleteCustomProgram?: (programId: string) => void;
  onNotify: (msg: string) => void;
}

function playRestBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      osc.stop();
      ctx.close().catch(() => undefined);
    }, 280);
  } catch {
    // تجاهل أي منع للصوت من المتصفح
  }
}

export const WorkoutView: React.FC<WorkoutViewProps> = ({
  state,
  suggestions,
  onSelectProgram,
  onStartDay,
  onUpdateDraft,
  onFinishSession,
  onCancelDraft,
  onAcceptSuggestion,
  onDismissSuggestion,
  onOpenWizard,
  onUpdateProgram,
  onDeleteCustomProgram,
  onNotify,
}) => {
  const { programs, selectedProgramId, activeSessionDraft, sessions, exercises } = state;
  const activeProgram = programs.find((p) => p.id === selectedProgramId) ?? programs[0];

  const [goalFilter, setGoalFilter] = useState<string>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | 'general' | 'women_optional' | 'custom'>('all');
  const [locationFilter, setLocationFilter] = useState<'all' | 'home' | 'gym'>('all');
  const [editingProgram, setEditingProgram] = useState(false);
  const [addExerciseTargetDay, setAddExerciseTargetDay] = useState<Record<string, string>>({});
  const [confirmDeleteProg, setConfirmDeleteProg] = useState(false);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const [elapsedSec, setElapsedSec] = useState(0);
  useEffect(() => {
    if (!activeSessionDraft) {
      setElapsedSec(0);
      return;
    }
    const tick = () => setElapsedSec(Math.max(0, Math.floor((Date.now() - activeSessionDraft.startedAt) / 1000)));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [activeSessionDraft]);

  const [restSeconds, setRestSeconds] = useState(90);
  const [restRunning, setRestRunning] = useState(false);

  useEffect(() => {
    if (!restRunning) return;
    if (restSeconds <= 0) {
      setRestRunning(false);
      playRestBeep();
      onNotify('انتهت الراحة — ابدأ المرة التالية.');
      return;
    }
    const id = window.setTimeout(() => {
      setRestSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [restRunning, restSeconds, onNotify]);

  useEffect(() => {
    if (!activeSessionDraft) {
      setRestRunning(false);
    }
  }, [activeSessionDraft]);

  const startPresetRest = (sec: number) => {
    setRestSeconds(sec);
    setRestRunning(true);
  };

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      if (goalFilter !== 'all' && p.goal !== goalFilter) return false;
      if (trackFilter === 'custom' && !p.isCustom) return false;
      if (trackFilter === 'women_optional' && p.audienceTrack !== 'women_optional') return false;
      if (trackFilter === 'general' && p.audienceTrack === 'women_optional') return false;
      if (locationFilter !== 'all') {
        const loc = p.location ?? 'both';
        if (locationFilter === 'home' && loc === 'gym') return false;
        if (locationFilter === 'gym' && loc === 'home') return false;
      }
      return true;
    });
  }, [programs, goalFilter, trackFilter, locationFilter]);

  const sortedHistory = useMemo(
    () => [...sessions].sort((a, b) => b.date.localeCompare(a.date)),
    [sessions]
  );

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const updateSetField = (
    entryIdx: number,
    setIdx: number,
    patch: Partial<LoggedExerciseEntry['sets'][number]>
  ) => {
    if (!activeSessionDraft) return;
    const nextEntries = activeSessionDraft.entries.map((entry, ei) => {
      if (ei !== entryIdx) return entry;
      return {
        ...entry,
        sets: entry.sets.map((s, si) => (si === setIdx ? { ...s, ...patch } : s)),
      };
    });
    onUpdateDraft({ ...activeSessionDraft, entries: nextEntries });

    if (patch.completed === true) {
      const exMeta = exerciseMap.get(activeSessionDraft.entries[entryIdx].exerciseId);
      startPresetRest(exMeta?.defaultRestSec ?? 90);
    }
  };

  const addSet = (entryIdx: number) => {
    if (!activeSessionDraft) return;
    const nextEntries = activeSessionDraft.entries.map((entry, ei) => {
      if (ei !== entryIdx) return entry;
      const last = entry.sets[entry.sets.length - 1];
      return {
        ...entry,
        sets: [
          ...entry.sets,
          {
            setNumber: entry.sets.length + 1,
            weightKg: last ? last.weightKg : 0,
            reps: last ? last.reps : entry.targetRepsMin,
            completed: false,
            goodForm: true,
          },
        ],
      };
    });
    onUpdateDraft({ ...activeSessionDraft, entries: nextEntries });
  };

  const removeSet = (entryIdx: number, setIdx: number) => {
    if (!activeSessionDraft) return;
    const nextEntries = activeSessionDraft.entries.map((entry, ei) => {
      if (ei !== entryIdx || entry.sets.length <= 1) return entry;
      const remaining = entry.sets
        .filter((_, si) => si !== setIdx)
        .map((s, idx) => ({ ...s, setNumber: idx + 1 }));
      return { ...entry, sets: remaining };
    });
    onUpdateDraft({ ...activeSessionDraft, entries: nextEntries });
  };

  const handleCompleteSession = () => {
    if (!activeSessionDraft) return;
    const totalVolume = activeSessionDraft.entries.reduce((sum, entry) => {
      return (
        sum +
        entry.sets
          .filter((s) => s.completed)
          .reduce((acc, s) => acc + s.weightKg * s.reps, 0)
      );
    }, 0);

    const anyCompleted = activeSessionDraft.entries.some((e) =>
      e.sets.some((s) => s.completed)
    );
    if (!anyCompleted) {
      onNotify('علّم صح على مرة واحدة على الأقل قبل الحفظ.');
      return;
    }

    const session: WorkoutSession = {
      id: `sess-${Date.now()}`,
      date: getTodayISO(),
      programId: activeSessionDraft.programId,
      programDayId: activeSessionDraft.programDayId,
      dayTitleAr: activeSessionDraft.dayTitleAr,
      durationSec: Math.max(60, elapsedSec),
      totalVolumeKg: Math.round(totalVolume),
      entries: activeSessionDraft.entries,
      notes: activeSessionDraft.notes.trim() || undefined,
      completed: true,
    };
    onFinishSession(session);
  };

  // ========== الجلسة التفاعلية النشطة بمقاس الهاتف ==========
  if (activeSessionDraft) {
    const completedSetsCount = activeSessionDraft.entries.reduce(
      (sum, e) => sum + e.sets.filter((s) => s.completed).length,
      0
    );
    const totalSetsCount = activeSessionDraft.entries.reduce((sum, e) => sum + e.sets.length, 0);

    return (
      <div className="space-y-3.5">
        <section className="luxury-card border-[var(--t-line-accent)] p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-semibold text-[var(--t-accent-light)]">تمرينك الآن</p>
              <h1 className="text-base font-bold text-[var(--t-text)]">{activeSessionDraft.dayTitleAr}</h1>
              <p className="text-[11px] text-[var(--t-text-muted)]">
                خلّصت <span className="tabular-nums font-bold text-[var(--t-text)]">{completedSetsCount}</span> من{' '}
                <span className="tabular-nums font-bold text-[var(--t-text)]">{totalSetsCount}</span>
              </p>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-[var(--t-line)] bg-[var(--t-surface-deep)] px-2.5 py-1.5">
              <Clock className="h-3.5 w-3.5 text-[var(--t-accent)]" />
              <span className="tabular-nums text-xs font-bold text-[var(--t-text)]">
                {formatDuration(elapsedSec)}
              </span>
            </div>
          </div>

          {/* مؤقت الراحة الواضح */}
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-[var(--t-line-accent)] bg-[var(--t-surface-elevated)] px-3 py-2.5">
            <div className="flex items-center gap-2">
              <Timer className="h-4 w-4 text-[var(--t-accent-light)]" />
              <div>
                <p className="text-[10px] text-[var(--t-text-muted)]">وقت الراحة</p>
                <p className="tabular-nums text-base font-bold leading-none text-[var(--t-accent-light)]">
                  {formatDuration(restSeconds)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (!restRunning && restSeconds === 0) {
                    setRestSeconds(90);
                    setRestRunning(true);
                  } else {
                    setRestRunning((v) => !v);
                  }
                }}
                aria-label={restRunning ? 'أوقف المؤقت' : 'ابدأ المؤقت'}
                className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--t-accent)] px-2.5 text-[11px] font-bold text-[var(--t-accent-ink)] cursor-pointer"
              >
                {restRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{restRunning ? 'أوقف' : 'ابدأ'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setRestRunning(false);
                  setRestSeconds(90);
                }}
                aria-label="أعد من البداية"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--t-line-strong)] text-[var(--t-text-muted)] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto">
            {[45, 60, 90, 120, 180].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => startPresetRest(sec)}
                className="tabular-nums min-h-[30px] flex-1 rounded-md border border-[var(--t-line)] bg-[var(--t-surface-deep)] px-2 py-0.5 text-[11px] text-[var(--t-text-muted)] cursor-pointer"
              >
                {sec} ثانية
              </button>
            ))}
          </div>
        </section>

        {/* التمارين وتسجيل المجموعات */}
        {activeSessionDraft.entries.map((entry, entryIdx) => {
          const suggestion = suggestions.find((s) => s.exerciseId === entry.exerciseId);
          return (
            <section key={entry.exerciseId} className="luxury-card p-3.5">
              <div className="flex items-start justify-between gap-2 border-b border-[var(--t-line)] pb-2">
                <div>
                  <h2 className="text-sm font-bold text-[var(--t-text)]">{entry.exerciseNameAr}</h2>
                  <p className="tabular-nums text-[10px] text-[var(--t-text-muted)]">
                    الهدف: {entry.targetSets} مرات · كل مرة {entry.targetRepsMin} إلى {entry.targetRepsMax}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addSet(entryIdx)}
                  className="ghost-btn inline-flex min-h-[30px] items-center gap-1 rounded-lg px-2.5 text-[11px] cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>أضف مرة</span>
                </button>
              </div>

              {suggestion && (
                <div className="mt-2.5 rounded-xl border border-[var(--t-line-accent)] bg-[var(--t-surface-elevated)] p-2.5">
                  <p className="flex items-start gap-1.5 text-[11px] text-[var(--t-accent-light)]">
                    <TrendingUp className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>
                      جرّب زيادة الوزن من <strong className="tabular-nums">{suggestion.currentWeightKg}</strong> إلى{' '}
                      <strong className="tabular-nums">{suggestion.suggestedWeightKg} كغ</strong>
                    </span>
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onAcceptSuggestion(suggestion);
                        const updatedEntries = activeSessionDraft.entries.map((en, idx) =>
                          idx === entryIdx
                            ? {
                                ...en,
                                sets: en.sets.map((s) =>
                                  s.completed ? s : { ...s, weightKg: suggestion.suggestedWeightKg }
                                ),
                              }
                            : en
                        );
                        onUpdateDraft({ ...activeSessionDraft, entries: updatedEntries });
                      }}
                      className="gold-btn min-h-[34px] flex-1 rounded-lg px-3 text-[11px] cursor-pointer"
                    >
                      نعم، طبّقه
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissSuggestion(suggestion.exerciseId)}
                      className="ghost-btn min-h-[34px] rounded-lg px-3 text-[11px] cursor-pointer"
                    >
                      ليس الآن
                    </button>
                  </div>
                </div>
              )}

              {/* صفوف بسيطة وواضحة */}
              <div className="mt-2.5 space-y-1.5">
                <div className="grid grid-cols-[24px_1fr_1fr_50px_36px_28px] items-center gap-1 px-1 text-center text-[10px] font-medium text-[var(--t-text-subtle)]">
                  <span>رقم</span>
                  <span>وزن كغ</span>
                  <span>كم مرة</span>
                  <span>الشكل</span>
                  <span>تم</span>
                  <span />
                </div>
                {entry.sets.map((setItem, setIdx) => (
                  <div
                    key={setItem.setNumber}
                    className={`grid grid-cols-[24px_1fr_1fr_50px_36px_28px] items-center gap-1 rounded-lg p-1 ${
                      setItem.completed ? 'bg-[var(--t-surface-elevated)]' : 'bg-[var(--t-surface-deep)]'
                    }`}
                  >
                    <span className="tabular-nums text-center text-xs font-semibold text-[var(--t-text-muted)]">
                      {setItem.setNumber}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={setItem.weightKg}
                      onChange={(e) =>
                        updateSetField(entryIdx, setIdx, {
                          weightKg: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="obsidian-input tabular-nums h-9 w-full px-1 text-center text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={setItem.reps}
                      onChange={(e) =>
                        updateSetField(entryIdx, setIdx, {
                          reps: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="obsidian-input tabular-nums h-9 w-full px-1 text-center text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => updateSetField(entryIdx, setIdx, { goodForm: !setItem.goodForm })}
                      className={`h-9 rounded-md text-[10px] font-medium cursor-pointer ${
                        setItem.goodForm
                          ? 'border border-[var(--t-line-accent)] bg-[var(--t-accent-soft)] text-[var(--t-accent-light)]'
                          : 'border border-[var(--t-line)] text-[var(--t-text-subtle)]'
                      }`}
                    >
                      {setItem.goodForm ? 'ممتاز' : 'عادي'}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSetField(entryIdx, setIdx, { completed: !setItem.completed })}
                      aria-label="تعليم المجموعة كمكتملة"
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer ${
                        setItem.completed
                          ? 'border-[var(--t-ok)] bg-[var(--t-ok-bg)] text-[var(--t-ok)]'
                          : 'border-[var(--t-line-strong)] bg-[var(--t-surface-deep)] text-[var(--t-text-subtle)]'
                      }`}
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={entry.sets.length <= 1}
                      onClick={() => removeSet(entryIdx, setIdx)}
                      aria-label="حذف المجموعة"
                      className="flex h-7 w-7 items-center justify-center text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        <section className="luxury-card space-y-3 p-3.5">
          <textarea
            rows={2}
            value={activeSessionDraft.notes}
            onChange={(e) => onUpdateDraft({ ...activeSessionDraft, notes: e.target.value })}
            placeholder="اكتب ملاحظة إن أحببت..."
            className="obsidian-input w-full p-2.5 text-xs"
          />

          <button
            type="button"
            onClick={handleCompleteSession}
            className="gold-btn inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-xl text-sm cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>خلّصت التمرين — احفظ</span>
          </button>

          {confirmCancel ? (
            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="text-xs text-[var(--t-danger)]">هل تريد الخروج بدون حفظ؟</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmCancel(false);
                    onCancelDraft();
                  }}
                  className="min-h-[34px] rounded-lg border border-[var(--t-danger)] bg-[var(--t-danger-bg)] px-3 text-xs text-[var(--t-danger)] cursor-pointer"
                >
                  نعم
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmCancel(false)}
                  className="ghost-btn min-h-[34px] rounded-lg px-3 text-xs cursor-pointer"
                >
                  لا
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="ghost-btn inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded-xl text-xs text-[var(--t-text-muted)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>إلغاء هذا التمرين</span>
            </button>
          )}
        </section>
      </div>
    );
  }

  // ========== تعديل البرنامج يدوياً ==========
  const handleUpdateSlot = (
    dayId: string,
    slotIdx: number,
    patch: Partial<WorkoutProgram['days'][number]['exercises'][number]>
  ) => {
    if (!activeProgram || !onUpdateProgram) return;
    const nextDays = activeProgram.days.map((day) => {
      if (day.id !== dayId) return day;
      return {
        ...day,
        exercises: day.exercises.map((s, i) => (i === slotIdx ? { ...s, ...patch } : s)),
      };
    });
    onUpdateProgram({ ...activeProgram, days: nextDays });
  };

  const handleRemoveSlot = (dayId: string, slotIdx: number) => {
    if (!activeProgram || !onUpdateProgram) return;
    const nextDays = activeProgram.days.map((day) => {
      if (day.id !== dayId) return day;
      return {
        ...day,
        exercises: day.exercises.filter((_, i) => i !== slotIdx),
      };
    });
    onUpdateProgram({ ...activeProgram, days: nextDays });
  };

  const handleAddSlotToDay = (dayId: string) => {
    if (!activeProgram || !onUpdateProgram) return;
    const exId = addExerciseTargetDay[dayId] || exercises[0]?.id;
    if (!exId) return;
    const ex = exerciseMap.get(exId);
    const nextDays = activeProgram.days.map((day) => {
      if (day.id !== dayId) return day;
      return {
        ...day,
        exercises: [
          ...day.exercises,
          {
            exerciseId: exId,
            sets: ex?.defaultSets ?? 3,
            repsMin: ex?.defaultRepsMin ?? 8,
            repsMax: ex?.defaultRepsMax ?? 12,
            restSec: ex?.defaultRestSec ?? 60,
          },
        ],
      };
    });
    onUpdateProgram({ ...activeProgram, days: nextDays });
    onNotify('تمت إضافة التمرين إلى اليوم.');
  };

  const handleAddDay = () => {
    if (!activeProgram || !onUpdateProgram) return;
    const nextNum = activeProgram.days.length + 1;
    const nextProgram: WorkoutProgram = {
      ...activeProgram,
      daysPerWeek: nextNum,
      days: [
        ...activeProgram.days,
        {
          id: `day-custom-${Date.now()}`,
          dayNumber: nextNum,
          titleAr: `يوم إضافي ${nextNum}`,
          focusAr: 'مخصص',
          estimatedMin: 40,
          exercises: [],
        },
      ],
    };
    onUpdateProgram(nextProgram);
    onNotify('تمت إضافة يوم جديد للبرنامج.');
  };

  const handleDeleteDay = (dayId: string) => {
    if (!activeProgram || !onUpdateProgram || activeProgram.days.length <= 1) return;
    const nextDays = activeProgram.days
      .filter((d) => d.id !== dayId)
      .map((d, i) => ({ ...d, dayNumber: i + 1 }));
    onUpdateProgram({ ...activeProgram, daysPerWeek: nextDays.length, days: nextDays });
    onNotify('تم حذف اليوم.');
  };

  // ========== عرض خطط الأسبوع وتمارينك السابقة ==========
  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="text-lg font-bold text-[var(--t-text)]">خطط التدريب</h1>
          <p className="text-xs text-[var(--t-text-muted)]">اختر خطة جاهزة أو اصنع خطتك المخصصة</p>
        </div>
        {onOpenWizard && (
          <button
            type="button"
            onClick={onOpenWizard}
            className="gold-btn inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl px-3 text-[11px] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>اصنع خطتك</span>
          </button>
        )}
      </div>

      {/* فلتر المسارات والمكان */}
      <div className="grid grid-cols-2 gap-2">
        <select
          value={trackFilter}
          onChange={(e) => setTrackFilter(e.target.value as typeof trackFilter)}
          aria-label="تصفية المسار"
          className="obsidian-input h-9 w-full px-2.5 text-[11px]"
        >
          <option value="all">كل البرامج والمسارات</option>
          <option value="general">برامج عامة للجميع</option>
          <option value="women_optional">مسارات نسائية اختيارية</option>
          <option value="custom">برامجي المخصصة</option>
        </select>

        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value as typeof locationFilter)}
          aria-label="تصفية المكان"
          className="obsidian-input h-9 w-full px-2.5 text-[11px]"
        >
          <option value="all">المنزل والنادي</option>
          <option value="home">في المنزل</option>
          <option value="gym">في النادي</option>
        </select>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {(
          [
            'all',
            'muscle_gain',
            'strength',
            'fat_loss',
            'maintain',
            'tone_fitness',
            'recomp',
            'lower_body_glutes',
            'mobility_flex',
            'general_health',
          ] as const
        ).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGoalFilter(g)}
            className={`min-h-[34px] rounded-lg px-3 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              goalFilter === g
                ? 'bg-[var(--t-accent)] text-[var(--t-accent-ink)] font-bold'
                : 'border border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
            }`}
          >
            {g === 'all' ? 'الكل' : GOAL_LABELS_AR[g]}
          </button>
        ))}
      </div>

      {filteredPrograms.length === 0 ? (
        <div className="luxury-card p-6 text-center text-xs text-[var(--t-text-muted)]">
          لا توجد خطط مطابقة لهذا الفلتر.
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredPrograms.map((prog) => {
            const isSelected = prog.id === activeProgram?.id;
            return (
              <button
                key={prog.id}
                type="button"
                onClick={() => {
                  onSelectProgram(prog.id);
                  setConfirmDeleteProg(false);
                }}
                className={`luxury-card w-full p-3.5 text-right cursor-pointer ${
                  isSelected ? 'border-[var(--t-accent)] bg-[var(--t-surface-elevated)]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] text-[var(--t-accent-light)]">
                      {GOAL_LABELS_AR[prog.goal]} · {LEVEL_LABELS_AR[prog.level]}
                      {prog.location ? ` · ${LOCATION_LABELS_AR[prog.location]}` : ''}
                    </p>
                    <h2 className="mt-0.5 text-sm font-bold text-[var(--t-text)]">{prog.nameAr}</h2>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    {isSelected && <span className="text-[11px] font-bold text-[var(--t-accent)]">مختارة</span>}
                    {prog.isCustom && (
                      <span className="rounded bg-[var(--t-accent-soft)] px-1.5 py-0.5 text-[9px] text-[var(--t-accent-light)]">
                        مخصص
                      </span>
                    )}
                    {!prog.isCustom && prog.audienceTrack === 'women_optional' && (
                      <span className="rounded bg-[var(--t-surface-deep)] px-1.5 py-0.5 text-[9px] text-[var(--t-text-muted)]">
                        {AUDIENCE_TRACK_LABELS_AR.women_optional}
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--t-text-muted)]">{prog.descriptionAr}</p>
              </button>
            );
          })}
        </div>
      )}

      {activeProgram && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[var(--t-text)]">أيام خطتك</h2>
            {onUpdateProgram && (
              <button
                type="button"
                onClick={() => setEditingProgram((v) => !v)}
                className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-[11px] cursor-pointer ${
                  editingProgram
                    ? 'border-[var(--t-ok-border)] bg-[var(--t-ok-bg)] font-bold text-[var(--t-ok)]'
                    : 'border-[var(--t-line)] bg-[var(--t-surface)] text-[var(--t-text-muted)]'
                }`}
              >
                {editingProgram ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Pencil className="h-3.5 w-3.5" />}
                <span>{editingProgram ? 'إنهاء التعديل' : 'تعديل يدوي'}</span>
              </button>
            )}
          </div>

          {editingProgram && activeProgram.isCustom && onDeleteCustomProgram && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--t-danger)] bg-[var(--t-danger-bg)] p-2.5 text-[11px]">
              <span className="text-[var(--t-danger)]">
                {confirmDeleteProg ? 'تأكيد حذف هذا البرنامج المخصص؟' : 'هذا برنامج مخصص يمكنك حذفه.'}
              </span>
              {confirmDeleteProg ? (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCustomProgram(activeProgram.id);
                      setConfirmDeleteProg(false);
                      setEditingProgram(false);
                    }}
                    className="rounded-lg bg-red-600 px-2.5 py-1 text-white cursor-pointer"
                  >
                    نعم
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteProg(false)}
                    className="ghost-btn rounded-lg px-2.5 py-1 cursor-pointer"
                  >
                    لا
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteProg(true)}
                  className="rounded-lg border border-[var(--t-danger)] px-2.5 py-1 text-[var(--t-danger)] cursor-pointer"
                >
                  حذف البرنامج
                </button>
              )}
            </div>
          )}

          {activeProgram.days.map((day) => (
            <div key={day.id} className="luxury-card p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] text-[var(--t-accent-light)]">
                    اليوم {day.dayNumber} · {day.estimatedMin} دقيقة
                  </p>
                  <h3 className="mt-0.5 text-sm font-bold text-[var(--t-text)]">{day.titleAr}</h3>
                </div>
                {editingProgram && activeProgram.days.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteDay(day.id)}
                    aria-label="حذف هذا اليوم"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--t-danger)] text-[var(--t-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {editingProgram ? (
                <div className="mt-3 space-y-2.5">
                  {day.exercises.map((slot, slotIdx) => (
                    <div
                      key={`${day.id}-${slotIdx}`}
                      className="space-y-1.5 rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)] p-2.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <select
                          value={slot.exerciseId}
                          onChange={(e) =>
                            handleUpdateSlot(day.id, slotIdx, { exerciseId: e.target.value })
                          }
                          aria-label="تبديل التمرين"
                          className="obsidian-input h-8 flex-1 px-2 text-[11px]"
                        >
                          {exercises.map((ex) => (
                            <option key={ex.id} value={ex.id}>
                              {ex.nameAr}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(day.id, slotIdx)}
                          aria-label="إزالة التمرين"
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--t-danger)] hover:bg-[var(--t-danger-bg)] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                        <label className="flex flex-col gap-0.5 text-[var(--t-text-subtle)]">
                          <span>مجموعات</span>
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={slot.sets}
                            onChange={(e) =>
                              handleUpdateSlot(day.id, slotIdx, {
                                sets: Math.max(1, Math.min(10, Number(e.target.value) || 1)),
                              })
                            }
                            className="obsidian-input tabular-nums h-8 w-full px-1.5 text-center text-[11px]"
                          />
                        </label>
                        <label className="flex flex-col gap-0.5 text-[var(--t-text-subtle)]">
                          <span>تكرار (أدنى)</span>
                          <input
                            type="number"
                            min={1}
                            max={60}
                            value={slot.repsMin}
                            onChange={(e) =>
                              handleUpdateSlot(day.id, slotIdx, {
                                repsMin: Math.max(1, Number(e.target.value) || 1),
                              })
                            }
                            className="obsidian-input tabular-nums h-8 w-full px-1.5 text-center text-[11px]"
                          />
                        </label>
                        <label className="flex flex-col gap-0.5 text-[var(--t-text-subtle)]">
                          <span>راحة (ث)</span>
                          <input
                            type="number"
                            min={15}
                            max={300}
                            step={5}
                            value={slot.restSec}
                            onChange={(e) =>
                              handleUpdateSlot(day.id, slotIdx, {
                                restSec: Math.max(15, Number(e.target.value) || 60),
                              })
                            }
                            className="obsidian-input tabular-nums h-8 w-full px-1.5 text-center text-[11px]"
                          />
                        </label>
                      </div>
                    </div>
                  ))}

                  <div className="flex gap-1.5 pt-1">
                    <select
                      value={addExerciseTargetDay[day.id] ?? exercises[0]?.id ?? ''}
                      onChange={(e) =>
                        setAddExerciseTargetDay((prev) => ({
                          ...prev,
                          [day.id]: e.target.value,
                        }))
                      }
                      aria-label="اختيار تمرين للإضافة"
                      className="obsidian-input h-9 flex-1 px-2 text-[11px]"
                    >
                      {exercises.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.nameAr}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleAddSlotToDay(day.id)}
                      className="gold-btn inline-flex h-9 shrink-0 items-center gap-1 rounded-lg px-3 text-[11px] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>إضافة</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <ul className="mt-2.5 divide-y divide-[var(--t-line-subtle)] text-xs">
                    {day.exercises.map((slot, i) => {
                      const ex = exerciseMap.get(slot.exerciseId);
                      return (
                        <li key={`${slot.exerciseId}-${i}`} className="flex items-center justify-between py-1.5">
                          <span className="text-[var(--t-text)]">{ex?.nameAr ?? slot.exerciseId}</span>
                          <span className="tabular-nums text-[11px] text-[var(--t-text-muted)]">
                            {slot.sets} مرات × {slot.repsMin}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    onClick={() => onStartDay(activeProgram, day.id)}
                    className="gold-btn mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl text-xs cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>ابدأ هذا اليوم</span>
                  </button>
                </>
              )}
            </div>
          ))}

          {editingProgram && onUpdateProgram && (
            <button
              type="button"
              onClick={handleAddDay}
              className="ghost-btn inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl text-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>إضافة يوم جديد للخطة</span>
            </button>
          )}
        </section>
      )}

      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-[var(--t-text)]">تمارينك السابقة</h2>
        {sortedHistory.map((session) => {
          const isOpen = expandedHistoryId === session.id;
          return (
            <div key={session.id} className="luxury-card overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedHistoryId(isOpen ? null : session.id)}
                className="flex w-full items-center justify-between gap-2 p-3.5 text-right cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[10px] text-[var(--t-text-subtle)]">
                    {formatArabicDate(session.date)} · {Math.round(session.durationSec / 60)} دقيقة
                  </p>
                  <h3 className="truncate text-xs font-bold text-[var(--t-text)]">{session.dayTitleAr}</h3>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="tabular-nums text-xs font-bold text-[var(--t-accent-light)]">
                    {session.totalVolumeKg.toLocaleString('en-US')} كغ
                  </span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-[var(--t-text-muted)]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[var(--t-text-muted)]" />
                  )}
                </div>
              </button>
              {isOpen && (
                <div className="space-y-2 border-t border-[var(--t-line)] bg-[var(--t-surface-deep)] p-3 text-xs">
                  {session.entries.map((en) => (
                    <div key={en.exerciseId}>
                      <p className="font-semibold text-[var(--t-text)]">{en.exerciseNameAr}</p>
                      <p className="tabular-nums text-[11px] text-[var(--t-text-muted)]">
                        {en.sets
                          .filter((s) => s.completed)
                          .map((s) => `${s.weightKg}كغ×${s.reps}`)
                          .join('  ·  ')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
};
