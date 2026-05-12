import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import PracticePage from './pages/PracticePage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#0f0f0f] selection:bg-[#7c3aed]/30">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/practice/:problemId" element={<PracticePage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
