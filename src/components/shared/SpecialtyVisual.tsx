import React from 'react';
import type { Specialty } from '../../types';

/**
 * Custom architectural navy & gold editorial artwork for each specialty track.
 * Designed to avoid generic stock URLs or broken images while maintaining luxury cohesion.
 */
export const SpecialtyVisual: React.FC<{
  slug: Specialty['slug'];
  code: string;
  compact?: boolean;
}> = ({ slug, code, compact = false }) => {
  const h = compact ? 'h-32' : 'h-48 sm:h-56';

  return (
    <div
      className={`relative w-full ${h} overflow-hidden bg-gradient-to-br from-[#0B192E] via-[#071120] to-[#040914] border-b border-[#C9A24B]/15`}
    >
      {/* Subtle architectural coordinate lines */}
      <svg
        className="absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 400 220"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <pattern id={`grid-${slug}`} width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#C9A24B" strokeWidth="0.4" />
          </pattern>
        </defs>
        <rect width="400" height="220" fill={`url(#grid-${slug})`} />
      </svg>

      {/* Soft gold ambient glow */}
      <div
        className="absolute -end-10 -top-10 h-44 w-44 rounded-full bg-[#C9A24B]/12 blur-3xl"
        aria-hidden="true"
      />

      {/* Domain-specific minimal gold wireframe emblem */}
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 400 220"
        fill="none"
        aria-hidden="true"
      >
        {slug === 'paramedical' && (
          <g transform="translate(200,110)">
            <circle r="72" stroke="#C9A24B" strokeOpacity="0.2" strokeWidth="1" />
            <circle r="52" stroke="#C9A24B" strokeOpacity="0.38" strokeWidth="1" strokeDasharray="4 5" />
            <path d="M-12,-34 H12 V-12 H34 V12 H12 V34 H-12 V12 H-34 V-12 H-12 Z" stroke="#DFBE6F" strokeWidth="1.8" fill="#C9A24B" fillOpacity="0.08" />
            <polyline points="-110,4 -48,4 -36,-18 -20,26 -4,-30 12,18 24,4 110,4" stroke="#DFBE6F" strokeWidth="1.4" strokeOpacity="0.7" />
          </g>
        )}
        {slug === 'juridique' && (
          <g transform="translate(200,110)">
            <line x1="-110" y1="62" x2="110" y2="62" stroke="#C9A24B" strokeOpacity="0.3" />
            <line x1="0" y1="-56" x2="0" y2="56" stroke="#DFBE6F" strokeWidth="2" />
            <line x1="-74" y1="-34" x2="74" y2="-34" stroke="#DFBE6F" strokeWidth="1.8" />
            <circle cx="0" cy="-56" r="6" stroke="#DFBE6F" strokeWidth="1.5" fill="#060D1A" />
            <path d="M-74,-34 L-96,18 Q-74,34 -52,18 Z" stroke="#C9A24B" strokeWidth="1.4" fill="#C9A24B" fillOpacity="0.09" />
            <path d="M74,-34 L52,18 Q74,34 96,18 Z" stroke="#C9A24B" strokeWidth="1.4" fill="#C9A24B" fillOpacity="0.09" />
            <rect x="-26" y="48" width="52" height="14" rx="2" stroke="#DFBE6F" strokeWidth="1.4" fill="#060D1A" />
          </g>
        )}
        {slug === 'bureautique' && (
          <g transform="translate(200,108)">
            <rect x="-92" y="-56" width="184" height="112" rx="6" stroke="#DFBE6F" strokeWidth="1.6" fill="#C9A24B" fillOpacity="0.06" />
            <line x1="-92" y1="-34" x2="92" y2="-34" stroke="#C9A24B" strokeOpacity="0.4" />
            <rect x="-74" y="-18" width="60" height="58" rx="2" stroke="#C9A24B" strokeOpacity="0.5" />
            <rect x="-2" y="-18" width="76" height="24" rx="2" stroke="#DFBE6F" strokeOpacity="0.7" />
            <rect x="-2" y="16" width="34" height="24" rx="2" stroke="#C9A24B" strokeOpacity="0.5" />
            <rect x="40" y="16" width="34" height="24" rx="2" stroke="#C9A24B" strokeOpacity="0.5" />
            <line x1="-42" y1="68" x2="42" y2="68" stroke="#DFBE6F" strokeWidth="2" />
            <line x1="0" y1="56" x2="0" y2="68" stroke="#DFBE6F" strokeWidth="2" />
          </g>
        )}
        {slug === 'media' && (
          <g transform="translate(200,110)">
            <rect x="-86" y="-52" width="172" height="104" rx="8" stroke="#C9A24B" strokeOpacity="0.4" strokeWidth="1.4" />
            <circle cx="0" cy="0" r="44" stroke="#DFBE6F" strokeWidth="1.8" fill="#C9A24B" fillOpacity="0.07" />
            <circle cx="0" cy="0" r="24" stroke="#C9A24B" strokeOpacity="0.65" strokeWidth="1.3" strokeDasharray="6 4" />
            <circle cx="0" cy="0" r="8" fill="#DFBE6F" fillOpacity="0.85" />
            <path d="M-112,-34 V-52 H-94 M112,-34 V-52 H94 M-112,34 V52 H-94 M112,34 V52 H94" stroke="#DFBE6F" strokeWidth="1.8" />
          </g>
        )}
        {slug === 'soutien' && (
          <g transform="translate(200,112)">
            <path d="M0,-46 L94,-8 L0,30 L-94,-8 Z" stroke="#DFBE6F" strokeWidth="1.7" fill="#C9A24B" fillOpacity="0.09" />
            <path d="M-56,10 V42 C-56,56 56,56 56,42 V10" stroke="#C9A24B" strokeWidth="1.5" fill="none" />
            <line x1="82" y1="-2" x2="82" y2="48" stroke="#DFBE6F" strokeWidth="1.6" />
            <circle cx="82" cy="52" r="4" fill="#DFBE6F" />
          </g>
        )}
      </svg>

      {/* Subtle architectural track code in corner */}
      <div className="absolute bottom-3 start-4 font-mono-tabular text-[11px] tracking-[0.22em] text-[#DFBE6F]/75">
        {code}
      </div>
    </div>
  );
};
