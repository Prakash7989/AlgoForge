import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import DifficultyBadge from '../problem/DifficultyBadge';
import api from '../../services/api';

const Sidebar = ({ problems, loading, isOpen, onToggle, onRefresh }) => {
    const navigate = useNavigate();
    const { problemId } = useParams();
    const [menuOpenId, setMenuOpenId] = useState(null);

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (window.confirm('Are you sure you want to delete this problem?')) {
            try {
                await api.delete(`/problem/${id}`);
                if (Number(problemId) === id) navigate('/');
                if (onRefresh) onRefresh();
            } catch (err) {
                alert('Failed to delete problem');
            }
        }
    };

    return (
        <div className={`h-full bg-[#1a1a1a] border-r border-[#2a2a2a] flex flex-col transition-all duration-300 relative ${isOpen ? 'w-80' : 'w-16'}`}>
            <button 
                onClick={onToggle}
                className="absolute -right-3 top-20 bg-[#2a2a2a] border border-[#3a3a3a] w-6 h-6 rounded-full flex items-center justify-center text-white z-50 hover:bg-[#3a3a3a] transition-all"
                aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
            >
                {isOpen ? '«' : '»'}
            </button>

            <div className={`p-6 border-b border-[#2a2a2a] overflow-hidden whitespace-nowrap ${!isOpen && 'hidden'}`}>
                <h2 className="text-xl font-bold text-white mb-1">My Dojo</h2>
                <p className="text-xs text-slate-500 uppercase tracking-widest font-mono">Solved: 0 / {problems.length}</p>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
                {loading ? (
                    isOpen && <div className="space-y-3 p-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-16 bg-[#252525] animate-pulse rounded-xl"></div>
                        ))}
                    </div>
                ) : (
                    problems.map((p) => (
                        <div
                            key={p.id}
                            onClick={() => navigate(`/practice/${p.id}`)}
                            className={`p-4 rounded-xl cursor-pointer transition-all border flex items-center gap-3 group relative ${
                                Number(problemId) === p.id 
                                ? 'bg-[#7c3aed]/10 border-[#7c3aed] text-white shadow-lg shadow-purple-900/10' 
                                : 'bg-transparent border-transparent text-slate-400 hover:bg-[#252525] hover:text-slate-200'
                            } ${!isOpen ? 'justify-center p-2 h-12 w-12 mx-auto' : ''}`}
                            title={!isOpen ? p.title : ''}
                        >
                            <div className={`flex-1 overflow-hidden ${!isOpen && 'hidden'}`}>
                                <div className="flex items-center justify-between mb-1">
                                    <DifficultyBadge difficulty={p.difficulty} />
                                    <span className="text-[10px] font-mono opacity-50 uppercase tracking-tighter">{p.topic}</span>
                                </div>
                                <h3 className="text-sm font-bold truncate pr-6">{p.title}</h3>
                            </div>
                            
                            {/* Actions Menu */}
                            {isOpen && (
                                <div className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setMenuOpenId(menuOpenId === p.id ? null : p.id);
                                        }}
                                        className="p-1 hover:bg-[#3a3a3a] rounded"
                                    >
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
                                    </button>
                                    
                                    {menuOpenId === p.id && (
                                        <div className="absolute right-0 top-full mt-1 w-24 bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg shadow-xl z-[60] py-1">
                                            <button 
                                                onClick={(e) => handleDelete(e, p.id)}
                                                className="w-full text-left px-3 py-2 text-xs text-red-500 hover:bg-red-500/10 transition-colors"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {!isOpen && (
                                <div className={`w-2 h-2 rounded-full ${
                                    p.difficulty === 'Easy' ? 'bg-green-500' : p.difficulty === 'Medium' ? 'bg-yellow-500' : 'bg-red-500'
                                }`} />
                            )}
                        </div>
                    ))
                )}
            </div>

            <div className={`p-4 bg-[#141414] border-t border-[#2a2a2a] ${!isOpen && 'hidden'}`}>
                <button 
                    onClick={() => navigate('/')}
                    className="w-full py-3 rounded-lg bg-[#252525] text-slate-400 hover:text-white hover:bg-[#2a2a2a] transition-all flex items-center justify-center gap-2 text-sm font-medium"
                >
                    <span className="text-lg">+</span> Generate New
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
