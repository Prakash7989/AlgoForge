import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import DifficultyBadge from '../components/problem/DifficultyBadge';
import AIPrompt from '../components/ai/AIPrompt';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';

const Home = () => {
  const navigate = useNavigate();
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const response = await api.get('/problems');
      setProblems(response.data);
    } catch (err) {
      console.error('Failed to fetch problems');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const response = await api.post('/problem/generate', {
        topic: 'Array',
        difficulty: 'Medium'
      });
      setProblems([response.data, ...problems]);
    } catch (err) {
      alert('Generation failed (Backend not running)');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-[#0f0f0f]">
      <Navbar />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar 
            problems={problems} 
            loading={loading} 
            isOpen={isSidebarOpen} 
            onToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
            onRefresh={fetchProblems}
        />
        
        <div className="flex-1 overflow-y-auto p-12">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col items-center justify-center text-center mb-16">
              <h1 className="text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-white to-slate-500 bg-clip-text text-transparent">
                Master the Algorithms
              </h1>
              <p className="text-xl text-slate-400 max-w-2xl mx-auto">
                Generate custom DSA challenges using AI. Type a topic and start practicing instantly.
              </p>
              <AIPrompt />
            </div>

            <h2 className="text-2xl font-bold mb-8 text-white">Recent Challenges</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
              {problems.map((problem) => (
                <div 
                  key={problem.id}
                  className="bg-[#1a1a1a] border border-[#2a2a2a] p-6 rounded-2xl hover:border-[#7c3aed]/50 transition-all group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <DifficultyBadge difficulty={problem.difficulty} />
                    <span className="text-[10px] font-mono text-slate-600 uppercase tracking-widest">{problem.topic}</span>
                  </div>
                  <h3 className="text-xl font-bold mb-6 group-hover:text-[#7c3aed] transition-colors">{problem.title}</h3>
                  <button 
                    onClick={() => navigate(`/practice/${problem.id}`)}
                    className="w-full py-3 rounded-lg bg-slate-800 text-slate-300 font-bold hover:bg-[#7c3aed] hover:text-white transition-all"
                  >
                    Solve Challenge
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
