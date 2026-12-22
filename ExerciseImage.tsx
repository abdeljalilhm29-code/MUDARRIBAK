import React, { useState } from 'react';
import { Exercise } from '../types/fitness';
import { AnatomyDiagram } from './AnatomyDiagram';

interface ExerciseImageProps {
  exercise: Exercise;
  className?: string;
  showDiagramFallback?: boolean;
}

export const ExerciseImage: React.FC<ExerciseImageProps> = ({
  exercise,
  className = 'h-28 w-full',
  showDiagramFallback = true,
}) => {
  const [failed, setFailed] = useState(false);

  if (exercise.imageUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[var(--t-surface-deep)] ${className}`}>
        <img
          src={exercise.imageUrl}
          alt={`${exercise.nameAr} — ${exercise.nameEn}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A08]/80 via-transparent to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-[var(--t-surface-deep)] ${className}`}
    >
      {showDiagramFallback ? (
        <AnatomyDiagram
          view={exercise.anatomyView === 'back' ? 'back' : 'front'}
          primaryIds={exercise.anatomyHighlightIds}
          secondaryIds={exercise.anatomySecondaryIds}
          compact
        />
      ) : (
        <div className="px-3 text-center text-xs text-[var(--t-text-muted)]">{exercise.nameAr}</div>
      )}
    </div>
  );
};
