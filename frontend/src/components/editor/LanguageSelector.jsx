import React from 'react';

const BOILERPLATE = {
  python: 'def solution():\n    # Write your solution here\n    pass',
  javascript: 'function solution() {\n  // Write your solution here\n}',
  java: 'public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}',
  cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n    // Write your solution here\n    return 0;\n}',
};

const LanguageSelector = ({ value, onChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  const languages = [
    { id: 'python', name: 'Python' },
    { id: 'javascript', name: 'JavaScript' },
    { id: 'java', name: 'Java' },
    { id: 'cpp', name: 'C++' },
  ];

  const currentLang = languages.find(l => l.id === value) || languages[0];

  return (
    <div className="relative flex items-center gap-4 px-6 py-3 bg-[#1a1a1a] border-b border-[#2a2a2a] z-50">
      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em] font-bold">Language</span>
      
      <div className="relative">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 text-sm font-semibold text-white bg-[#252525] px-4 py-1.5 rounded-lg border border-[#333] hover:border-[#7c3aed] transition-all min-w-[120px] justify-between"
        >
          {currentLang.name}
          <span className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </span>
        </button>

        {isOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
            <div className="absolute top-full left-0 mt-2 w-48 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl shadow-2xl z-50 py-2 animate-in fade-in slide-in-from-top-2">
              {languages.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => {
                    onChange(lang.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between ${
                    value === lang.id ? 'text-[#7c3aed] bg-[#7c3aed]/10' : 'text-slate-400 hover:text-white hover:bg-[#252525]'
                  }`}
                >
                  {lang.name}
                  {value === lang.id && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export { BOILERPLATE, LanguageSelector };
