import React from 'react';

interface StudioSpotlightsProps {
  mode: 'intro' | 'playing' | 'urgent' | 'victory' | 'gameover';
}

export const StudioSpotlights: React.FC<StudioSpotlightsProps> = ({ mode }) => {
  const glowColor =
    mode === 'victory'
      ? 'rgba(16, 185, 129, 0.22)'
      : mode === 'urgent' || mode === 'gameover'
      ? 'rgba(244, 63, 94, 0.22)'
      : mode === 'playing'
      ? 'rgba(59, 130, 246, 0.18)'
      : 'rgba(245, 158, 11, 0.20)';

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 75% 45% at 50% 0%, ${glowColor} 0%, rgba(3, 7, 18, 0) 70%)`,
        }}
      />
      <div
        className="absolute -top-24 left-1/4 w-96 h-96 rounded-full opacity-25 blur-3xl"
        style={{
          background: mode === 'urgent' ? 'rgba(244, 63, 94, 0.25)' : 'rgba(245, 158, 11, 0.2)',
        }}
      />
      <div
        className="absolute -top-24 right-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl"
        style={{
          background: 'rgba(59, 130, 246, 0.22)',
        }}
      />
    </div>
  );
};
