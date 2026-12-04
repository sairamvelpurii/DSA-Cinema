import React from 'react';

export default function PatternVariationSvg({ visualKey }) {
  return (
    <div className="rounded-xl bg-[#070B12] border border-slate-800 p-3">
      <svg viewBox="0 0 420 110" className="w-full h-24">
        {visualKey === 'opposite' && (
          <g>
            {[40, 100, 160, 220, 280, 340].map((x, i) => (
              <rect
                key={x}
                x={x}
                y="34"
                width="44"
                height="36"
                rx="6"
                fill={i === 0 ? 'rgba(20,184,166,0.2)' : i === 5 ? 'rgba(245,158,11,0.2)' : '#111827'}
                stroke={i === 0 ? '#2DD4BF' : i === 5 ? '#F59E0B' : '#334155'}
                strokeWidth="1.5"
              />
            ))}
            <text x="62" y="24" textAnchor="middle" fill="#2DD4BF" fontSize="12" fontFamily="monospace">L →</text>
            <text x="362" y="24" textAnchor="middle" fill="#F59E0B" fontSize="12" fontFamily="monospace">← R</text>
            <path d="M 88 86 L 195 86" stroke="#2DD4BF" strokeWidth="2" strokeDasharray="4 4" />
            <path d="M 338 86 L 225 86" stroke="#F59E0B" strokeWidth="2" strokeDasharray="4 4" />
            <text x="210" y="96" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">Converge toward center</text>
          </g>
        )}

        {visualKey === 'same-direction' && (
          <g>
            {[40, 100, 160, 220, 280, 340].map((x, i) => (
              <rect
                key={x}
                x={x}
                y="34"
                width="44"
                height="36"
                rx="6"
                fill={i === 1 ? 'rgba(245,158,11,0.18)' : i === 4 ? 'rgba(20,184,166,0.2)' : '#111827'}
                stroke={i === 1 ? '#F59E0B' : i === 4 ? '#2DD4BF' : '#334155'}
                strokeWidth="1.5"
              />
            ))}
            <text x="122" y="24" textAnchor="middle" fill="#F59E0B" fontSize="11" fontFamily="monospace">LAG →</text>
            <text x="302" y="24" textAnchor="middle" fill="#2DD4BF" fontSize="11" fontFamily="monospace">LEAD →</text>
            <text x="210" y="96" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">Both advance left-to-right</text>
          </g>
        )}

        {visualKey === 'fast-slow' && (
          <g>
            {[45, 115, 185, 255, 325].map((x, i) => (
              <g key={x}>
                <circle
                  cx={x}
                  cy="52"
                  r="18"
                  fill={i === 1 ? 'rgba(245,158,11,0.18)' : i === 3 ? 'rgba(20,184,166,0.2)' : '#111827'}
                  stroke={i === 1 ? '#F59E0B' : i === 3 ? '#2DD4BF' : '#334155'}
                  strokeWidth="1.5"
                />
                {i < 4 && <line x1={x + 18} y1="52" x2={x + 52} y2="52" stroke="#475569" strokeWidth="2" />}
              </g>
            ))}
            <text x="115" y="22" textAnchor="middle" fill="#F59E0B" fontSize="11" fontFamily="monospace">SLOW (+1)</text>
            <text x="255" y="22" textAnchor="middle" fill="#2DD4BF" fontSize="11" fontFamily="monospace">FAST (+2)</text>
            <text x="210" y="96" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">Midpoint & Cycle Detection</text>
          </g>
        )}

        {visualKey === 'two-arrays' && (
          <g>
            {[50, 110, 170, 230].map((x, i) => (
              <rect key={`a-${x}`} x={x} y="16" width="44" height="26" rx="5" fill={i === 1 ? 'rgba(45,212,191,0.2)' : '#111827'} stroke={i === 1 ? '#2DD4BF' : '#334155'} />
            ))}
            {[50, 110, 170, 230, 290, 350].map((x, i) => (
              <rect key={`b-${x}`} x={x} y="62" width="44" height="26" rx="5" fill={i === 2 ? 'rgba(245,158,11,0.2)' : '#111827'} stroke={i === 2 ? '#F59E0B' : '#334155'} />
            ))}
            <text x="132" y="12" textAnchor="middle" fill="#2DD4BF" fontSize="10" fontFamily="monospace">i (Array A)</text>
            <text x="192" y="104" textAnchor="middle" fill="#F59E0B" fontSize="10" fontFamily="monospace">j (Array B)</text>
          </g>
        )}

        {visualKey === 'read-write' && (
          <g>
            {[40, 100, 160, 220, 280, 340].map((x, i) => (
              <rect
                key={x}
                x={x}
                y="34"
                width="44"
                height="36"
                rx="6"
                fill={i < 2 ? 'rgba(16,185,129,0.2)' : '#111827'}
                stroke={i === 2 ? '#F59E0B' : i === 4 ? '#2DD4BF' : i < 2 ? '#10B981' : '#334155'}
                strokeWidth="1.5"
              />
            ))}
            <text x="182" y="24" textAnchor="middle" fill="#F59E0B" fontSize="11" fontFamily="monospace">WRITE</text>
            <text x="302" y="24" textAnchor="middle" fill="#2DD4BF" fontSize="11" fontFamily="monospace">READ</text>
            <text x="210" y="96" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">Clean zone grows in-place</text>
          </g>
        )}
      </svg>
    </div>
  );
}
