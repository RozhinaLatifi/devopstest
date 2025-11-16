import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './TakeTest.css';

function TakeTest() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState('');
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  
  // New states for one-by-one questions
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1); // -1 means name input
  const [showNameInput, setShowNameInput] = useState(true);

  useEffect(() => {
    fetchTest();
  }, [testId]);

  const fetchTest = async () => {
    try {
      const response = await axios.get(`/api/tests/${testId}`);
      setTest(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching test:', error);
      setError('Failed to load test. Please try again later.');
      setLoading(false);
    }
  };

  const handleStartTest = (e) => {
    e.preventDefault();
    if (!userName.trim()) {
      alert('Please enter your name');
      return;
    }
    setShowNameInput(false);
    setCurrentQuestionIndex(0);
  };

  const handleAnswerSelect = (optionId) => {
    const currentQuestion = test.questions[currentQuestionIndex];
    setAnswers({
      ...answers,
      [currentQuestion.id]: optionId
    });
  };

  const handleNext = () => {
    // Allow skipping questions without warning
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = async () => {
    // Confirm submission with summary of answered questions
    const answeredCount = Object.keys(answers).length;
    const totalQuestions = test.questions.length;
    const message = answeredCount < totalQuestions 
      ? `You have answered ${answeredCount} out of ${totalQuestions} questions. Unanswered questions will be marked as incorrect. Submit test?`
      : `Submit test with all ${totalQuestions} questions answered?`;
    
    if (!window.confirm(message)) {
      return;
    }

    setSubmitting(true);

    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, optionId]) => ({
        question_id: parseInt(questionId),
        selected_option_id: parseInt(optionId)
      }));

      const response = await axios.post(`/api/tests/${testId}/submit`, {
        user_name: userName,
        answers: formattedAnswers
      });

      navigate(`/result/${response.data.result_id}`);
    } catch (error) {
      console.error('Error submitting test:', error);
      alert('Failed to submit test. Please try again.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading test...</div>;
  }

  if (error) {
    return <div className="container"><div className="error">{error}</div></div>;
  }

  if (!test) {
    return <div className="container"><div className="error">Test not found</div></div>;
  }

  // Show name input screen
  if (showNameInput) {
    return (
      <div className="take-test-page">
        <div className="container">
          <div className="test-header-card">
            <h1>{test.title}</h1>
            <p>{test.description}</p>
            <div className="test-meta">
              <span>⏱️ Duration: {test.duration_minutes} minutes</span>
              <span>✅ Passing Score: {test.passing_score}%</span>
              <span>📝 Questions: {test.questions.length}</span>
            </div>
          </div>

          <div className="card name-input-card">
            <h2>Ready to start?</h2>
            <p>Enter your name to begin the test. Questions will appear one at a time.</p>
            <form onSubmit={handleStartTest}>
              <div className="form-group">
                <label htmlFor="userName">Your Name *</label>
                <input
                  type="text"
                  id="userName"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your name"
                  required
                  autoFocus
                />
              </div>
              <button type="submit" className="btn btn-primary btn-large">
                Start Test →
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Show current question
  const currentQuestion = test.questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === test.questions.length - 1;
  const progress = ((currentQuestionIndex + 1) / test.questions.length) * 100;

  return (
    <div className="take-test-page">
      <div className="container">
        <div className="test-progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>

        <div className="test-info-bar">
          <span className="student-name">👤 {userName}</span>
          <span className="question-counter">
            Question {currentQuestionIndex + 1} of {test.questions.length}
          </span>
        </div>

        <div className="card question-card-single">
          <div className="question-header">
            <span className="question-number">Question {currentQuestionIndex + 1}</span>
            <span className="question-points">{currentQuestion.points} points</span>
          </div>
          
          <h2 className="question-text-large">{currentQuestion.question_text}</h2>
          
          <div className="options-list">
            {currentQuestion.options.map((option) => (
              <label 
                key={option.id} 
                className={`option-label ${answers[currentQuestion.id] === option.id ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name={`question-${currentQuestion.id}`}
                  value={option.id}
                  checked={answers[currentQuestion.id] === option.id}
                  onChange={() => handleAnswerSelect(option.id)}
                />
                <span className="option-text">{option.option_text}</span>
                <span className="checkmark">✓</span>
              </label>
            ))}
          </div>

          <div className="navigation-buttons">
            <button 
              onClick={handlePrevious}
              className="btn btn-secondary"
              disabled={currentQuestionIndex === 0}
            >
              ← Previous
            </button>
            
            {!isLastQuestion ? (
              <button 
                onClick={handleNext}
                className="btn btn-primary"
              >
                Next →
              </button>
            ) : (
              <button 
                onClick={handleSubmit}
                className="btn btn-success"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Test ✓'}
              </button>
            )}
          </div>
        </div>

        <div className="answer-overview">
          <h3>Progress Overview</h3>
          <div className="answer-dots">
            {test.questions.map((q, index) => (
              <button
                key={q.id}
                className={`dot ${index === currentQuestionIndex ? 'current' : ''} ${answers[q.id] ? 'answered' : 'unanswered'}`}
                onClick={() => setCurrentQuestionIndex(index)}
                title={`Question ${index + 1}`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          <div className="answer-legend">
            <span><span className="dot-example answered"></span> Answered</span>
            <span><span className="dot-example unanswered"></span> Not Answered</span>
            <span><span className="dot-example current"></span> Current</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TakeTest;
