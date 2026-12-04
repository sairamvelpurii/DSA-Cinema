import React from 'react';
import { Film, Sparkles } from 'lucide-react';

const PALETTES = {
  real_scene: { bg1: '#0A1322', bg2: '#1A1328', accent: '#F59E0B', secondary: '#2DD4BF' },
  fictional_inspired: { bg1: '#081520', bg2: '#13242E', accent: '#2DD4BF', secondary: '#F59E0B' },
  original_fictional: { bg1: '#12101F', bg2: '#1D1830', accent: '#38BDF8', secondary: '#FBBF24' },
};

export default function SceneArtwork({
  visualCue,
  movieTitle,
  sceneTitle,
  sceneType = 'fictional_inspired',
  compact = false,
}) {
  const pal = PALETTES[sceneType] || PALETTES.fictional_inspired;
  const safeId = (visualCue || movieTitle || 'scene').replace(/[^a-z0-9]/gi, '-');

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-700/60 bg-[#070B12] ${
        compact ? 'h-40' : 'h-56 sm:h-64'
      }`}
    >
      <svg
        viewBox="0 0 800 300"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`Original scene-inspired illustration for ${movieTitle || 'Original Scenario'}`}
      >
        <defs>
          <linearGradient id={`g-${safeId}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={pal.bg1} />
            <stop offset="100%" stopColor={pal.bg2} />
          </linearGradient>
          <radialGradient id={`r-${safeId}`} cx="50%" cy="40%" r="58%">
            <stop offset="0%" stopColor={pal.accent} stopOpacity="0.24" />
            <stop offset="70%" stopColor={pal.secondary} stopOpacity="0.06" />
            <stop offset="100%" stopColor="#070A10" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="800" height="300" fill={`url(#g-${safeId})`} />
        <rect width="800" height="300" fill={`url(#r-${safeId})`} />
        <line x1="0" y1="24" x2="800" y2="24" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        <line x1="0" y1="276" x2="800" y2="276" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

        {/* Stylized Cinema Spotlight & Vector Nodes */}
        <circle cx="190" cy="145" r="46" fill="none" stroke={pal.secondary} strokeWidth="2" strokeDasharray="6 6" />
        <circle cx="400" cy="145" r="56" fill="rgba(245,158,11,0.08)" stroke={pal.accent} strokeWidth="2.5" />
        <circle cx="610" cy="145" r="46" fill="none" stroke={pal.secondary} strokeWidth="2" strokeDasharray="6 6" />
        <line x1="236" y1="145" x2="344" y2="145" stroke={pal.secondary} strokeWidth="2.5" />
        <line x1="456" y1="145" x2="564" y2="145" stroke={pal.accent} strokeWidth="2.5" />
        <circle cx="190" cy="145" r="10" fill={pal.secondary} />
        <circle cx="400" cy="145" r="12" fill={pal.accent} />
        <circle cx="610" cy="145" r="10" fill={pal.secondary} />
      </svg>

      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-950/85 border border-amber-500/40 text-amber-300 backdrop-blur">
          <Film className="w-3 h-3" />
          {sceneType === 'real_scene'
            ? 'Verified Film Scene Anchor'
            : sceneType === 'fictional_inspired'
            ? 'Fictional Movie-Inspired Scenario'
            : 'Original Fictional Scenario'}
        </span>
        <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono bg-slate-950/80 border border-slate-700/70 text-slate-300 backdrop-blur">
          <Sparkles className="w-2.5 h-2.5 text-teal-400" />
          Original Non-Official Illustration
        </span>
      </div>

      <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#070A10] via-[#070A10]/85 to-transparent px-4 py-3">
        <p className="text-[11px] font-mono uppercase tracking-wider text-teal-300/90">
          {movieTitle || 'Original Cinema Scenario'}
        </p>
        <p className="text-sm sm:text-base font-display font-semibold text-white line-clamp-1">
          {sceneTitle}
        </p>
      </div>
    </div>
  );
}
