import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './TestList.css';

function TestList() {
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      const response = await axios.get('/api/tests');
      setTests(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching tests:', error);
      setError('Failed to load tests. Please try again later.');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading tests...</div>;
  }

  if (error) {
    return <div className="container"><div className="error">{error}</div></div>;
  }

  return (
    <div className="test-list-page">
      <div className="container">
        <h1 className="page-title">Available DevOps Tests</h1>
        <p className="page-subtitle">Choose a test to begin your assessment</p>

        <div className="tests-grid">
          {tests.map((test) => (
            <div key={test.id} className="test-card">
              <div className="test-card-header">
                <h2>{test.title}</h2>
              </div>
              <div className="test-card-body">
                <p className="test-description">{test.description}</p>
                <div className="test-info">
                  <div className="info-item">
                    <span className="info-label">Questions:</span>
                    <span className="info-value">{test.question_count}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Duration:</span>
                    <span className="info-value">{test.duration_minutes} min</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Passing Score:</span>
                    <span className="info-value">{test.passing_score}%</span>
                  </div>
                </div>
              </div>
              <div className="test-card-footer">
                <Link to={`/test/${test.id}`} className="btn btn-primary">
                  Start Test
                </Link>
              </div>
            </div>
          ))}
        </div>

        {tests.length === 0 && (
          <div className="no-tests">
            <p>No tests available at the moment.</p>
            <Link to="/admin" className="btn btn-secondary">Create a Test</Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default TestList;

