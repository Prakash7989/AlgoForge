import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="h-16 bg-[#1a1a1a] border-b border-[#2a2a2a] flex items-center justify-between px-6 sticky top-0 z-50">
      <Link to="/" className="flex items-center gap-2">
        <div className="w-8 h-8 bg-[#7c3aed] rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-xl">A</span>
        </div>
        <span className="text-white font-bold text-xl tracking-tight">AlgoForge</span>
      </Link>
      <div className="flex items-center gap-6">
        <Link to="/" className="text-slate-400 hover:text-white transition-colors">Dashboard</Link>
        <button className="bg-[#7c3aed] text-white px-4 py-2 rounded-lg font-medium hover:bg-[#6d28d9] transition-all shadow-lg shadow-purple-900/20">
          New Problem
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
