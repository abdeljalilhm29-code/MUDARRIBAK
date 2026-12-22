export type AppThemeId = 'gold' | 'blue' | 'emerald' | 'crimson' | 'light';

export interface ThemeMeta {
  id: AppThemeId;
  nameAr: string;
  descAr: string;
  isLight: boolean;
  swatchBg: string;
  swatchCard: string;
  swatchAccent: string;
  chartAccent: string;
  chartSecondary: string;
  chartGrid: string;
  chartAxis: string;
  chartTooltipBg: string;
  chartTooltipText: string;
}

export const APP_THEMES: ThemeMeta[] = [
  {
    id: 'gold',
    nameAr: 'ذهبي فخم',
    descAr: 'لون ذهبي جميل على خلفية سوداء',
    isLight: false,
    swatchBg: '#0B0A08',
    swatchCard: '#171410',
    swatchAccent: '#D4AF37',
    chartAccent: '#D4AF37',
    chartSecondary: '#E7C966',
    chartGrid: '#2D261C',
    chartAxis: '#8A7D69',
    chartTooltipBg: '#171410',
    chartTooltipText: '#F5EFE6',
  },
  {
    id: 'blue',
    nameAr: 'أزرق رياضي',
    descAr: 'لون أزرق هادئ ومريح للعين',
    isLight: false,
    swatchBg: '#070D17',
    swatchCard: '#101A2B',
    swatchAccent: '#3B82F6',
    chartAccent: '#3B82F6',
    chartSecondary: '#60A5FA',
    chartGrid: '#1F304A',
    chartAxis: '#7E95B5',
    chartTooltipBg: '#101A2B',
    chartTooltipText: '#F0F6FF',
  },
  {
    id: 'emerald',
    nameAr: 'أخضر هادئ',
    descAr: 'لون أخضر ناعم يريح النظر',
    isLight: false,
    swatchBg: '#07100C',
    swatchCard: '#101F18',
    swatchAccent: '#10B981',
    chartAccent: '#10B981',
    chartSecondary: '#34D399',
    chartGrid: '#1D352B',
    chartAxis: '#7BA393',
    chartTooltipBg: '#101F18',
    chartTooltipText: '#ECFDF5',
  },
  {
    id: 'crimson',
    nameAr: 'أحمر قوي',
    descAr: 'لون أحمر حماسي لوقت التمرين',
    isLight: false,
    swatchBg: '#11090A',
    swatchCard: '#1E1113',
    swatchAccent: '#EF4444',
    chartAccent: '#EF4444',
    chartSecondary: '#F87171',
    chartGrid: '#3B2226',
    chartAxis: '#B0898E',
    chartTooltipBg: '#1E1113',
    chartTooltipText: '#FFF1F2',
  },
  {
    id: 'light',
    nameAr: 'أبيض نهاري',
    descAr: 'خلفية بيضاء واضحة جداً للقراءة',
    isLight: true,
    swatchBg: '#F2F4F7',
    swatchCard: '#FFFFFF',
    swatchAccent: '#B8860B',
    chartAccent: '#B8860B',
    chartSecondary: '#2563EB',
    chartGrid: '#E2E6EC',
    chartAxis: '#64748B',
    chartTooltipBg: '#FFFFFF',
    chartTooltipText: '#0F172A',
  },
];

const THEME_STORAGE_KEY = 'personal_coach_theme_v1';

export function loadSavedTheme(): AppThemeId {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY) as AppThemeId | null;
    if (val && APP_THEMES.some((t) => t.id === val)) {
      return val;
    }
  } catch {
    // تجاهل أي خطأ في التخزين المحلي
  }
  return 'gold';
}

export function applyTheme(themeId: AppThemeId): void {
  document.documentElement.setAttribute('data-theme', themeId);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
  } catch {
    // تجاهل أي خطأ في التخزين المحلي
  }
  const meta = APP_THEMES.find((t) => t.id === themeId);
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta && meta) {
    themeColorMeta.setAttribute('content', meta.swatchBg);
  }
}

export function getThemeMeta(themeId: AppThemeId): ThemeMeta {
  return APP_THEMES.find((t) => t.id === themeId) ?? APP_THEMES[0];
}
