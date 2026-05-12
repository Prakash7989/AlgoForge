import React from 'react';
import DifficultyBadge from './DifficultyBadge';

const ProblemPanel = ({ problem, onGetHint }) => {
  if (!problem) return (
    <div className="h-full flex items-center justify-center text-slate-500">
      Select a problem to begin
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-[#1e1e1e] border-r border-[#2a2a2a] overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <DifficultyBadge difficulty={problem.difficulty} />
          <span className="text-xs font-mono text-slate-500 uppercase tracking-wider">{problem.topic}</span>
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-6">{problem.title}</h1>
        
        <div className="prose prose-invert max-w-none">
          <div 
            className="text-slate-300 leading-relaxed mb-6"
            dangerouslySetInnerHTML={{ __html: problem.description }}
          />
          
          <h3 className="text-lg font-semibold text-white mb-3">Example 1:</h3>
          <div className="bg-[#0f0f0f] p-4 rounded-lg border border-[#2a2a2a] mb-6">
            <p className="text-slate-400 font-mono text-sm"><span className="text-slate-500">Input:</span> {problem.examples?.[0]?.input}</p>
            <p className="text-slate-400 font-mono text-sm mt-1"><span className="text-slate-500">Output:</span> {problem.examples?.[0]?.output}</p>
          </div>

          <h3 className="text-lg font-semibold text-white mb-3">Constraints:</h3>
          <ul className="list-disc list-inside text-slate-400 space-y-2 mb-8">
            {problem.constraints?.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
        </div>
        
        <button 
          onClick={onGetHint}
          className="w-full py-3 px-4 rounded-lg bg-slate-800 text-slate-300 font-medium border border-slate-700 hover:bg-slate-700 hover:text-white transition-all"
        >
          💡 Get AI Hint
        </button>
      </div>
    </div>
  );
};

export default ProblemPanel;
