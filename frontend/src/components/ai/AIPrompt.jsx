import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const AIPrompt = () => {
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!prompt.trim()) return;

        setLoading(true);
        try {
            const response = await api.post('/problem/generate', { prompt });
            navigate(`/practice/${response.data.id}`);
        } catch (err) {
            console.error('Generation failed:', err);
            alert('Failed to generate problem. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto mt-12 bg-[#1e1e1e] p-1 rounded-2xl border border-[#2a2a2a] shadow-2xl">
            <form onSubmit={handleSubmit} className="flex items-center gap-2 p-2">
                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="Type 'give me a question on trees'..."
                        disabled={loading}
                        className="w-full bg-transparent text-white px-4 py-3 outline-none placeholder:text-slate-500 font-medium"
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading || !prompt.trim()}
                    className={`px-6 py-3 rounded-xl font-bold transition-all ${
                        loading 
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-[#7c3aed] to-[#a855f7] text-white hover:opacity-90 active:scale-95'
                    }`}
                >
                    {loading ? (
                        <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Generating...
                        </div>
                    ) : (
                        'Generate with AI'
                    )}
                </button>
            </form>
            <div className="px-6 py-3 border-t border-[#2a2a2a]/50 flex gap-4 text-xs font-medium">
                <span className="text-slate-500">Try:</span>
                <button 
                   type="button" 
                   onClick={() => setPrompt('Hard Dynamic Programming problem')}
                   className="text-[#7c3aed] hover:underline"
                >
                    Hard DP
                </button>
                <button 
                   type="button"
                   onClick={() => setPrompt('Easy question on Linked Lists')}
                   className="text-[#7c3aed] hover:underline"
                >
                    LinkedLists
                </button>
                <button 
                   type="button"
                   onClick={() => setPrompt('Graph traversal for beginners')}
                   className="text-[#7c3aed] hover:underline"
                >
                    Graphs
                </button>
            </div>
        </div>
    );
};

export default AIPrompt;
