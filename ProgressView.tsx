import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { Camera, HeartHandshake, Plus, Target, Trash2 } from 'lucide-react';
import {
  AppDataState,
  BodyMeasurement,
  ProgressPhoto,
} from '../types/fitness';
import {
  estimateOneRepMax,
  formatArabicDate,
  getLastNDaysISO,
  getTodayISO,
} from '../utils/calculations';
import { ThemeMeta } from '../utils/themes';

interface ProgressViewProps {
  state: AppDataState;
  themeMeta: ThemeMeta;
  onAddMeasurement: (m: Omit<BodyMeasurement, 'id'>) => void;
  onDeleteMeasurement: (id: string) => void;
  onAddPhoto: (p: Omit<ProgressPhoto, 'id'>) => void;
  onDeletePhoto: (id: string) => void;
  onUpdateGoalCounts?: (weekly: number, monthly: number) => void;
  onNotify: (msg: string) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  state,
  themeMeta,
  onAddMeasurement,
  onDeleteMeasurement,
  onAddPhoto,
  onDeletePhoto,
  onUpdateGoalCounts,
  onNotify,
}) => {
  const { profile, measurements, sessions, exercises, progressPhotos } = state;
  const okChartColor = themeMeta.isLight ? '#059669' : '#34D399';
  const tooltipStyle = {
    backgroundColor: themeMeta.chartTooltipBg,
    borderColor: themeMeta.chartGrid,
    color: themeMeta.chartTooltipText,
    borderRadius: '8px',
    fontSize: '11px',
  };
  const tooltipLabelStyle = { color: themeMeta.chartTooltipText, fontWeight: 600 };
  const tooltipItemStyle = { color: themeMeta.chartTooltipText };

  const [selectedExId, setSelectedExId] = useState<string>('ex-chest-bench');
  const [weightKg, setWeightKg] = useState(profile.weightKg.toString());
  const [heightCm, setHeightCm] = useState(profile.heightCm.toString());
  const [chestCm, setChestCm] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [hipsCm, setHipsCm] = useState('');
  const [armCm, setArmCm] = useState('');
  const [thighCm, setThighCm] = useState('');
  const [calfCm, setCalfCm] = useState('');
  const [bodyFatPct, setBodyFatPct] = useState('');
  const [notes, setNotes] = useState('');
  const [showExtraFields, setShowExtraFields] = useState(false);
  const [photoLabel, setPhotoLabel] = useState('صورة متابعة');

  const bmiValue = profile.weightKg / Math.pow(profile.heightCm / 100, 2);
  const bodyBalanceLabel =
    bmiValue < 18.5
      ? 'نحيف'
      : bmiValue < 25
      ? 'مناسب'
      : bmiValue < 30
      ? 'زائد قليلاً'
      : 'مرتفع';

  const sortedMeasurements = useMemo(
    () => [...measurements].sort((a, b) => a.date.localeCompare(b.date)),
    [measurements]
  );

  const weightChartData = useMemo(
    () =>
      sortedMeasurements.map((m) => ({
        dateLabel: formatArabicDate(m.date),
        weight: m.weightKg,
      })),
    [sortedMeasurements]
  );

  const volumeChartData = useMemo(
    () =>
      [...sessions]
        .filter((s) => s.completed)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-8)
        .map((s) => ({
          dateLabel: formatArabicDate(s.date),
          volume: s.totalVolumeKg,
        })),
    [sessions]
  );

  const exercisesWithHistory = useMemo(() => {
    const ids = new Set<string>();
    sessions.forEach((s) => s.entries.forEach((e) => ids.add(e.exerciseId)));
    return exercises.filter((e) => ids.has(e.id));
  }, [sessions, exercises]);

  const activeLiftId = exercisesWithHistory.some((e) => e.id === selectedExId)
    ? selectedExId
    : exercisesWithHistory[0]?.id ?? '';

  const strengthChartData = useMemo(() => {
    if (!activeLiftId) return [];
    const points: { dateLabel: string; topWeight: number; est1RM: number }[] = [];
    const sorted = [...sessions]
      .filter((s) => s.completed)
      .sort((a, b) => a.date.localeCompare(b.date));
    for (const s of sorted) {
      const entry = s.entries.find((e) => e.exerciseId === activeLiftId);
      if (!entry) continue;
      const done = entry.sets.filter((st) => st.completed);
      if (done.length === 0) continue;
      const topWeight = Math.max(...done.map((st) => st.weightKg));
      const est1RM = Math.max(...done.map((st) => estimateOneRepMax(st.weightKg, st.reps)));
      points.push({ dateLabel: formatArabicDate(s.date), topWeight, est1RM });
    }
    return points;
  }, [sessions, activeLiftId]);

  const last7 = getLastNDaysISO(7);
  const last30 = getLastNDaysISO(30);
  const weekSessions = sessions.filter((s) => s.completed && last7.includes(s.date)).length;
  const monthSessions = sessions.filter((s) => s.completed && last30.includes(s.date)).length;
  const weeklyGoal = Math.max(1, profile.weeklyGoalSessions ?? profile.trainingDaysPerWeek);
  const monthlyGoal = Math.max(1, profile.monthlyGoalSessions ?? weeklyGoal * 4);
  const weeklyAdherence = Math.min(100, Math.round((weekSessions / weeklyGoal) * 100));
  const monthlyAdherence = Math.min(100, Math.round((monthSessions / monthlyGoal) * 100));
  const totalVolumeAll = sessions.reduce((acc, s) => acc + s.totalVolumeKg, 0);
  const firstWeight = sortedMeasurements[0]?.weightKg ?? profile.weightKg;
  const latestWeight = sortedMeasurements[sortedMeasurements.length - 1]?.weightKg ?? profile.weightKg;
  const weightDelta = Number((latestWeight - firstWeight).toFixed(1));

  const handleSaveMeasurement = (e: React.FormEvent) => {
    e.preventDefault();
    const w = Number(weightKg);
    const h = Number(heightCm);
    if (!w || w < 25 || w > 300 || !h || h < 100 || h > 250) {
      onNotify('يرجى إدخال وزن وطول صحيحين.');
      return;
    }
    onAddMeasurement({
      date: getTodayISO(),
      weightKg: w,
      heightCm: h,
      chestCm: chestCm ? Number(chestCm) : undefined,
      waistCm: waistCm ? Number(waistCm) : undefined,
      hipsCm: hipsCm ? Number(hipsCm) : undefined,
      armCm: armCm ? Number(armCm) : undefined,
      thighCm: thighCm ? Number(thighCm) : undefined,
      calfCm: calfCm ? Number(calfCm) : undefined,
      bodyFatPct: bodyFatPct ? Number(bodyFatPct) : undefined,
      notes: notes.trim() || undefined,
    });
    setChestCm('');
    setWaistCm('');
    setHipsCm('');
    setArmCm('');
    setThighCm('');
    setCalfCm('');
    setBodyFatPct('');
    setNotes('');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      onNotify('يرجى اختيار صورة صالحة.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 480;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        onAddPhoto({
          date: getTodayISO(),
          label: photoLabel.trim() || 'صورة متابعة',
          dataUrl: canvas.toDataURL('image/jpeg', 0.72),
          weightKg: profile.weightKg,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-[var(--t-text)]">تقدّمك وأرقامك</h1>
        <p className="text-xs text-[var(--t-text-muted)]">شاهد كيف يتحسّن وزنك وقوّتك مع الوقت</p>
      </div>

      <section className="grid grid-cols-2 gap-2.5">
        <div className="luxury-card p-3.5">
          <p className="text-[11px] text-[var(--t-text-subtle)]">تغيّر وزنك</p>
          <p className="mt-1 tabular-nums text-lg font-bold text-[var(--t-accent-light)]">
            {weightDelta > 0 ? `+${weightDelta}` : weightDelta} كغ
          </p>
        </div>
        <div className="luxury-card p-3.5">
          <p className="text-[11px] text-[var(--t-text-subtle)]">نشاطك هذا الأسبوع</p>
          <p className="mt-1 tabular-nums text-lg font-bold text-[var(--t-text)]">{weeklyAdherence}%</p>
        </div>
        <div className="luxury-card p-3.5">
          <p className="text-[11px] text-[var(--t-text-subtle)]">مجموع ما رفعته</p>
          <p className="mt-1 tabular-nums text-lg font-bold text-[var(--t-text)]">
            {totalVolumeAll.toLocaleString('en-US')} كغ
          </p>
        </div>
        <div className="luxury-card p-3.5">
          <p className="text-[11px] text-[var(--t-text-subtle)]">حالة جسمك</p>
          <p className="mt-1 text-lg font-bold text-[var(--t-accent-light)]">
            {bodyBalanceLabel}
          </p>
        </div>
      </section>

      {/* رسالة تقدم شاملة خارج الميزان فقط */}
      <section className="flex items-start gap-2 rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-elevated)] p-3 text-xs leading-relaxed text-[var(--t-text-muted)]">
        <HeartHandshake className="mt-0.5 h-4 w-4 shrink-0 text-[var(--t-accent)]" />
        <p>
          الوزن على الميزان وحده لا يحكي كل القصة — زيادة قوّتك، نشاطك اليومي، التزامك، ومقاسات جسمك كلها علامات تقدّم حقيقية.
        </p>
      </section>

      {/* الأهداف الأسبوعية والشهرية */}
      <section className="luxury-card space-y-3 p-4">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-[var(--t-accent)]" />
          <h2 className="text-sm font-bold text-[var(--t-text)]">أهدافك الأسبوعية والشهرية</h2>
        </div>

        <div className="space-y-2.5">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--t-text-muted)]">
                هذا الأسبوع: <strong className="tabular-nums text-[var(--t-text)]">{weekSessions}</strong> من{' '}
                <strong className="tabular-nums text-[var(--t-accent-light)]">{weeklyGoal}</strong> جلسات
              </span>
              <span className="tabular-nums font-bold text-[var(--t-accent-light)]">{weeklyAdherence}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--t-track)]">
              <div className="h-full rounded-full bg-[var(--t-accent)]" style={{ width: `${weeklyAdherence}%` }} />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--t-text-muted)]">
                آخر 30 يوماً: <strong className="tabular-nums text-[var(--t-text)]">{monthSessions}</strong> من{' '}
                <strong className="tabular-nums text-[var(--t-accent-light)]">{monthlyGoal}</strong> جلسة
              </span>
              <span className="tabular-nums font-bold text-[var(--t-accent-light)]">{monthlyAdherence}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--t-track)]">
              <div className="h-full rounded-full bg-[var(--t-accent-light)]" style={{ width: `${monthlyAdherence}%` }} />
            </div>
          </div>
        </div>

        {onUpdateGoalCounts && (
          <div className="grid grid-cols-2 gap-2 border-t border-[var(--t-line)] pt-2.5">
            <label className="text-[10px] text-[var(--t-text-muted)]">
              هدف الأسبوع (جلسات)
              <input
                type="number"
                min={1}
                max={7}
                value={weeklyGoal}
                onChange={(e) =>
                  onUpdateGoalCounts(Math.max(1, Math.min(7, Number(e.target.value) || 1)), monthlyGoal)
                }
                className="obsidian-input tabular-nums mt-1 h-8 w-full px-2 text-xs"
              />
            </label>
            <label className="text-[10px] text-[var(--t-text-muted)]">
              هدف الشهر (جلسات)
              <input
                type="number"
                min={1}
                max={31}
                value={monthlyGoal}
                onChange={(e) =>
                  onUpdateGoalCounts(weeklyGoal, Math.max(1, Math.min(31, Number(e.target.value) || 1)))
                }
                className="obsidian-input tabular-nums mt-1 h-8 w-full px-2 text-xs"
              />
            </label>
          </div>
        )}
      </section>

      <section className="luxury-card p-3.5">
        <h2 className="text-sm font-bold text-[var(--t-text)]">كيف يتغيّر وزنك؟ (كغ)</h2>
        <div className="mt-3 h-48 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke={themeMeta.chartGrid} strokeDasharray="3 3" />
              <XAxis dataKey="dateLabel" stroke={themeMeta.chartAxis} fontSize={10} />
              <YAxis stroke={themeMeta.chartAxis} fontSize={10} domain={['dataMin - 2', 'dataMax + 2']} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
              />
              <ReferenceLine y={profile.targetWeightKg} stroke={okChartColor} strokeDasharray="4 4" />
              <Line
                type="monotone"
                dataKey="weight"
                name="وزنك"
                stroke={themeMeta.chartAccent}
                strokeWidth={2}
                dot={{ r: 3, fill: themeMeta.chartAccent }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="luxury-card p-3.5">
        <h2 className="text-sm font-bold text-[var(--t-text)]">كم رفعت في كل تمرين؟ (كغ)</h2>
        <div className="mt-3 h-48 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={volumeChartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid stroke={themeMeta.chartGrid} strokeDasharray="3 3" />
              <XAxis dataKey="dateLabel" stroke={themeMeta.chartAxis} fontSize={10} />
              <YAxis stroke={themeMeta.chartAxis} fontSize={10} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
              />
              <Bar dataKey="volume" name="المجموع" fill={themeMeta.chartAccent} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="luxury-card p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--t-text)]">هل أصبحت أقوى؟</h2>
          {exercisesWithHistory.length > 0 && (
            <select
              value={activeLiftId}
              onChange={(e) => setSelectedExId(e.target.value)}
              className="obsidian-input h-8 max-w-[170px] px-2 text-[11px]"
            >
              {exercisesWithHistory.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.nameAr}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="mt-3 h-44 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={strengthChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid stroke={themeMeta.chartGrid} strokeDasharray="3 3" />
              <XAxis dataKey="dateLabel" stroke={themeMeta.chartAxis} fontSize={10} />
              <YAxis stroke={themeMeta.chartAxis} fontSize={10} />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={tooltipLabelStyle}
                itemStyle={tooltipItemStyle}
              />
              <Line type="monotone" dataKey="topWeight" name="أعلى وزن" stroke={themeMeta.chartSecondary} strokeWidth={2} />
              <Line type="monotone" dataKey="est1RM" name="أقوى رفعة" stroke={okChartColor} strokeWidth={2} strokeDasharray="3 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* نموذج قياس مبسط */}
      <section className="luxury-card p-4">
        <h2 className="text-sm font-bold text-[var(--t-text)]">سجّل وزنك وطولك اليوم</h2>
        <form onSubmit={handleSaveMeasurement} className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">وزنك (كغ) *</label>
            <input type="number" step="0.1" required value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-[11px] text-[var(--t-text-muted)]">طولك (سم) *</label>
            <input type="number" step="0.5" required value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className="obsidian-input tabular-nums mt-1 h-10 w-full px-2.5 text-sm" />
          </div>

          <button
            type="button"
            onClick={() => setShowExtraFields((v) => !v)}
            className="col-span-2 text-right text-xs font-semibold text-[var(--t-accent-light)] cursor-pointer"
          >
            {showExtraFields ? 'إخفاء القياسات الإضافية' : '+ إضافة قياسات أخرى (اختياري)'}
          </button>

          {showExtraFields && (
            <>
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">الصدر (سم)</label>
                <input type="number" step="0.1" value={chestCm} onChange={(e) => setChestCm(e.target.value)} className="obsidian-input tabular-nums mt-1 h-9 w-full px-2.5 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">الخصر (سم)</label>
                <input type="number" step="0.1" value={waistCm} onChange={(e) => setWaistCm(e.target.value)} className="obsidian-input tabular-nums mt-1 h-9 w-full px-2.5 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">الأرداف (سم)</label>
                <input type="number" step="0.1" value={hipsCm} onChange={(e) => setHipsCm(e.target.value)} className="obsidian-input tabular-nums mt-1 h-9 w-full px-2.5 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">الذراع (سم)</label>
                <input type="number" step="0.1" value={armCm} onChange={(e) => setArmCm(e.target.value)} className="obsidian-input tabular-nums mt-1 h-9 w-full px-2.5 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">الفخذ (سم)</label>
                <input type="number" step="0.1" value={thighCm} onChange={(e) => setThighCm(e.target.value)} className="obsidian-input tabular-nums mt-1 h-9 w-full px-2.5 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">السمانة (سم)</label>
                <input type="number" step="0.1" value={calfCm} onChange={(e) => setCalfCm(e.target.value)} className="obsidian-input tabular-nums mt-1 h-9 w-full px-2.5 text-xs" />
              </div>
              <div>
                <label className="block text-[10px] text-[var(--t-text-muted)]">الدهون %</label>
                <input type="number" step="0.1" value={bodyFatPct} onChange={(e) => setBodyFatPct(e.target.value)} className="obsidian-input tabular-nums mt-1 h-9 w-full px-2.5 text-xs" />
              </div>
              <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ملاحظة صغيرة (اختياري)" className="obsidian-input col-span-2 h-9 px-2.5 text-xs" />
            </>
          )}

          <button type="submit" className="gold-btn col-span-2 inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl text-xs cursor-pointer">
            <Plus className="h-3.5 w-3.5" />
            <span>حفظ</span>
          </button>
        </form>
      </section>

      {/* سجل القياسات */}
      <section className="luxury-card p-3.5">
        <h2 className="text-sm font-bold text-[var(--t-text)]">سجل القياسات</h2>
        <div className="mt-2 divide-y divide-[var(--t-line-subtle)] text-xs">
          {[...sortedMeasurements].reverse().map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-2 py-2.5">
              <div className="min-w-0">
                <p className="font-semibold text-[var(--t-text)]">
                  {formatArabicDate(m.date)} · <span className="tabular-nums text-[var(--t-accent-light)]">{m.weightKg} كغ</span>
                </p>
                <p className="tabular-nums text-[10px] text-[var(--t-text-subtle)]">
                  {m.chestCm ? `صدر ${m.chestCm} ` : ''}
                  {m.waistCm ? `· خصر ${m.waistCm} ` : ''}
                  {m.hipsCm ? `· أرداف ${m.hipsCm} ` : ''}
                  {m.armCm ? `· ذراع ${m.armCm}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteMeasurement(m.id)}
                aria-label="حذف القياس"
                className="flex h-7 w-7 items-center justify-center text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* الصور الدورية الاختيارية بمقاس هاتف صغير */}
      <section className="luxury-card p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--t-text)]">الصور الدورية</h2>
          <label className="ghost-btn inline-flex min-h-[34px] items-center gap-1 rounded-lg px-3 text-[11px] cursor-pointer">
            <Camera className="h-3.5 w-3.5 text-[var(--t-accent)]" />
            <span>إضافة</span>
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
          </label>
        </div>
        <input
          type="text"
          value={photoLabel}
          onChange={(e) => setPhotoLabel(e.target.value)}
          placeholder="وصف الصورة (مثال: الأسبوع الرابع)"
          className="obsidian-input mt-2.5 h-9 w-full px-2.5 text-xs"
        />

        {progressPhotos.length === 0 ? (
          <p className="mt-3 text-center text-[11px] text-[var(--t-text-subtle)]">تُحفظ الصور محلياً على جهازك فقط.</p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {progressPhotos.map((photo) => (
              <div key={photo.id} className="overflow-hidden rounded-xl border border-[var(--t-line)] bg-[var(--t-surface-deep)]">
                <img src={photo.dataUrl} alt={photo.label} className="h-36 w-full object-cover" />
                <div className="flex items-center justify-between p-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold text-[var(--t-text)]">{photo.label}</p>
                    <p className="tabular-nums text-[10px] text-[var(--t-text-subtle)]">{formatArabicDate(photo.date)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeletePhoto(photo.id)}
                    aria-label="حذف الصورة"
                    className="text-[var(--t-text-subtle)] hover:text-[var(--t-danger)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
