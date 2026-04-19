import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Launcher from './pages/Launcher';
import Admin from './pages/Admin';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Launcher />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Router>
  );
}

export default App;
