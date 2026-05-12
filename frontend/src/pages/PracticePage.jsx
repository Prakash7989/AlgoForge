import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import ProblemPanel from '../components/problem/ProblemPanel';
import CodeEditor from '../components/editor/CodeEditor';
import Terminal from '../components/terminal/Terminal';
import AIHintPanel from '../components/ai/AIHintPanel';
import { useSocket } from '../hooks/useSocket';
import { useCodeExecution } from '../hooks/useCodeExecution';
import api from '../services/api';

const PracticePage = () => {
  const { problemId } = useParams();
  const [problem, setProblem] = useState(null);
  const [problems, setProblems] = useState([]);
  const [hints, setHints] = useState([]);
  const [sidebarLoading, setSidebarLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { status, output, clearTerminal } = useSocket(problemId);
  const { executeCode, submitCode, loading } = useCodeExecution();

  const fetchProblemData = async () => {
    try {
      const response = await api.get(`/problem/${problemId}`);
      setProblem(response.data);
    } catch (err) {
      console.error('Failed to fetch problem');
    }
  };

  const fetchAllProblems = async () => {
      setSidebarLoading(true);
      try {
          const response = await api.get('/problems');
          setProblems(response.data);
      } catch (err) {
          console.error('Failed to fetch problems for sidebar');
      } finally {
          setSidebarLoading(false);
      }
  };

  useEffect(() => {
    fetchProblemData();
    fetchAllProblems();
  }, [problemId]);

  const handleGetHint = async () => {
    try {
        setHints(prev => [...prev, ""]); // Add empty placeholder for the new hint
        const response = await fetch(`http://localhost:5000/api/problem/${problemId}/hint`, {
            method: 'POST'
        });

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n');
            
            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') break;
                    
                    try {
                        const parsed = JSON.parse(data);
                        setHints(prev => {
                            const newHints = [...prev];
                            newHints[newHints.length - 1] += parsed.text;
                            return newHints;
                        });
                    } catch (e) {
                        // Not partial JSON
                    }
                }
            }
        }
    } catch (err) {
        setHints((prev) => [...prev, "AI Hint service encountered an issue."]);
    }
  };

  const handleRun = async (code, language) => {
    try {
      await executeCode(code, language, problemId);
    } catch (err) {
      console.error('Run failed');
    }
  };

  const handleSubmit = async (code, language) => {
    try {
      await submitCode(code, language, problemId);
    } catch (err) {
      console.error('Submit failed');
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#0f0f0f]">
      <Navbar />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar 
            problems={problems} 
            loading={sidebarLoading} 
            isOpen={isSidebarOpen} 
            onToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
            onRefresh={fetchAllProblems}
        />
        
        <div className="flex-1 flex overflow-hidden relative">
        {/* Left Panel: Problem */}
        <div className="w-[35%] min-w-[300px]">
          <div className="h-full flex flex-col">
            <div className="flex-1 min-h-0">
              <ProblemPanel problem={problem} onGetHint={handleGetHint} />
            </div>
            <AIHintPanel hints={hints} />
          </div>
        </div>

        {/* Center Panel: Editor */}
        <div className="flex-1 border-r border-[#2a2a2a]">
          <CodeEditor onRun={handleRun} onSubmit={handleSubmit} />
        </div>

        {/* Right Panel: Terminal */}
        <div className="w-[30%] min-w-[250px]">
          <Terminal output={output} status={status} onClear={clearTerminal} />
        </div>
        </div>
      </div>

      {loading && (
        <div className="fixed bottom-4 right-4 bg-[#7c3aed] text-white px-4 py-2 rounded-lg shadow-2xl animate-bounce text-sm font-medium">
          Processing...
        </div>
      )}
    </div>
  );
};

export default PracticePage;
