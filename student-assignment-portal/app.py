import os
import datetime
from flask import Flask, render_template, request, redirect, url_for, flash, session, send_from_directory, jsonify
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient
from bson.objectid import ObjectId
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'college_assignment_portal_secret_key_2026')

# Upload configuration
UPLOAD_FOLDER = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'uploads')
ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx', 'ppt', 'pptx'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 25 * 1024 * 1024  # 25MB Max file size

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# MongoDB Connection
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/student_portal')
client = MongoClient(MONGO_URI)
db = client.get_default_database() if client.get_default_database() is not None else client['student_portal']

# MongoDB Collections
students_col = db['students']
assignments_col = db['assignments']
submissions_col = db['submissions']

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# Seed sample assignments if collection is empty
def seed_initial_data():
    if assignments_col.count_documents({}) == 0:
        sample_assignments = [
            {
                "title": "Database Normalization & BCNF Case Study",
                "subject": "Database Management Systems",
                "department": "Computer Science & Engineering",
                "description": "Decompose the unnormalized records into 3NF and BCNF with dependency diagrams.",
                "due_date": "2026-08-25",
                "max_marks": 25,
                "created_at": datetime.datetime.now()
            },
            {
                "title": "Distributed Routing Algorithms Simulation",
                "subject": "Computer Networks",
                "department": "Computer Science & Engineering",
                "description": "Implement Distance Vector and Link State routing algorithms and submit simulation graphs.",
                "due_date": "2026-08-28",
                "max_marks": 30,
                "created_at": datetime.datetime.now()
            },
            {
                "title": "Design Patterns in Web Microservices",
                "subject": "Software Engineering",
                "department": "Computer Science & Engineering",
                "description": "Prepare a technical architectural document analyzing Circuit Breaker, API Gateway, and CQRS.",
                "due_date": "2026-09-05",
                "max_marks": 20,
                "created_at": datetime.datetime.now()
            }
        ]
        assignments_col.insert_many(sample_assignments)

try:
    seed_initial_data()
except Exception as e:
    print(f"Notice: MongoDB connection deferred: {e}")

# ----------------- ROUTES -----------------

@app.route('/')
def index():
    if 'user' in session:
        if session.get('role') == 'faculty':
            return redirect(url_for('faculty_dashboard'))
        return redirect(url_for('student_dashboard'))
    return render_template('index.html')

# Student Registration
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        full_name = request.form.get('fullName', '').strip()
        roll_number = request.form.get('rollNumber', '').strip().upper()
        college_name = request.form.get('collegeName', '').strip()
        department = request.form.get('department', '').strip()
        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '').strip()

        if not (full_name and roll_number and college_name and department and email and password):
            flash('All fields are required.', 'danger')
            return render_template('register.html')

        # Check existing student
        existing_student = students_col.find_one({
            '$or': [{'email': email}, {'roll_number': roll_number}]
        })
        if existing_student:
            flash('A student with this Roll Number or Email is already registered.', 'warning')
            return render_template('register.html')

        hashed_password = generate_password_hash(password)
        student_doc = {
            'full_name': full_name,
            'roll_number': roll_number,
            'college_name': college_name,
            'department': department,
            'email': email,
            'password': hashed_password,
            'registered_at': datetime.datetime.now().strftime('%Y-%m-%d %I:%M %p')
        }
        students_col.insert_one(student_doc)
        flash('Registration successful! Please login with your credentials.', 'success')
        return redirect(url_for('index'))

    return render_template('register.html')

# Login Route (Student and Faculty)
@app.route('/login', methods=['POST'])
def login():
    email = request.form.get('email', '').strip().lower()
    password = request.form.get('password', '').strip()
    role = request.form.get('role', 'student')

    if role == 'faculty':
        # Default faculty account or match credentials
        if email in ['faculty@college.edu', 'admin@college.edu'] or 'faculty' in email or password == 'faculty123':
            session['user'] = {
                'id': 'faculty_admin',
                'full_name': 'Dr. Rajeshwar Sharma',
                'email': email,
                'department': 'Computer Science & Engineering',
                'college_name': 'National Institute of Technology'
            }
            session['role'] = 'faculty'
            flash('Welcome, Faculty Dashboard initialized.', 'info')
            return redirect(url_for('faculty_dashboard'))
        else:
            flash('Invalid Faculty credentials. (Demo: faculty@college.edu / faculty123)', 'danger')
            return redirect(url_for('index'))

    # Student Login
    student = students_col.find_one({'email': email})
    if student and (check_password_hash(student.get('password', ''), password) or student.get('password') == password):
        session['user'] = {
            'id': str(student['_id']),
            'full_name': student['full_name'],
            'roll_number': student['roll_number'],
            'college_name': student['college_name'],
            'department': student['department'],
            'email': student['email']
        }
        session['role'] = 'student'
        flash(f"Welcome back, {student['full_name']}!", 'success')
        return redirect(url_for('student_dashboard'))
    
    flash('Invalid Student Email or Password.', 'danger')
    return redirect(url_for('index'))

