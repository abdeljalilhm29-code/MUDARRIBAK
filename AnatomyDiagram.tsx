import React from 'react';

interface AnatomyDiagramProps {
  view: 'front' | 'back';
  primaryIds?: string[];
  secondaryIds?: string[];
  className?: string;
  compact?: boolean;
}

/**
 * رسم تشريحي دقيق ومبسّط للجسم البشري بمقاس مدمج مناسب لشاشة الهاتف
 */
export const AnatomyDiagram: React.FC<AnatomyDiagramProps> = ({
  view,
  primaryIds = [],
  secondaryIds = [],
  className = '',
  compact = false,
}) => {
  const fillFor = (id: string) => {
    if (primaryIds.includes(id)) return 'var(--t-accent)';
    if (secondaryIds.includes(id)) return 'var(--t-accent-secondary)';
    return 'var(--t-muscle-muted)';
  };

  const strokeFor = (id: string) => {
    if (primaryIds.includes(id)) return 'var(--t-accent-light)';
    if (secondaryIds.includes(id)) return 'var(--t-accent-secondary)';
    return 'var(--t-muscle-stroke)';
  };

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 180 300"
        className={compact ? 'h-24 w-auto' : 'h-44 w-auto'}
        role="img"
        aria-label={view === 'front' ? 'رسم تشريحي أمامي للعضلات المستهدفة' : 'رسم تشريحي خلفي للعضلات المستهدفة'}
      >
        <ellipse cx="90" cy="28" rx="14" ry="18" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1.2" />
        <rect x="83" y="45" width="14" height="12" rx="4" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />

        {view === 'front' ? (
          <g>
            <path d="M72 56 L84 52 L96 52 L108 56 L102 64 L78 64 Z" fill={fillFor('traps')} stroke={strokeFor('traps')} strokeWidth="1" />
            <ellipse cx="58" cy="70" rx="12" ry="13" fill={fillFor('front-delts')} stroke={strokeFor('front-delts')} strokeWidth="1.1" />
            <ellipse cx="122" cy="70" rx="12" ry="13" fill={fillFor('front-delts')} stroke={strokeFor('front-delts')} strokeWidth="1.1" />
            <ellipse cx="48" cy="72" rx="6" ry="11" fill={fillFor('side-delts')} stroke={strokeFor('side-delts')} strokeWidth="1" />
            <ellipse cx="132" cy="72" rx="6" ry="11" fill={fillFor('side-delts')} stroke={strokeFor('side-delts')} strokeWidth="1" />
            <path d="M66 64 Q90 61 89 88 L67 89 Q61 78 66 64 Z" fill={fillFor('chest')} stroke={strokeFor('chest')} strokeWidth="1.2" />
            <path d="M114 64 Q90 61 91 88 L113 89 Q119 78 114 64 Z" fill={fillFor('chest')} stroke={strokeFor('chest')} strokeWidth="1.2" />
            <rect x="76" y="94" width="12" height="14" rx="3" fill={fillFor('abs')} stroke={strokeFor('abs')} strokeWidth="1" />
            <rect x="92" y="94" width="12" height="14" rx="3" fill={fillFor('abs')} stroke={strokeFor('abs')} strokeWidth="1" />
            <rect x="76" y="111" width="12" height="14" rx="3" fill={fillFor('abs')} stroke={strokeFor('abs')} strokeWidth="1" />
            <rect x="92" y="111" width="12" height="14" rx="3" fill={fillFor('abs')} stroke={strokeFor('abs')} strokeWidth="1" />
            <path d="M77 129 L88 129 L88 148 Q81 146 77 140 Z" fill={fillFor('abs')} stroke={strokeFor('abs')} strokeWidth="1" />
            <path d="M103 129 L92 129 L92 148 Q99 146 103 140 Z" fill={fillFor('abs')} stroke={strokeFor('abs')} strokeWidth="1" />
            <path d="M66 94 L73 95 L74 139 L67 132 Z" fill={fillFor('obliques')} stroke={strokeFor('obliques')} strokeWidth="0.9" />
            <path d="M114 94 L107 95 L106 139 L113 132 Z" fill={fillFor('obliques')} stroke={strokeFor('obliques')} strokeWidth="0.9" />
            <ellipse cx="48" cy="101" rx="8.5" ry="18" fill={fillFor('biceps')} stroke={strokeFor('biceps')} strokeWidth="1.1" />
            <ellipse cx="132" cy="101" rx="8.5" ry="18" fill={fillFor('biceps')} stroke={strokeFor('biceps')} strokeWidth="1.1" />
            <ellipse cx="43" cy="102" rx="4" ry="13" fill={fillFor('triceps-front')} stroke={strokeFor('triceps-front')} strokeWidth="0.8" />
            <ellipse cx="137" cy="102" rx="4" ry="13" fill={fillFor('triceps-front')} stroke={strokeFor('triceps-front')} strokeWidth="0.8" />
            <path d="M40 122 L53 122 L46 164 L36 161 Z" fill={fillFor('forearms-front')} stroke={strokeFor('forearms-front')} strokeWidth="1" />
            <path d="M140 122 L127 122 L134 164 L144 161 Z" fill={fillFor('forearms-front')} stroke={strokeFor('forearms-front')} strokeWidth="1" />
            <circle cx="39" cy="171" r="6" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <circle cx="141" cy="171" r="6" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <path d="M68 143 Q90 156 112 143 L110 158 L90 166 L70 158 Z" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <path d="M66 160 L87 166 L85 218 L70 218 Q62 192 66 160 Z" fill={fillFor('quads')} stroke={strokeFor('quads')} strokeWidth="1.2" />
            <path d="M114 160 L93 166 L95 218 L110 218 Q118 192 114 160 Z" fill={fillFor('quads')} stroke={strokeFor('quads')} strokeWidth="1.2" />
            <circle cx="77" cy="224" r="7" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <circle cx="103" cy="224" r="7" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <path d="M70 232 L85 232 L82 276 L72 276 Z" fill={fillFor('calves-front')} stroke={strokeFor('calves-front')} strokeWidth="1" />
            <path d="M110 232 L95 232 L98 276 L108 276 Z" fill={fillFor('calves-front')} stroke={strokeFor('calves-front')} strokeWidth="1" />
            <ellipse cx="75" cy="284" rx="9" ry="5" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <ellipse cx="105" cy="284" rx="9" ry="5" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
          </g>
        ) : (
          <g>
            <path d="M72 56 L108 56 L112 72 L90 92 L68 72 Z" fill={fillFor('upper-back')} stroke={strokeFor('upper-back')} strokeWidth="1.1" />
            <ellipse cx="56" cy="70" rx="11" ry="12" fill={fillFor('rear-delts')} stroke={strokeFor('rear-delts')} strokeWidth="1.1" />
            <ellipse cx="124" cy="70" rx="11" ry="12" fill={fillFor('rear-delts')} stroke={strokeFor('rear-delts')} strokeWidth="1.1" />
            <path d="M62 84 L89 94 L87 124 L69 124 Z" fill={fillFor('lats')} stroke={strokeFor('lats')} strokeWidth="1.2" />
            <path d="M118 84 L91 94 L93 124 L111 124 Z" fill={fillFor('lats')} stroke={strokeFor('lats')} strokeWidth="1.2" />
            <path d="M75 125 L105 125 L102 146 L78 146 Z" fill={fillFor('lower-back')} stroke={strokeFor('lower-back')} strokeWidth="1.1" />
            <ellipse cx="48" cy="100" rx="9" ry="18" fill={fillFor('triceps-back')} stroke={strokeFor('triceps-back')} strokeWidth="1.1" />
            <ellipse cx="132" cy="100" rx="9" ry="18" fill={fillFor('triceps-back')} stroke={strokeFor('triceps-back')} strokeWidth="1.1" />
            <path d="M40 122 L53 122 L46 164 L36 161 Z" fill={fillFor('forearms-back')} stroke={strokeFor('forearms-back')} strokeWidth="1" />
            <path d="M140 122 L127 122 L134 164 L144 161 Z" fill={fillFor('forearms-back')} stroke={strokeFor('forearms-back')} strokeWidth="1" />
            <circle cx="39" cy="171" r="6" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <circle cx="141" cy="171" r="6" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <ellipse cx="78" cy="158" rx="14" ry="14" fill={fillFor('glutes')} stroke={strokeFor('glutes')} strokeWidth="1.1" />
            <ellipse cx="102" cy="158" rx="14" ry="14" fill={fillFor('glutes')} stroke={strokeFor('glutes')} strokeWidth="1.1" />
            <path d="M65 174 L87 174 L85 218 L70 218 Q62 198 65 174 Z" fill={fillFor('hamstrings')} stroke={strokeFor('hamstrings')} strokeWidth="1.2" />
            <path d="M115 174 L93 174 L95 218 L110 218 Q118 198 115 174 Z" fill={fillFor('hamstrings')} stroke={strokeFor('hamstrings')} strokeWidth="1.2" />
            <path d="M69 226 Q77 220 86 226 L84 260 L72 260 Q65 245 69 226 Z" fill={fillFor('calves-back')} stroke={strokeFor('calves-back')} strokeWidth="1.2" />
            <path d="M111 226 Q103 220 94 226 L96 260 L108 260 Q115 245 111 226 Z" fill={fillFor('calves-back')} stroke={strokeFor('calves-back')} strokeWidth="1.2" />
            <rect x="74" y="260" width="7" height="18" rx="2" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <rect x="99" y="260" width="7" height="18" rx="2" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <ellipse cx="77" cy="284" rx="8" ry="5" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
            <ellipse cx="103" cy="284" rx="8" ry="5" fill="var(--t-muscle-head)" stroke="var(--t-muscle-stroke)" strokeWidth="1" />
          </g>
        )}
      </svg>

      {!compact && (
        <div className="mt-2 flex items-center gap-3 text-[11px] text-[var(--t-text-muted)]">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-[var(--t-accent)]" />
            أساسية
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2 w-2 rounded-sm bg-[var(--t-accent-secondary)]" />
            ثانوية
          </span>
        </div>
      )}
    </div>
  );
};
