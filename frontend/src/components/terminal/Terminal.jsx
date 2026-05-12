import React, { useEffect, useRef } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

const Terminal = ({ output = [], status = 'idle', onClear }) => {
  const terminalRef = useRef(null);
  const xtermRef = useRef(null);
  const fitAddonRef = useRef(null);

  useEffect(() => {
    if (!terminalRef.current) return;

    xtermRef.current = new XTerm({
      theme: {
        background: '#0f0f0f',
        foreground: '#d1d5db',
        cursor: '#7c3aed',
      },
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 13,
      lineHeight: 1.2,
      cursorBlink: true,
      convertEol: true,
    });

    fitAddonRef.get = new FitAddon();
    xtermRef.current.loadAddon(fitAddonRef.get);
    xtermRef.current.open(terminalRef.current);
    fitAddonRef.get.fit();

    xtermRef.current.writeln('\x1b[38;5;99mAlgoForge Terminal v1.0.0\x1b[0m');
    xtermRef.current.writeln('Waiting for output...');

    window.addEventListener('resize', () => fitAddonRef.get.fit());

    return () => {
      xtermRef.current?.dispose();
      window.removeEventListener('resize', () => fitAddonRef.get.fit());
    };
  }, []);

  useEffect(() => {
    if (xtermRef.current && output.length > 0) {
      const lastLine = output[output.length - 1];
      xtermRef.current.writeln(lastLine);
    }
  }, [output]);

  useEffect(() => {
    if (xtermRef.current) {
      if (status === 'running') {
        xtermRef.current.writeln('\x1b[33m[Running...]\x1b[0m');
      } else if (status === 'passed') {
        xtermRef.current.writeln('\x1b[32m[Test Cases Passed!]\x1b[0m');
      } else if (status === 'failed') {
        xtermRef.current.writeln('\x1b[31m[Test Cases Failed]\x1b[0m');
      }
    }
  }, [status]);

  const handleClear = () => {
    xtermRef.current?.clear();
    onClear?.();
  };

  return (
    <div className="h-full flex flex-col bg-[#0f0f0f]">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#2a2a2a] bg-[#1a1a1a]">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#7c3aed] animate-pulse"></span>
          <span className="text-xs font-mono text-slate-400 uppercase tracking-widest">Output Console</span>
        </div>
        <button 
          onClick={handleClear}
          className="text-[10px] font-mono text-slate-500 hover:text-slate-300 uppercase tracking-tighter transition-colors"
        >
          Clear Terminal
        </button>
      </div>
      <div className="flex-1 p-2 overflow-hidden" ref={terminalRef}></div>
    </div>
  );
};

export default Terminal;
