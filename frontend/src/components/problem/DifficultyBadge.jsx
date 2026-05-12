import React from 'react';

const DifficultyBadge = ({ difficulty }) => {
  const colors = {
    Easy: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    Medium: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    Hard: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
  };

  return (
    <span className={`px-2 py-1 rounded text-xs font-bold border ${colors[difficulty] || colors.Medium}`}>
      {difficulty}
    </span>
  );
};

export default DifficultyBadge;
