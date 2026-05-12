import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { LanguageSelector, BOILERPLATE } from './LanguageSelector';

const CodeEditor = ({ onRun, onSubmit }) => {
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(BOILERPLATE.python);

  useEffect(() => {
    setCode(BOILERPLATE[language]);
  }, [language]);

  return (
    <div className="h-full flex flex-col bg-[#1e1e1e]">
      <LanguageSelector value={language} onChange={setLanguage} />
      
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={language === 'cpp' ? 'cpp' : language}
          theme="vs-dark"
          value={code}
          onChange={setCode}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 16 },
          }}
        />
      </div>

      <div className="p-4 border-t border-[#2a2a2a] flex items-center justify-end gap-3 bg-[#1a1a1a]">
        <button 
          onClick={() => onRun(code, language)}
          className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 font-medium border border-slate-700 hover:bg-slate-700 hover:text-white transition-all"
        >
          Run Code
        </button>
        <button 
          onClick={() => onSubmit(code, language)}
          className="px-4 py-2 rounded-lg bg-[#7c3aed] text-white font-medium hover:bg-[#6d28d9] transition-all shadow-lg shadow-purple-900/20"
        >
          Submit
        </button>
      </div>
    </div>
  );
};

export default CodeEditor;
