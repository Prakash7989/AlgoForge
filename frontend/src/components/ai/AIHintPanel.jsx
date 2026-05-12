import React from 'react';

const AIHintPanel = ({ hints = [] }) => {
  return (
    <div className="bg-[#1a1a1a] border-t border-[#2a2a2a] max-h-48 overflow-y-auto">
      <div className="p-4">
        <h4 className="text-xs font-bold text-[#7c3aed] uppercase tracking-widest mb-3 flex items-center gap-2">
          ✨ AI Hint
        </h4>
        <div className="space-y-3">
          {hints.length === 0 ? (
            <p className="text-slate-500 text-sm italic">No hints requested yet. Click "Get AI Hint" if you're stuck!</p>
          ) : (
            hints.map((hint, i) => (
              <div key={i} className="text-slate-300 text-sm leading-relaxed bg-[#252525] p-3 rounded-lg border border-[#333]">
                {hint}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AIHintPanel;
