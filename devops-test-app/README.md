# DevOps Skills Testing Platform 🚀

A **simple and lightweight** web application for testing DevOps skills with an admin control panel. Built with Flask, React, and CSV file storage - **No database required!**

## ✨ Features

### For Test Takers
- 🎯 **5 Pre-loaded DevOps Tests**:
  - Docker Fundamentals
  - Kubernetes Basics
  - CI/CD Pipeline Knowledge
  - Linux System Administration
  - Git and Version Control

- ⚡ **Interactive Testing**:
  - Clean, modern UI
  - Instant results and scoring
  - Detailed answer review
  - Pass/Fail status

### For Administrators
- 🔧 **Admin Control Panel**:
  - Create new tests
  - Add questions with multiple-choice options
  - Manage all tests and questions
  - View results and analytics
  - Monitor performance

### Technical Features
- 📊 Statistics dashboard
- 🎨 Beautiful gradient UI
- 📱 Responsive design
- 🐳 Fully containerized with Docker
- 📄 **CSV file storage - Simple and portable!**
- ⚡ Lightweight and fast

## 🚀 Technology Stack

- **Frontend**: React 18, React Router, Nginx
- **Backend**: Flask (Python) with CSV storage
- **Storage**: CSV files (no database needed!)
- **Containerization**: Docker & Docker Compose

## 📦 Quick Start

### Prerequisites
- Docker (version 20.10+)
- Docker Compose (version 2.0+)

### Installation

1. **Navigate to the project**:
```bash
cd devops-test-app
```

2. **Start the application**:
```bash
./start.sh
```

Or use Docker Compose directly:
```bash
docker-compose up --build
```

3. **Access the application**:
   - **Main App**: http://localhost
   - **Admin Panel**: http://localhost/admin
   - **Backend API**: http://localhost:4000

4. **Admin Credentials** (🔐 Protected):
   - **Username**: `admin`
   - **Password**: `admin123`
   - ⚠️ **Change these in production!** See [ADMIN_GUIDE.md](ADMIN_GUIDE.md)

4. **Stop the application**:
```bash
./stop.sh
```

Or:
```bash
docker-compose down
```

## 📁 Project Structure

```
devops-test-app/
├── backend/
│   ├── app.py              # Flask API with CSV operations
│   ├── requirements.txt    # Python dependencies (minimal!)
│   ├── Dockerfile
│   └── data/               # CSV data files
│       ├── tests.csv       # Test definitions
│       ├── questions.csv   # Questions
│       ├── options.csv     # Answer options
│       ├── results.csv     # Test results
│       └── answers.csv     # User answers
├── frontend/
│   ├── src/                # React components
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml      # Simple 2-service setup
├── start.sh                # Easy start script
└── stop.sh                 # Easy stop script
```

## 📊 CSV Data Format

### tests.csv
```
id,title,description,duration_minutes,passing_score,created_at
1,Docker Fundamentals,Test your knowledge of Docker...,20,70,2025-11-11T00:00:00
```

### questions.csv
```
id,test_id,question_text,question_type,points
1,1,What is the main difference between...,multiple_choice,10
```

### options.csv
```
id,question_id,option_text,is_correct
1,1,An image is a template/blueprint...,True
```

All data is **human-readable** and **easily editable**!

## 🎯 Default Tests Included

1. **Docker Fundamentals** (5 questions, 20 min)
2. **Kubernetes Basics** (5 questions, 25 min)
3. **CI/CD Pipeline Knowledge** (5 questions, 25 min)
4. **Linux System Administration** (5 questions, 25 min)
5. **Git and Version Control** (5 questions, 20 min)

## 🔧 Usage Guide

### Taking a Test
1. Click **Tests** from homepage
2. Select a test
3. Enter your name
4. Answer questions
5. Submit and view results

### Managing Tests (Admin)
1. Go to **Admin Panel**
2. Click **Create New Test**
3. Fill in details and create
4. Click **Add Question to Test**
5. Select test, add question and options
6. Mark correct answers
7. Submit

### Viewing Results
- Admin Panel → **Results & Analytics** tab
- See all attempts, scores, and pass rates

## 📝 API Endpoints

### Tests
- `GET /api/tests` - List all tests
- `GET /api/tests/:id` - Get test details
- `POST /api/tests` - Create test
- `DELETE /api/tests/:id` - Delete test

### Questions
- `POST /api/tests/:id/questions` - Add question
- `DELETE /api/questions/:id` - Delete question

### Results
- `POST /api/tests/:id/submit` - Submit test
- `GET /api/results/:id` - Get result details
- `GET /api/results` - List all results
- `GET /api/stats` - Get statistics

## 🎨 Customization

### Add More Tests
1. Use Admin Panel, or
2. Edit `backend/data/tests.csv` directly

### Modify Questions
1. Use Admin Panel, or
2. Edit CSV files directly

### Backup Data
Simply copy the `backend/data/` directory!

```bash
cp -r backend/data/ backup-$(date +%Y%m%d)/
```

### Restore Data
```bash
cp -r backup-20250111/data/ backend/data/
```

## 🔍 Troubleshooting

### Port Already in Use
Edit `docker-compose.yml`:
```yaml
ports:
  - "8080:80"  # Change frontend port
  - "5001:5000"  # Change backend port
```

### Data Not Showing
Check CSV files are properly formatted:
```bash
cat backend/data/tests.csv
```

### Reset All Data
```bash
docker-compose down
rm -rf backend/data/*.csv
# Files will be recreated with sample data on next start
```

### View Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 💡 Advantages of CSV Storage

✅ **Simple** - No database setup required  
✅ **Portable** - Copy files anywhere  
✅ **Human-readable** - Edit with any text editor  
✅ **Lightweight** - Minimal dependencies  
✅ **Fast** - Quick startup time  
✅ **Easy backup** - Just copy the data folder  
✅ **Version control friendly** - Track changes in Git  

## 🎓 Educational Value

This project demonstrates:
- Full-stack web development
- RESTful API design
- CSV file operations
- Docker containerization
- React component architecture
- Responsive UI design
- State management

## ⚠️ Production Notes

This CSV-based approach is perfect for:
- Development and testing
- Small teams (< 50 users)
- Educational purposes
- Proof of concepts
- Local deployments

For production with many concurrent users, consider:
- Adding file locking mechanisms
- Using a proper database (PostgreSQL, MySQL)
- Implementing user authentication
- Adding data validation
- Setting up automated backups

## 📈 Scaling Up

To upgrade to a database later:
1. Export CSV data
2. Import into database
3. Update backend code (use SQLAlchemy)
4. Add database service to docker-compose

The API endpoints remain the same!

## 🛠️ Development

### Run Backend Locally
```bash
cd backend
pip install -r requirements.txt
python app.py
```

### Run Frontend Locally
```bash
cd frontend
npm install
npm start
```

## 📄 License

This project is provided as-is for educational purposes.

## 🤝 Contributing

Feel free to:
- Add more questions
- Improve the UI
- Add new features
- Fix bugs

## 📞 Support

For issues or questions:
1. Check the logs: `docker-compose logs`
2. Verify CSV file format
3. Restart containers: `./stop.sh && ./start.sh`

---

**Made simple, kept simple! 🎉**

Start testing now: `./start.sh` → http://localhost
