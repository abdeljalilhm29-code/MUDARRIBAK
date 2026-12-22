import React from 'react';
import { Check, Palette } from 'lucide-react';
import { APP_THEMES, AppThemeId } from '../utils/themes';

interface ThemePickerProps {
  themeId: AppThemeId;
  onSelect: (id: AppThemeId) => void;
  title?: string;
}

export const ThemePicker: React.FC<ThemePickerProps> = ({
  themeId,
  onSelect,
  title = 'اختر ألوان التطبيق المفضلة',
}) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <Palette className="h-4 w-4 text-[var(--t-accent)]" />
        <h3 className="text-sm font-bold text-[var(--t-text)]">{title}</h3>
      </div>

      <div className="space-y-2">
        {APP_THEMES.map((t) => {
          const active = t.id === themeId;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelect(t.id)}
              className={`flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-right cursor-pointer transition-colors ${
                active
                  ? 'border-[var(--t-accent)] bg-[var(--t-surface-elevated)]'
                  : 'border-[var(--t-line)] bg-[var(--t-surface-deep)] hover:border-[var(--t-line-accent)]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* معاينة بصرية مصغرة للألوان الثلاثة */}
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-black/20"
                  style={{ backgroundColor: t.swatchBg }}
                >
                  <span
                    className="flex h-5 w-5 items-center justify-center rounded-full"
                    style={{ backgroundColor: t.swatchCard }}
                  >
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: t.swatchAccent }}
                    />
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[var(--t-text)]">{t.nameAr}</p>
                  <p className="truncate text-[10px] text-[var(--t-text-subtle)]">{t.descAr}</p>
                </div>
              </div>

              {active && (
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--t-accent)] text-[var(--t-accent-ink)]">
                  <Check className="h-3.5 w-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
