import React from 'react';
import idealLogoUrl from '../assets/ideal-logo.png';

interface IdealLogoProps {
  className?: string;
}

/**
 * The IDEAL פרויקטים logo (יעוץ · ניהול · פיקוח).
 * The image is transparent; on screen it sits on a light rounded card to stay
 * readable on the app's dark screens, and in print it sits directly on the paper.
 */
export const IdealLogo: React.FC<IdealLogoProps> = ({ className = 'h-11' }) => {
  return (
    <img
      src={idealLogoUrl}
      alt="IDEAL פרויקטים – יעוץ, ניהול, פיקוח"
      className={`w-auto rounded-lg bg-[#f7f7f7] print:bg-transparent print:rounded-none object-contain select-none ${className}`}
      draggable={false}
    />
  );
};
