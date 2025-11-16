import React, { useEffect, useState } from 'react';
import axios from 'axios';
import AdminLogin from './AdminLogin';
import './AdminPanel.css';

function AdminPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [tests, setTests] = useState([]);
  const [results, setResults] = useState([]);
  const [activeTab, setActiveTab] = useState('tests');
  const [showCreateTest, setShowCreateTest] = useState(false);
  const [showEditTest, setShowEditTest] = useState(false);
  const [showCreateQuestion, setShowCreateQuestion] = useState(false);
  const [showEditQuestion, setShowEditQuestion] = useState(false);
  const [selectedTestId, setSelectedTestId] = useState(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [testForm, setTestForm] = useState({
    title: '',
    description: '',
    duration_minutes: 30,
    passing_score: 70
  });

  const [questionForm, setQuestionForm] = useState({
    question_text: '',
    question_type: 'multiple_choice',
    points: 10,
    options: [
      { option_text: '', is_correct: false },
      { option_text: '', is_correct: false },
      { option_text: '', is_correct: false },
      { option_text: '', is_correct: false }
    ]
  });

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchData();
    }
  }, [activeTab, authenticated]);

  const checkAuth = async () => {
    try {
      const response = await axios.get('/api/auth/check', { withCredentials: true });
      setAuthenticated(response.data.authenticated);
    } catch (error) {
      console.error('Auth check failed:', error);
      setAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSuccess = () => {
    setAuthenticated(true);
  };

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout', {}, { withCredentials: true });
      setAuthenticated(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const testsResponse = await axios.get('/api/tests');
      setTests(testsResponse.data);
      
      if (activeTab === 'results') {
        const resultsResponse = await axios.get('/api/results');
        setResults(resultsResponse.data);
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleCreateTest = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/tests', testForm, { withCredentials: true });
      alert('Test created successfully!');
      setShowCreateTest(false);
      setTestForm({ title: '', description: '', duration_minutes: 30, passing_score: 70 });
      fetchData();
    } catch (error) {
      console.error('Error creating test:', error);
      alert('Failed to create test. Please check your login.');
    }
  };

  const handleEditTestClick = (test) => {
    setSelectedTestId(test.id);
    setTestForm({
      title: test.title,
      description: test.description,
      duration_minutes: test.duration_minutes,
      passing_score: test.passing_score
    });
    setShowEditTest(true);
    setShowCreateTest(false);
  };

  const handleUpdateTest = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/tests/${selectedTestId}`, testForm, { withCredentials: true });
      alert('Test updated successfully!');
      setShowEditTest(false);
      setSelectedTestId(null);
      setTestForm({ title: '', description: '', duration_minutes: 30, passing_score: 70 });
      fetchData();
    } catch (error) {
      console.error('Error updating test:', error);
      alert('Failed to update test');
    }
  };

  const handleDeleteTest = async (testId) => {
    if (window.confirm('Are you sure you want to delete this test? All questions will be deleted.')) {
      try {
        await axios.delete(`/api/tests/${testId}`, { withCredentials: true });
        alert('Test deleted successfully!');
        fetchData();
      } catch (error) {
        console.error('Error deleting test:', error);
        alert('Failed to delete test');
      }
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    if (!selectedTestId) {
      alert('Please select a test first');
      return;
    }

    const hasCorrectAnswer = questionForm.options.some(opt => opt.is_correct);
    if (!hasCorrectAnswer) {
      alert('Please mark at least one option as correct');
      return;
    }

    try {
      await axios.post(`/api/tests/${selectedTestId}/questions`, questionForm, { withCredentials: true });
      alert('Question added successfully!');
      setShowCreateQuestion(false);
      resetQuestionForm();
      fetchData();
    } catch (error) {
      console.error('Error creating question:', error);
      alert('Failed to create question');
    }
  };

  const handleEditQuestionClick = async (test) => {
    try {
      const response = await axios.get(`/api/tests/${test.id}`);
      const testData = response.data;
      
      if (testData.questions && testData.questions.length > 0) {
        const question = testData.questions[0]; // Edit first question as example
        setSelectedQuestionId(question.id);
        setSelectedTestId(test.id);
        setQuestionForm({
          question_text: question.question_text,
          question_type: question.question_type,
          points: question.points,
          options: question.options.map(opt => ({
            option_text: opt.option_text,
            is_correct: false // Will be set by checkbox
          }))
        });
        setShowEditQuestion(true);
      } else {
        alert('This test has no questions to edit');
      }
    } catch (error) {
      console.error('Error fetching question:', error);
      alert('Failed to load question');
    }
  };

  const handleUpdateQuestion = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/questions/${selectedQuestionId}`, questionForm, { withCredentials: true });
      alert('Question updated successfully!');
      setShowEditQuestion(false);
      setSelectedQuestionId(null);
      resetQuestionForm();
      fetchData();
    } catch (error) {
      console.error('Error updating question:', error);
      alert('Failed to update question');
    }
  };

  const resetQuestionForm = () => {
    setQuestionForm({
      question_text: '',
      question_type: 'multiple_choice',
      points: 10,
      options: [
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false },
        { option_text: '', is_correct: false }
      ]
    });
  };

  const updateQuestionOption = (index, field, value) => {
    const newOptions = [...questionForm.options];
    newOptions[index][field] = value;
    setQuestionForm({ ...questionForm, options: newOptions });
  };

  if (authLoading) {
    return <div className="loading">Loading...</div>;
  }

  if (!authenticated) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="admin-panel">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1>Admin Control Panel</h1>
            <p>Manage tests, questions, and view results</p>
          </div>
          <button onClick={handleLogout} className="btn btn-danger">
            🚪 Logout
          </button>
        </div>

        <div className="admin-tabs">
          <button 
            className={`tab-btn ${activeTab === 'tests' ? 'active' : ''}`}
            onClick={() => setActiveTab('tests')}
          >
            Tests Management
          </button>
          <button 
            className={`tab-btn ${activeTab === 'results' ? 'active' : ''}`}
            onClick={() => setActiveTab('results')}
          >
            Results & Analytics
          </button>
        </div>

        {activeTab === 'tests' && (
          <div className="tab-content">
            <div className="action-buttons">
              <button 
                className="btn btn-primary"
                onClick={() => {
                  setShowCreateTest(!showCreateTest);
                  setShowEditTest(false);
                  setShowCreateQuestion(false);
                  setShowEditQuestion(false);
                }}
              >
                {showCreateTest ? 'Cancel' : '+ Create New Test'}
              </button>
              <button 
                className="btn btn-success"
                onClick={() => {
                  setShowCreateQuestion(!showCreateQuestion);
                  setShowCreateTest(false);
                  setShowEditTest(false);
                  setShowEditQuestion(false);
                }}
              >
                {showCreateQuestion ? 'Cancel' : '+ Add Question to Test'}
              </button>
            </div>

            {showCreateTest && (
              <div className="card form-card">
                <h2>Create New Test</h2>
                <form onSubmit={handleCreateTest}>
                  <div className="form-group">
                    <label>Test Title *</label>
                    <input
                      type="text"
                      value={testForm.title}
                      onChange={(e) => setTestForm({...testForm, title: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={testForm.description}
                      onChange={(e) => setTestForm({...testForm, description: e.target.value})}
                      rows="3"
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Duration (minutes)</label>
                      <input
                        type="number"
                        value={testForm.duration_minutes}
                        onChange={(e) => setTestForm({...testForm, duration_minutes: parseInt(e.target.value)})}
                        min="1"
                      />
                    </div>
                    <div className="form-group">
                      <label>Passing Score (%)</label>
                      <input
                        type="number"
                        value={testForm.passing_score}
                        onChange={(e) => setTestForm({...testForm, passing_score: parseInt(e.target.value)})}
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>
                  <button type="submit" className="btn btn-primary">Create Test</button>
                </form>
              </div>
            )}

            {showEditTest && (
              <div className="card form-card">
                <h2>Edit Test</h2>
                <form onSubmit={handleUpdateTest}>
                  <div className="form-group">
                    <label>Test Title *</label>
                    <input
                      type="text"
                      value={testForm.title}
                      onChange={(e) => setTestForm({...testForm, title: e.target.value})}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={testForm.description}
                      onChange={(e) => setTestForm({...testForm, description: e.target.value})}
                      rows="3"
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Duration (minutes)</label>
                      <input
                        type="number"
                        value={testForm.duration_minutes}
                        onChange={(e) => setTestForm({...testForm, duration_minutes: parseInt(e.target.value)})}
                        min="1"
                      />
                    </div>
                    <div className="form-group">
                      <label>Passing Score (%)</label>
                      <input
                        type="number"
                        value={testForm.passing_score}
                        onChange={(e) => setTestForm({...testForm, passing_score: parseInt(e.target.value)})}
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>
                  <div className="form-buttons">
                    <button type="submit" className="btn btn-success">Update Test</button>
                    <button type="button" className="btn btn-secondary" onClick={() => {
                      setShowEditTest(false);
                      setTestForm({ title: '', description: '', duration_minutes: 30, passing_score: 70 });
                    }}>Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {(showCreateQuestion || showEditQuestion) && (
              <div className="card form-card">
                <h2>{showEditQuestion ? 'Edit Question' : 'Add Question to Test'}</h2>
                <form onSubmit={showEditQuestion ? handleUpdateQuestion : handleCreateQuestion}>
                  {!showEditQuestion && (
                    <div className="form-group">
                      <label>Select Test *</label>
                      <select
                        value={selectedTestId || ''}
                        onChange={(e) => setSelectedTestId(e.target.value)}
                        required
                      >
                        <option value="">Choose a test...</option>
                        {tests.map(test => (
                          <option key={test.id} value={test.id}>{test.title}</option>
                        ))}
                      </select>
                    </div>
                  )}
                  <div className="form-group">
                    <label>Question Text *</label>
                    <textarea
                      value={questionForm.question_text}
                      onChange={(e) => setQuestionForm({...questionForm, question_text: e.target.value})}
                      rows="3"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Points</label>
                    <input
                      type="number"
                      value={questionForm.points}
                      onChange={(e) => setQuestionForm({...questionForm, points: parseInt(e.target.value)})}
                      min="1"
                    />
                  </div>
                  <div className="form-group">
                    <label>Answer Options (check the correct answer)</label>
                    {questionForm.options.map((option, index) => (
                      <div key={index} className="option-input">
                        <input
                          type="checkbox"
                          checked={option.is_correct}
                          onChange={(e) => updateQuestionOption(index, 'is_correct', e.target.checked)}
                        />
                        <input
                          type="text"
                          placeholder={`Option ${index + 1}`}
                          value={option.option_text}
                          onChange={(e) => updateQuestionOption(index, 'option_text', e.target.value)}
                          required
                        />
                      </div>
                    ))}
                  </div>
                  <button type="submit" className="btn btn-success">
                    {showEditQuestion ? 'Update Question' : 'Add Question'}
                  </button>
                </form>
              </div>
            )}

            <div className="tests-list">
              <h2>Existing Tests</h2>
              {loading ? (
                <div className="loading">Loading...</div>
              ) : (
                <div className="admin-table">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Questions</th>
                        <th>Duration</th>
                        <th>Passing Score</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tests.map(test => (
                        <tr key={test.id}>
                          <td>{test.id}</td>
                          <td>{test.title}</td>
                          <td>{test.question_count}</td>
                          <td>{test.duration_minutes} min</td>
                          <td>{test.passing_score}%</td>
                          <td>
                            <div className="action-btns">
                              <button 
                                className="btn btn-sm btn-primary"
                                onClick={() => handleEditTestClick(test)}
                              >
                                Edit
                              </button>
                              <button 
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDeleteTest(test.id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="tab-content">
            <h2>Test Results & Analytics</h2>
            {loading ? (
              <div className="loading">Loading...</div>
            ) : (
              <div className="admin-table">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Test</th>
                      <th>Student</th>
                      <th>Score</th>
                      <th>Percentage</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map(result => (
                      <tr key={result.id}>
                        <td>{result.id}</td>
                        <td>{result.test_title}</td>
                        <td>{result.user_name}</td>
                        <td>{result.score}/{result.total_points}</td>
                        <td>{result.percentage.toFixed(1)}%</td>
                        <td>
                          <span className={`status-badge ${result.passed ? 'passed' : 'failed'}`}>
                            {result.passed ? 'PASSED' : 'FAILED'}
                          </span>
                        </td>
                        <td>{new Date(result.completed_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {results.length === 0 && (
                  <div className="no-data">No results found</div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
