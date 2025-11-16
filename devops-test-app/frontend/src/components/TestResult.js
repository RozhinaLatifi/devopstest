import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import './TestResult.css';

function TestResult() {
  const { resultId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    try {
      const response = await axios.get(`/api/results/${resultId}`);
      setResult(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching result:', error);
      setError('Failed to load results. Please try again later.');
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading results...</div>;
  }

  if (error) {
    return <div className="container"><div className="error">{error}</div></div>;
  }

  if (!result) {
    return <div className="container"><div className="error">Result not found</div></div>;
  }

  return (
    <div className="test-result-page">
      <div className="container">
        <div className={`result-header ${result.passed ? 'passed' : 'failed'}`}>
          <div className="result-status">
            {result.passed ? '✅ Passed!' : '❌ Not Passed'}
          </div>
          <h1>{result.test_title}</h1>
          <div className="result-info">
            <div className="result-name">Student: {result.user_name}</div>
            <div className="result-date">
              Completed: {new Date(result.completed_at).toLocaleString()}
            </div>
          </div>
        </div>

        <div className="score-card">
          <div className="score-display">
            <div className="score-circle">
              <div className="score-percentage">{result.percentage.toFixed(1)}%</div>
              <div className="score-text">Your Score</div>
            </div>
            <div className="score-details">
              <div className="score-item">
                <span className="score-label">Points Earned:</span>
                <span className="score-value">{result.score} / {result.total_points}</span>
              </div>
              <div className="score-item">
                <span className="score-label">Percentage:</span>
                <span className="score-value">{result.percentage.toFixed(1)}%</span>
              </div>
              <div className="score-item">
                <span className="score-label">Status:</span>
                <span className={`score-value ${result.passed ? 'pass' : 'fail'}`}>
                  {result.passed ? 'PASSED' : 'FAILED'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="answers-section">
          <h2>Answer Review</h2>
          {result.answers.map((answer, index) => (
            <div key={answer.question_id} className={`answer-card ${answer.is_correct ? 'correct' : 'incorrect'}`}>
              <div className="answer-header">
                <span className="answer-number">Question {index + 1}</span>
                <span className={`answer-badge ${answer.is_correct ? 'correct' : 'incorrect'}`}>
                  {answer.is_correct ? '✓ Correct' : '✗ Incorrect'}
                </span>
              </div>
              <div className="answer-question">{answer.question_text}</div>
              <div className="answer-details">
                <div className="answer-row">
                  <strong>Your Answer:</strong>
                  <span className={answer.is_correct ? 'correct-text' : 'incorrect-text'}>
                    {answer.selected_option_text || 'Not answered'}
                  </span>
                </div>
                {!answer.is_correct && (
                  <div className="answer-row">
                    <strong>Correct Answer:</strong>
                    <span className="correct-text">{answer.correct_answer}</span>
                  </div>
                )}
                <div className="answer-row">
                  <strong>Points:</strong>
                  <span>{answer.points_earned} points</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="result-actions">
          <Link to="/tests" className="btn btn-primary">Take Another Test</Link>
          <Link to="/" className="btn btn-secondary">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}

export default TestResult;

