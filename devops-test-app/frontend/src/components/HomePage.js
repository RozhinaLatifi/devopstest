import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './HomePage.css';

function HomePage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats');
      setStats(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="home-page">
      <div className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">DevOps Skills Testing Platform</h1>
          <p className="hero-subtitle">
            Test your DevOps knowledge and skills with our comprehensive exam system
          </p>
          <Link to="/tests" className="btn btn-primary btn-large">
            Start Testing
          </Link>
        </div>
      </div>

      {stats && (
        <div className="stats-section">
          <div className="container">
            <h2 className="section-title">Platform Statistics</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-number">{stats.total_tests}</div>
                <div className="stat-label">Available Tests</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.total_attempts}</div>
                <div className="stat-label">Total Attempts</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.total_passed}</div>
                <div className="stat-label">Passed Tests</div>
              </div>
              <div className="stat-card">
                <div className="stat-number">{stats.pass_rate.toFixed(1)}%</div>
                <div className="stat-label">Pass Rate</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="features-section">
        <div className="container">
          <h2 className="section-title">Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📝</div>
              <h3>Comprehensive Tests</h3>
              <p>Multiple DevOps topics including Docker, Kubernetes, CI/CD, Linux, and Git</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Instant Results</h3>
              <p>Get immediate feedback with detailed score breakdowns and answer reviews</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Skill Assessment</h3>
              <p>Evaluate your DevOps knowledge and identify areas for improvement</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🔧</div>
              <h3>Admin Panel</h3>
              <p>Create and manage custom tests and questions through intuitive interface</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;

