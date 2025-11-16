# Admin Panel Guide 🔐

## Admin Access

### Default Credentials
- **Username**: `admin`
- **Password**: `admin123`

⚠️ **Change these credentials in production!**

---

## Changing Admin Credentials

### Method 1: Environment Variables (Recommended)

Edit `docker-compose.yml`:

```yaml
backend:
  environment:
    ADMIN_USER: your_username
    ADMIN_PASS: your_secure_password
    SECRET_KEY: your-secret-key-here
```

### Method 2: Edit Backend Code

Edit `backend/app.py`:

```python
ADMIN_USERNAME = os.getenv('ADMIN_USER', 'your_username')
ADMIN_PASSWORD = os.getenv('ADMIN_PASS', 'your_password')
```

---

## Admin Panel Features

### 1. 🔐 Login
- Access: http://localhost/admin
- Enter credentials to unlock admin panel
- Session-based authentication
- Logout button in header

### 2. ✏️ Manage Tests

#### Create New Test
1. Click **"+ Create New Test"**
2. Fill in:
   - Test Title (required)
   - Description
   - Duration in minutes
   - Passing score percentage
3. Click **"Create Test"**

#### Edit Existing Test
1. Find test in table
2. Click **"Edit"** button
3. Modify fields
4. Click **"Update Test"**

#### Delete Test
1. Find test in table
2. Click **"Delete"** button
3. Confirm deletion
4. ⚠️ All questions will be deleted!

### 3. 📝 Manage Questions

#### Add Question to Test
1. Click **"+ Add Question to Test"**
2. Select target test from dropdown
3. Enter question text
4. Set point value
5. Enter 4 answer options
6. ✅ Check correct answer(s)
7. Click **"Add Question"**

#### Edit Question (Basic)
- Currently edits first question of test
- Full question management coming soon

### 4. 📊 View Results

#### Access Results
1. Click **"Results & Analytics"** tab
2. View all test attempts

#### Results Include:
- Test ID and title
- Student name
- Score and percentage
- Pass/Fail status
- Completion date

---

## Security Best Practices

### For Production:

1. **Change Default Credentials**
   ```bash
   docker-compose down
   # Edit docker-compose.yml
   docker-compose up --build
   ```

2. **Use Strong Passwords**
   - Minimum 12 characters
   - Mix of letters, numbers, symbols
   - Never use "admin" or "password"

3. **Set Custom Secret Key**
   ```yaml
   environment:
     SECRET_KEY: $(openssl rand -hex 32)
   ```

4. **Enable HTTPS**
   - Use reverse proxy (Nginx)
   - Get SSL certificate (Let's Encrypt)
   - Force HTTPS redirect

5. **Implement Rate Limiting**
   - Prevent brute force attacks
   - Limit login attempts

6. **Add IP Whitelisting** (Optional)
   - Restrict admin access to specific IPs
   - Use firewall rules

---

## Common Tasks

### Backup Tests
```bash
# Tests are stored in CSV files
cp -r backend/data/ backup/
```

### Import Tests
1. Stop application
2. Replace CSV files in `backend/data/`
3. Restart application

### Reset Admin Session
```bash
docker-compose restart backend
```

### View Logs
```bash
docker-compose logs -f backend
```

---

## API Endpoints (Protected)

All admin endpoints require authentication:

### Tests
- `POST /api/tests` - Create test
- `PUT /api/tests/:id` - Update test
- `DELETE /api/tests/:id` - Delete test

### Questions
- `POST /api/tests/:id/questions` - Add question
- `PUT /api/questions/:id` - Update question
- `DELETE /api/questions/:id` - Delete question

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/check` - Check auth status

---

## Troubleshooting

### "Unauthorized" Error
- Session expired - Login again
- Cookies disabled - Enable cookies
- Different port/domain - Check URL

### Can't Login
- Verify credentials in docker-compose.yml
- Check backend logs
- Restart backend container

### Changes Not Saving
- Check authentication status
- Verify CSV file permissions
- Check backend logs for errors

### Session Expires Too Quickly
- Backend uses Flask sessions
- Sessions persist until browser close
- Restart clears all sessions

---

## Admin Workflow Example

### Creating a Complete Test

```
1. Login to Admin Panel
   ↓
2. Create New Test
   - Title: "Python Programming Test"
   - Duration: 45 minutes
   - Passing: 70%
   ↓
3. Add Questions (repeat for each)
   - Select test
   - Enter question
   - Add 4 options
   - Mark correct answer
   - Set points
   ↓
4. Test appears in list
   ↓
5. Users can take test
   ↓
6. View results in Analytics tab
```

---

## Tips & Best Practices

### Creating Good Questions
✅ Clear and specific wording
✅ One correct answer per question
✅ Realistic scenario-based questions
✅ Consistent point values
✅ Mix difficulty levels

### Managing Tests
✅ Descriptive test titles
✅ Reasonable time limits
✅ Fair passing scores (65-75%)
✅ Regular backups
✅ Review results for improvements

### Security
✅ Change default password immediately
✅ Logout when finished
✅ Don't share credentials
✅ Monitor access logs
✅ Regular security audits

---

## Future Enhancements

Planned features:
- [ ] Bulk question import
- [ ] Question bank management
- [ ] Advanced question editing
- [ ] Test templates
- [ ] Analytics dashboard
- [ ] User management
- [ ] Role-based access

---

## Support

For issues or questions:
1. Check backend logs
2. Verify CSV file format
3. Test API endpoints
4. Check browser console

---

**Remember**: Always backup your data before making changes!

**Security First**: Change default credentials in production! 🔒

