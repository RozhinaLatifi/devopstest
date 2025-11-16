import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import HomePage from './components/HomePage';
import TestList from './components/TestList';
import TakeTest from './components/TakeTest';
import TestResult from './components/TestResult';
import AdminPanel from './components/AdminPanel';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <Link to="/" className="nav-logo">
              DevOps Test Platform
            </Link>
            <ul className="nav-menu">
              <li className="nav-item">
                <Link to="/" className="nav-link">Home</Link>
              </li>
              <li className="nav-item">
                <Link to="/tests" className="nav-link">Tests</Link>
              </li>
              <li className="nav-item">
                <Link to="/admin" className="nav-link admin-link">Admin Panel</Link>
              </li>
            </ul>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/tests" element={<TestList />} />
          <Route path="/test/:testId" element={<TakeTest />} />
          <Route path="/result/:resultId" element={<TestResult />} />
          <Route path="/admin" element={<AdminPanel />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

