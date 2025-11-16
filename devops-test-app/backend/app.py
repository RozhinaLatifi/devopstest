from flask import Flask, request, jsonify, session
from flask_cors import CORS
from datetime import datetime
import csv
import os
import json
from functools import wraps

app = Flask(__name__)
CORS(app, supports_credentials=True)
app.secret_key = os.getenv('SECRET_KEY', 'devops-test-secret-key-change-in-production')

# Admin credentials (in production, use database or environment variables)
ADMIN_USERNAME = os.getenv('ADMIN_USER', 'admin')
ADMIN_PASSWORD = os.getenv('ADMIN_PASS', 'admin123')

# Authentication decorator
def require_auth(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if not session.get('authenticated'):
            return jsonify({'error': 'Unauthorized'}), 401
        return f(*args, **kwargs)
    return decorated_function

# Data directory
DATA_DIR = '/app/data'
os.makedirs(DATA_DIR, exist_ok=True)

# CSV file paths
TESTS_FILE = os.path.join(DATA_DIR, 'tests.csv')
QUESTIONS_FILE = os.path.join(DATA_DIR, 'questions.csv')
OPTIONS_FILE = os.path.join(DATA_DIR, 'options.csv')
RESULTS_FILE = os.path.join(DATA_DIR, 'results.csv')
ANSWERS_FILE = os.path.join(DATA_DIR, 'answers.csv')

# Helper functions to read/write CSV
def read_csv(filename, fieldnames):
    if not os.path.exists(filename):
        return []
    with open(filename, 'r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        data = list(reader)
        # Filter out any rows where 'id' field equals the string 'id' (header row)
        return [row for row in data if row.get('id') != 'id' and row.get('id', '').strip() != '']

def write_csv(filename, fieldnames, data):
    with open(filename, 'w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()  # Write header row
        writer.writerows(data)

def get_next_id(filename, fieldnames):
    data = read_csv(filename, fieldnames)
    if not data:
        return 1
    return max([int(row['id']) for row in data]) + 1

# API Routes

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'DevOps Test App API is running'})

# Authentication Routes
@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')
    
    if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
        session['authenticated'] = True
        session['username'] = username
        return jsonify({'success': True, 'message': 'Login successful'})
    
    return jsonify({'success': False, 'message': 'Invalid credentials'}), 401

@app.route('/api/auth/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'success': True, 'message': 'Logged out successfully'})

@app.route('/api/auth/check', methods=['GET'])
def check_auth():
    return jsonify({
        'authenticated': session.get('authenticated', False),
        'username': session.get('username')
    })

# Test Management Routes

@app.route('/api/tests', methods=['GET'])
def get_tests():
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    questions = read_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    
    result = []
    for test in tests:
        question_count = len([q for q in questions if q['test_id'] == test['id']])
        result.append({
            'id': int(test['id']),
            'title': test['title'],
            'description': test['description'],
            'duration_minutes': int(test['duration_minutes']),
            'passing_score': int(test['passing_score']),
            'question_count': question_count
        })
    return jsonify(result)

@app.route('/api/tests/<int:test_id>', methods=['GET'])
def get_test(test_id):
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    test = next((t for t in tests if int(t['id']) == test_id), None)
    
    if not test:
        return jsonify({'error': 'Test not found'}), 404
    
    questions = read_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    options = read_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
    
    test_questions = []
    for q in questions:
        if int(q['test_id']) == test_id:
            q_options = [
                {
                    'id': int(o['id']),
                    'option_text': o['option_text']
                }
                for o in options if int(o['question_id']) == int(q['id'])
            ]
            test_questions.append({
                'id': int(q['id']),
                'question_text': q['question_text'],
                'question_type': q['question_type'],
                'points': int(q['points']),
                'options': q_options
            })
    
    return jsonify({
        'id': int(test['id']),
        'title': test['title'],
        'description': test['description'],
        'duration_minutes': int(test['duration_minutes']),
        'passing_score': int(test['passing_score']),
        'questions': test_questions
    })

@app.route('/api/tests', methods=['POST'])
@require_auth
def create_test():
    data = request.json
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    
    new_id = get_next_id(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    new_test = {
        'id': str(new_id),
        'title': data['title'],
        'description': data.get('description', ''),
        'duration_minutes': str(data.get('duration_minutes', 30)),
        'passing_score': str(data.get('passing_score', 70)),
        'created_at': datetime.utcnow().isoformat()
    }
    
    tests.append(new_test)
    write_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'], tests)
    
    return jsonify({'id': new_id, 'message': 'Test created successfully'}), 201

@app.route('/api/tests/<int:test_id>', methods=['PUT'])
@require_auth
def update_test(test_id):
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    data = request.json
    
    for test in tests:
        if int(test['id']) == test_id:
            test['title'] = data.get('title', test['title'])
            test['description'] = data.get('description', test['description'])
            test['duration_minutes'] = str(data.get('duration_minutes', test['duration_minutes']))
            test['passing_score'] = str(data.get('passing_score', test['passing_score']))
            break
    
    write_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'], tests)
    return jsonify({'message': 'Test updated successfully'})

@app.route('/api/tests/<int:test_id>', methods=['DELETE'])
@require_auth
def delete_test(test_id):
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    tests = [t for t in tests if int(t['id']) != test_id]
    write_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'], tests)
    
    # Delete associated questions
    questions = read_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    question_ids = [int(q['id']) for q in questions if int(q['test_id']) == test_id]
    questions = [q for q in questions if int(q['test_id']) != test_id]
    write_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'], questions)
    
    # Delete associated options
    options = read_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
    options = [o for o in options if int(o['question_id']) not in question_ids]
    write_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'], options)
    
    return jsonify({'message': 'Test deleted successfully'})

# Question Management Routes

@app.route('/api/tests/<int:test_id>/questions', methods=['POST'])
@require_auth
def add_question(test_id):
    data = request.json
    questions = read_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    options = read_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
    
    question_id = get_next_id(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    new_question = {
        'id': str(question_id),
        'test_id': str(test_id),
        'question_text': data['question_text'],
        'question_type': data.get('question_type', 'multiple_choice'),
        'points': str(data.get('points', 10))
    }
    
    questions.append(new_question)
    write_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'], questions)
    
    # Add options
    option_id = get_next_id(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
    for option_data in data.get('options', []):
        new_option = {
            'id': str(option_id),
            'question_id': str(question_id),
            'option_text': option_data['option_text'],
            'is_correct': str(option_data.get('is_correct', False))
        }
        options.append(new_option)
        option_id += 1
    
    write_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'], options)
    
    return jsonify({'id': question_id, 'message': 'Question added successfully'}), 201

@app.route('/api/questions/<int:question_id>', methods=['PUT'])
@require_auth
def update_question(question_id):
    questions = read_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    options = read_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
    data = request.json
    
    for question in questions:
        if int(question['id']) == question_id:
            question['question_text'] = data.get('question_text', question['question_text'])
            question['question_type'] = data.get('question_type', question['question_type'])
            question['points'] = str(data.get('points', question['points']))
            break
    
    write_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'], questions)
    
    # Update options if provided
    if 'options' in data:
        # Delete existing options for this question
        options = [o for o in options if int(o['question_id']) != question_id]
        
        # Add new options
        option_id = get_next_id(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
        for option_data in data['options']:
            new_option = {
                'id': str(option_id),
                'question_id': str(question_id),
                'option_text': option_data['option_text'],
                'is_correct': str(option_data.get('is_correct', False))
            }
            options.append(new_option)
            option_id += 1
        
        write_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'], options)
    
    return jsonify({'message': 'Question updated successfully'})

@app.route('/api/questions/<int:question_id>', methods=['DELETE'])
@require_auth
def delete_question(question_id):
    questions = read_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    questions = [q for q in questions if int(q['id']) != question_id]
    write_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'], questions)
    
    options = read_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
    options = [o for o in options if int(o['question_id']) != question_id]
    write_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'], options)
    
    return jsonify({'message': 'Question deleted successfully'})

# Test Taking and Results Routes

@app.route('/api/tests/<int:test_id>/submit', methods=['POST'])
def submit_test(test_id):
    data = request.json
    
    questions = read_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    options = read_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
    results = read_csv(RESULTS_FILE, ['id', 'test_id', 'user_name', 'score', 'total_points', 'percentage', 'passed', 'completed_at'])
    answers = read_csv(ANSWERS_FILE, ['id', 'result_id', 'question_id', 'selected_option_id', 'is_correct', 'points_earned'])
    
    # Calculate score
    total_points = 0
    earned_points = 0
    
    result_id = get_next_id(RESULTS_FILE, ['id', 'test_id', 'user_name', 'score', 'total_points', 'percentage', 'passed', 'completed_at'])
    answer_id = get_next_id(ANSWERS_FILE, ['id', 'result_id', 'question_id', 'selected_option_id', 'is_correct', 'points_earned'])
    
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    test = next((t for t in tests if int(t['id']) == test_id), None)
    passing_score = int(test['passing_score']) if test else 70
    
    for answer_data in data.get('answers', []):
        question = next((q for q in questions if int(q['id']) == answer_data['question_id']), None)
        if not question:
            continue
        
        total_points += int(question['points'])
        selected_option = next((o for o in options if int(o['id']) == answer_data.get('selected_option_id', 0)), None)
        
        is_correct = selected_option['is_correct'].lower() == 'true' if selected_option else False
        points_earned_q = int(question['points']) if is_correct else 0
        earned_points += points_earned_q
        
        new_answer = {
            'id': str(answer_id),
            'result_id': str(result_id),
            'question_id': str(answer_data['question_id']),
            'selected_option_id': str(answer_data.get('selected_option_id', '')),
            'is_correct': str(is_correct),
            'points_earned': str(points_earned_q)
        }
        answers.append(new_answer)
        answer_id += 1
    
    percentage = (earned_points / total_points * 100) if total_points > 0 else 0
    passed = percentage >= passing_score
    
    new_result = {
        'id': str(result_id),
        'test_id': str(test_id),
        'user_name': data.get('user_name', 'Anonymous'),
        'score': str(earned_points),
        'total_points': str(total_points),
        'percentage': str(percentage),
        'passed': str(passed),
        'completed_at': datetime.utcnow().isoformat()
    }
    
    results.append(new_result)
    write_csv(RESULTS_FILE, ['id', 'test_id', 'user_name', 'score', 'total_points', 'percentage', 'passed', 'completed_at'], results)
    write_csv(ANSWERS_FILE, ['id', 'result_id', 'question_id', 'selected_option_id', 'is_correct', 'points_earned'], answers)
    
    return jsonify({
        'result_id': result_id,
        'score': earned_points,
        'total_points': total_points,
        'percentage': percentage,
        'passed': passed,
        'passing_score': passing_score
    })

@app.route('/api/results/<int:result_id>', methods=['GET'])
def get_result(result_id):
    results = read_csv(RESULTS_FILE, ['id', 'test_id', 'user_name', 'score', 'total_points', 'percentage', 'passed', 'completed_at'])
    result = next((r for r in results if int(r['id']) == result_id), None)
    
    if not result:
        return jsonify({'error': 'Result not found'}), 404
    
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    test = next((t for t in tests if int(t['id']) == int(result['test_id'])), None)
    
    answers = read_csv(ANSWERS_FILE, ['id', 'result_id', 'question_id', 'selected_option_id', 'is_correct', 'points_earned'])
    questions = read_csv(QUESTIONS_FILE, ['id', 'test_id', 'question_text', 'question_type', 'points'])
    options = read_csv(OPTIONS_FILE, ['id', 'question_id', 'option_text', 'is_correct'])
    
    answer_details = []
    for answer in answers:
        if int(answer['result_id']) == result_id:
            question = next((q for q in questions if int(q['id']) == int(answer['question_id'])), None)
            selected_option = next((o for o in options if int(o['id']) == int(answer.get('selected_option_id', 0))), None) if answer.get('selected_option_id') else None
            correct_option = next((o for o in options if int(o['question_id']) == int(answer['question_id']) and o['is_correct'].lower() == 'true'), None)
            
            answer_details.append({
                'question_id': int(answer['question_id']),
                'question_text': question['question_text'] if question else '',
                'selected_option_id': int(answer['selected_option_id']) if answer.get('selected_option_id') else None,
                'selected_option_text': selected_option['option_text'] if selected_option else 'Not answered',
                'is_correct': answer['is_correct'].lower() == 'true',
                'points_earned': int(answer['points_earned']),
                'correct_answer': correct_option['option_text'] if correct_option else ''
            })
    
    return jsonify({
        'id': int(result['id']),
        'test_title': test['title'] if test else 'Unknown Test',
        'user_name': result['user_name'],
        'score': int(result['score']),
        'total_points': int(result['total_points']),
        'percentage': float(result['percentage']),
        'passed': result['passed'].lower() == 'true',
        'completed_at': result['completed_at'],
        'answers': answer_details
    })

@app.route('/api/results', methods=['GET'])
def get_all_results():
    results = read_csv(RESULTS_FILE, ['id', 'test_id', 'user_name', 'score', 'total_points', 'percentage', 'passed', 'completed_at'])
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    
    result_list = []
    for r in results:
        test = next((t for t in tests if int(t['id']) == int(r['test_id'])), None)
        result_list.append({
            'id': int(r['id']),
            'test_id': int(r['test_id']),
            'test_title': test['title'] if test else 'Unknown Test',
            'user_name': r['user_name'],
            'score': int(r['score']),
            'total_points': int(r['total_points']),
            'percentage': float(r['percentage']),
            'passed': r['passed'].lower() == 'true',
            'completed_at': r['completed_at']
        })
    
    return jsonify(sorted(result_list, key=lambda x: x['completed_at'], reverse=True))

@app.route('/api/stats', methods=['GET'])
def get_stats():
    tests = read_csv(TESTS_FILE, ['id', 'title', 'description', 'duration_minutes', 'passing_score', 'created_at'])
    results = read_csv(RESULTS_FILE, ['id', 'test_id', 'user_name', 'score', 'total_points', 'percentage', 'passed', 'completed_at'])
    
    total_tests = len(tests)
    total_attempts = len(results)
    total_passed = len([r for r in results if r['passed'].lower() == 'true'])
    
    return jsonify({
        'total_tests': total_tests,
        'total_attempts': total_attempts,
        'total_passed': total_passed,
        'pass_rate': (total_passed / total_attempts * 100) if total_attempts > 0 else 0
    })

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