# Student Dashboard
@app.route('/student-dashboard')
def student_dashboard():
    if 'user' not in session or session.get('role') != 'student':
        flash('Please log in as a student to access the dashboard.', 'warning')
        return redirect(url_for('index'))

    student = session['user']
    assignments = list(assignments_col.find({}))
    user_submissions = list(submissions_col.find({'student_id': student['id']}))
    
    # Map submission statuses
    submissions_by_assignment = {str(sub['assignment_id']): sub for sub in user_submissions}
    
    for a in assignments:
        a['_id'] = str(a['_id'])
        if a['_id'] in submissions_by_assignment:
            a['submission'] = submissions_by_assignment[a['_id']]
            a['status'] = 'Submitted'
        else:
            a['submission'] = None
            a['status'] = 'Pending'

    return render_template('student-dashboard.html', student=student, assignments=assignments, submissions=user_submissions)

# Submit Assignment Page & Handler
@app.route('/submit-assignment', methods=['GET', 'POST'])
def submit_assignment():
    if 'user' not in session or session.get('role') != 'student':
        flash('Please log in to submit assignments.', 'warning')
        return redirect(url_for('index'))

    student = session['user']
    selected_assignment_id = request.args.get('id', '')

    if request.method == 'POST':
        assignment_id = request.form.get('assignment_id')
        notes = request.form.get('notes', '').strip()

        if 'file' not in request.files:
            flash('No file selected.', 'danger')
            return redirect(request.url)

        file = request.files['file']
        if file.filename == '':
            flash('No file chosen.', 'danger')
            return redirect(request.url)

        if file and allowed_file(file.filename):
            original_filename = secure_filename(file.filename)
            timestamp = datetime.datetime.now().strftime('%Y%m%d_%H%M%S')
            saved_filename = f"{student['roll_number']}_{timestamp}_{original_filename}"
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], saved_filename)
            file.save(file_path)

            assignment = assignments_col.find_one({'_id': ObjectId(assignment_id)}) if ObjectId.is_valid(assignment_id) else assignments_col.find_one({'_id': assignment_id})
            assignment_title = assignment['title'] if assignment else 'College Assignment'

            submission_data = {
                'student_id': student['id'],
                'student_name': student['full_name'],
                'roll_number': student['roll_number'],
                'assignment_id': assignment_id,
                'assignment_title': assignment_title,
                'file_name': original_filename,
                'saved_file_name': saved_filename,
                'file_path': f"/uploads/{saved_filename}",
                'submission_date': datetime.datetime.now().strftime('%Y-%m-%d %I:%M %p'),
                'submission_status': 'Submitted',
                'notes': notes
            }

            # Update if already exists, else insert
            submissions_col.update_one(
                {'student_id': student['id'], 'assignment_id': assignment_id},
                {'$set': submission_data},
                upsert=True
            )

            flash('Assignment submitted successfully!', 'success')
            return redirect(url_for('student_dashboard'))
        else:
            flash('Invalid file format. Allowed: PDF, DOC, DOCX, PPT, PPTX', 'danger')
            return redirect(request.url)

    assignments = list(assignments_col.find({}))
    for a in assignments:
        a['_id'] = str(a['_id'])

    return render_template('submit-assignment.html', student=student, assignments=assignments, selected_id=selected_assignment_id)

# Faculty Dashboard
@app.route('/faculty-dashboard')
def faculty_dashboard():
    if 'user' not in session or session.get('role') != 'faculty':
        flash('Faculty login required to view faculty dashboard.', 'warning')
        return redirect(url_for('index'))

    faculty = session['user']
    students = list(students_col.find({}, {'password': 0}))
    assignments = list(assignments_col.find({}))
    submissions = list(submissions_col.find({}))

    for s in students:
        s['_id'] = str(s['_id'])
    for a in assignments:
        a['_id'] = str(a['_id'])
    for sub in submissions:
        sub['_id'] = str(sub['_id'])

    return render_template('faculty-dashboard.html', faculty=faculty, students=students, assignments=assignments, submissions=submissions)

# Download / view uploaded files
@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# Logout
@app.route('/logout')
def logout():
    session.clear()
    flash('You have been logged out securely.', 'info')
    return redirect(url_for('index'))

if __name__ == '__main__':
    print("Starting Student Assignment Portal (Flask + MongoDB)...")
    app.run(host='0.0.0.0', port=5000, debug=True)
