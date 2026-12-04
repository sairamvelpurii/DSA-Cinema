import React from 'react';

export default function RichText({ text, className = '' }) {
  if (!text) return null;
  const parts = String(text).split(/`([^`]+)`/g);
  return (
    <span className={className}>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? (
          <code
            key={idx}
            className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-800/90 border border-slate-700/70 text-teal-200 font-mono text-[0.86em]"
          >
            {part}
          </code>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </span>
  );
}
