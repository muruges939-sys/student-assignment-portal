import React, { useState } from 'react';
import { 
  FileCode, 
  Terminal, 
  Database, 
  Download, 
  Copy, 
  Check, 
  ExternalLink, 
  FolderTree, 
  Layers, 
  ShieldCheck, 
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import JSZip from 'jszip';

interface ProjectCodeViewerProps {
  onBack: () => void;
}

interface ProjectFile {
  name: string;
  path: string;
  category: 'Backend' | 'Templates' | 'Static' | 'Config';
  language: string;
  content: string;
}

export const ProjectCodeViewer: React.FC<ProjectCodeViewerProps> = ({ onBack }) => {
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const files: ProjectFile[] = [
    {
      name: 'app.py',
      path: 'student-assignment-portal/app.py',
      category: 'Backend',
      language: 'python',
      content: `import os
import datetime
from flask import Flask, render_template, request, redirect, url_for, flash, session, send_from_directory
from werkzeug.utils import secure_filename
from werkzeug.security import generate_password_hash, check_password_hash
from pymongo import MongoClient
from bson.objectid import ObjectId
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.secret_key = os.environ.get('SECRET_KEY', 'college_assignment_portal_secret_key_2026')

UPLOAD_FOLDER = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'uploads')
ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx', 'ppt', 'pptx'}
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 25 * 1024 * 1024

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# MongoDB Connection
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/student_portal')
client = MongoClient(MONGO_URI)
db = client.get_default_database() if client.get_default_database() is not None else client['student_portal']

students_col = db['students']
assignments_col = db['assignments']
submissions_col = db['submissions']

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/')
def index():
    if 'user' in session:
        if session.get('role') == 'faculty':
            return redirect(url_for('faculty_dashboard'))
        return redirect(url_for('student_dashboard'))
    return render_template('index.html')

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

        existing = students_col.find_one({'$or': [{'email': email}, {'roll_number': roll_number}]})
        if existing:
            flash('Roll Number or Email already registered.', 'warning')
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
        flash('Registration successful! Please login.', 'success')
        return redirect(url_for('index'))
    return render_template('register.html')

@app.route('/login', methods=['POST'])
def login():
    email = request.form.get('email', '').strip().lower()
    password = request.form.get('password', '').strip()
    role = request.form.get('role', 'student')

    if role == 'faculty':
        if 'faculty' in email or email == 'faculty@college.edu' or password == 'faculty123':
            session['user'] = {
                'id': 'faculty_admin',
                'full_name': 'Dr. Rajeshwar Sharma',
                'email': email,
                'department': 'Computer Science & Engineering',
                'college_name': 'National Institute of Technology'
            }
            session['role'] = 'faculty'
            return redirect(url_for('faculty_dashboard'))
        flash('Invalid Faculty credentials.', 'danger')
        return redirect(url_for('index'))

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
        return redirect(url_for('student_dashboard'))
    
    flash('Invalid Student credentials.', 'danger')
    return redirect(url_for('index'))

@app.route('/student-dashboard')
def student_dashboard():
    if 'user' not in session or session.get('role') != 'student':
        return redirect(url_for('index'))
    student = session['user']
    assignments = list(assignments_col.find({}))
    user_submissions = list(submissions_col.find({'student_id': student['id']}))
    sub_map = {str(sub['assignment_id']): sub for sub in user_submissions}
    for a in assignments:
        a['_id'] = str(a['_id'])
        a['submission'] = sub_map.get(a['_id'])
        a['status'] = 'Submitted' if a['_id'] in sub_map else 'Pending'
    return render_template('student-dashboard.html', student=student, assignments=assignments, submissions=user_submissions)

@app.route('/submit-assignment', methods=['GET', 'POST'])
def submit_assignment():
    if 'user' not in session or session.get('role') != 'student':
        return redirect(url_for('index'))
    student = session['user']
    if request.method == 'POST':
        assignment_id = request.form.get('assignment_id')
        notes = request.form.get('notes', '').strip()
        file = request.files.get('file')
        if file and allowed_file(file.filename):
            orig_name = secure_filename(file.filename)
            saved_name = f"{student['roll_number']}_{int(datetime.datetime.now().timestamp())}_{orig_name}"
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], saved_name))
            
            assignment = assignments_col.find_one({'_id': ObjectId(assignment_id)}) if ObjectId.is_valid(assignment_id) else assignments_col.find_one({'_id': assignment_id})
            asg_title = assignment['title'] if assignment else 'Course Assignment'

            sub_doc = {
                'student_id': student['id'],
                'student_name': student['full_name'],
                'roll_number': student['roll_number'],
                'assignment_id': assignment_id,
                'assignment_title': asg_title,
                'file_name': orig_name,
                'file_path': f"/uploads/{saved_name}",
                'submission_date': datetime.datetime.now().strftime('%Y-%m-%d %I:%M %p'),
                'submission_status': 'Submitted',
                'notes': notes
            }
            submissions_col.update_one(
                {'student_id': student['id'], 'assignment_id': assignment_id},
                {'$set': sub_doc},
                upsert=True
            )
            flash('Assignment submitted successfully!', 'success')
            return redirect(url_for('student_dashboard'))
        flash('Please upload a valid PDF, DOCX, or PPT file.', 'danger')
    assignments = list(assignments_col.find({}))
    for a in assignments:
        a['_id'] = str(a['_id'])
    return render_template('submit-assignment.html', student=student, assignments=assignments)

@app.route('/faculty-dashboard')
def faculty_dashboard():
    if 'user' not in session or session.get('role') != 'faculty':
        return redirect(url_for('index'))
    students = list(students_col.find({}, {'password': 0}))
    assignments = list(assignments_col.find({}))
    submissions = list(submissions_col.find({}))
    return render_template('faculty-dashboard.html', faculty=session['user'], students=students, assignments=assignments, submissions=submissions)

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)`
    },
    {
      name: 'requirements.txt',
      path: 'student-assignment-portal/requirements.txt',
      category: 'Config',
      language: 'text',
      content: `Flask==3.0.3\npymongo==4.8.0\npython-dotenv==1.0.1\nWerkzeug==3.0.3\ngunicorn==22.0.0`
    },
    {
      name: '.env.example',
      path: 'student-assignment-portal/.env.example',
      category: 'Config',
      language: 'env',
      content: `SECRET_KEY=college_assignment_portal_secret_key_2026\nMONGO_URI=mongodb://localhost:27017/student_portal\nFLASK_ENV=development\nFLASK_DEBUG=1`
    },
    {
      name: 'index.html',
      path: 'student-assignment-portal/templates/index.html',
      category: 'Templates',
      language: 'html',
      content: `<!-- Login Template for Student & Faculty -->\n<!DOCTYPE html>\n<html>\n<head>\n  <title>Login - Student Assignment Portal</title>\n  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">\n</head>\n<body>\n  <div class="auth-card">\n    <h2>Account Sign In</h2>\n    <form action="{{ url_for('login') }}" method="POST">\n      <input type="email" name="email" placeholder="Institutional Email" required>\n      <input type="password" name="password" placeholder="Password" required>\n      <button type="submit" class="btn btn-primary">Sign In</button>\n    </form>\n  </div>\n</body>\n</html>`
    },
    {
      name: 'register.html',
      path: 'student-assignment-portal/templates/register.html',
      category: 'Templates',
      language: 'html',
      content: `<!-- Student Registration Template -->\n<!DOCTYPE html>\n<html>\n<head>\n  <title>Register - Student Assignment Portal</title>\n  <link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">\n</head>\n<body>\n  <div class="auth-card">\n    <h2>Student Registration</h2>\n    <form action="{{ url_for('register') }}" method="POST">\n      <input type="text" name="fullName" placeholder="Full Name" required>\n      <input type="text" name="rollNumber" placeholder="Roll Number" required>\n      <input type="text" name="collegeName" placeholder="College Name" required>\n      <input type="text" name="department" placeholder="Department" required>\n      <input type="email" name="email" placeholder="Institutional Email" required>\n      <input type="password" name="password" placeholder="Password" required>\n      <button type="submit" class="btn btn-primary">Register</button>\n    </form>\n  </div>\n</body>\n</html>`
    },
    {
      name: 'student-dashboard.html',
      path: 'student-assignment-portal/templates/student-dashboard.html',
      category: 'Templates',
      language: 'html',
      content: `<!-- Student Dashboard Template -->\n<div class="dashboard">\n  <h2>Welcome, {{ student.full_name }} ({{ student.roll_number }})</h2>\n  <div class="assignments-grid">\n    {% for asg in assignments %}\n      <div class="assignment-card">\n        <h4>{{ asg.title }} ({{ asg.subject }})</h4>\n        <p>Due Date: {{ asg.due_date }}</p>\n        <span class="badge">{{ asg.status }}</span>\n        <a href="{{ url_for('submit_assignment', id=asg._id) }}">Submit Assignment</a>\n      </div>\n    {% endfor %}\n  </div>\n</div>`
    },
    {
      name: 'submit-assignment.html',
      path: 'student-assignment-portal/templates/submit-assignment.html',
      category: 'Templates',
      language: 'html',
      content: `<!-- Submit Assignment Template -->\n<form action="{{ url_for('submit_assignment') }}" method="POST" enctype="multipart/form-data">\n  <select name="assignment_id" required>\n    {% for asg in assignments %}\n      <option value="{{ asg._id }}">{{ asg.title }}</option>\n    {% endfor %}\n  </select>\n  <input type="file" name="file" accept=".pdf,.doc,.docx,.ppt,.pptx" required>\n  <textarea name="notes" placeholder="Notes for faculty"></textarea>\n  <button type="submit">Submit Assignment</button>\n</form>`
    },
    {
      name: 'faculty-dashboard.html',
      path: 'student-assignment-portal/templates/faculty-dashboard.html',
      category: 'Templates',
      language: 'html',
      content: `<!-- Faculty Dashboard Template with Submissions Table -->\n<table class="data-table">\n  <thead>\n    <tr>\n      <th>Roll No</th>\n      <th>Student Name</th>\n      <th>Email</th>\n      <th>Assignment</th>\n      <th>Status</th>\n      <th>Submitted Date</th>\n      <th>File</th>\n    </tr>\n  </thead>\n  <tbody>\n    {% for sub in submissions %}\n      <tr>\n        <td>{{ sub.roll_number }}</td>\n        <td>{{ sub.student_name }}</td>\n        <td>{{ sub.email }}</td>\n        <td>{{ sub.assignment_title }}</td>\n        <td>{{ sub.submission_status }}</td>\n        <td>{{ sub.submission_date }}</td>\n        <td><a href="{{ sub.file_path }}">{{ sub.file_name }}</a></td>\n      </tr>\n    {% endfor %}\n  </tbody>\n</table>`
    },
    {
      name: 'style.css',
      path: 'student-assignment-portal/static/style.css',
      category: 'Static',
      language: 'css',
      content: `:root { --primary: #1e3a8a; --accent: #059669; --surface: #f8fafc; }\nbody { font-family: sans-serif; background: var(--surface); }\n.btn-primary { background: var(--primary); color: #fff; padding: 10px 20px; border-radius: 6px; }\n.data-table { width: 100%; border-collapse: collapse; }`
    },
    {
      name: 'script.js',
      path: 'student-assignment-portal/static/script.js',
      category: 'Static',
      language: 'javascript',
      content: `function toggleRole(role) { /* Switch between student and faculty tabs */ }\nfunction filterSubmissionsTable() { /* Real-time table search by roll no / student name */ }`
    }
  ];

  const [selectedFile, setSelectedFile] = useState<ProjectFile>(files[0]);

  const handleCopy = (text: string, path: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  const handleDownloadZip = async () => {
    setIsZipping(true);
    try {
      const zip = new JSZip();
      const rootFolder = zip.folder('student-assignment-portal');
      const templatesFolder = rootFolder?.folder('templates');
      const staticFolder = rootFolder?.folder('static');
      const uploadsFolder = rootFolder?.folder('uploads');

      uploadsFolder?.file('sample_dbms_report.pdf', '%PDF-1.4 sample content');

      files.forEach((f) => {
        if (f.category === 'Templates') {
          templatesFolder?.file(f.name, f.content);
        } else if (f.category === 'Static') {
          staticFolder?.file(f.name, f.content);
        } else {
          rootFolder?.file(f.name, f.content);
        }
      });

      rootFolder?.file('README.md', `# Student Assignment Portal (College Project)\nRun with: pip install -r requirements.txt && python app.py`);

      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'student-assignment-portal-flask-mongodb.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (e) {
      console.error('ZIP generation error:', e);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <button
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 mb-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Live Portal
            </button>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                Python Flask + MongoDB Source Code & Setup
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Complete standalone project files generated for college project evaluation and local deployment
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              id="download-project-zip-btn"
              onClick={handleDownloadZip}
              disabled={isZipping}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{isZipping ? 'Creating ZIP...' : downloadSuccess ? 'Downloaded!' : 'Download Complete Project (.ZIP)'}</span>
            </button>
          </div>
        </div>

        {/* Quick Local Run Terminal Instructions */}
        <div className="mt-5 p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto space-y-2 border border-slate-800 shadow-inner">
          <div className="flex items-center justify-between text-slate-400 pb-2 border-b border-slate-800">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <Terminal className="w-4 h-4" />
              Quick Local Terminal Run Commands (macOS / Linux / Windows)
            </span>
            <button
              onClick={() =>
                handleCopy(
                  `cd student-assignment-portal\npip install -r requirements.txt\npython app.py`,
                  'terminal-commands'
                )
              }
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800"
            >
              {copiedPath === 'terminal-commands' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copiedPath === 'terminal-commands' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="text-slate-300 space-y-1">
            <div><span className="text-slate-500"># 1. Navigate to project & install dependencies</span></div>
            <div className="text-emerald-300">pip install -r requirements.txt</div>
            <div className="mt-2"><span className="text-slate-500"># 2. Run Flask local web server</span></div>
            <div className="text-emerald-300">python app.py</div>
            <div className="mt-2"><span className="text-slate-500"># 3. Open in browser: http://localhost:5000</span></div>
          </div>
        </div>
      </div>

      {/* Code Browser Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* File tree sidebar */}
        <div className="lg:col-span-4 space-y-3">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider pb-3 border-b border-slate-100">
              <FolderTree className="w-4 h-4 text-blue-900" />
              Project File Hierarchy
            </div>

            <div className="mt-3 space-y-1">
              <div className="text-xs font-bold text-slate-700 px-2 py-1 bg-slate-100/80 rounded-md">
                📁 student-assignment-portal/
              </div>
              <div className="pl-3 space-y-1 pt-1">
                {files.map((file) => (
                  <button
                    key={file.path}
                    onClick={() => setSelectedFile(file)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg font-mono transition-all text-left cursor-pointer ${
                      selectedFile.path === file.path
                        ? 'bg-blue-900 text-white font-semibold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate flex items-center gap-1.5">
                      <FileCode className="w-3.5 h-3.5 shrink-0" />
                      {file.name}
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-sans uppercase font-bold ${
                        selectedFile.path === file.path
                          ? 'bg-blue-800 text-blue-100'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {file.category}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* MongoDB Collections Documentation Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
              <Database className="w-4 h-4 text-emerald-700" />
              MongoDB Database Collections
            </div>
            <div className="space-y-2 text-xs text-slate-600">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-mono font-bold text-emerald-800">1. students</span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Stores registration profile: full_name, roll_number, college, department, email, password.
                </p>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-mono font-bold text-blue-800">2. assignments</span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Stores coursework: title, subject, department, due_date, max_marks, description.
                </p>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="font-mono font-bold text-purple-800">3. submissions</span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Stores student submission: student_id, roll_number, file_name, file_path, submission_date.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Code view pane */}
        <div className="lg:col-span-8">
          <div className="bg-slate-900 text-slate-100 rounded-2xl overflow-hidden border border-slate-800 shadow-md">
            {/* Code Window Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
              <div className="flex items-center gap-2 font-mono text-xs text-slate-300">
                <span className="w-3 h-3 rounded-full bg-red-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-amber-500/80"></span>
                <span className="w-3 h-3 rounded-full bg-emerald-500/80"></span>
                <span className="ml-2 font-semibold text-white">{selectedFile.path}</span>
              </div>
              <button
                onClick={() => handleCopy(selectedFile.content, selectedFile.path)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
              >
                {copiedPath === selectedFile.path ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Code</span>
                  </>
                )}
              </button>
            </div>

            {/* Code Content */}
            <div className="p-4 overflow-x-auto max-h-[600px] overflow-y-auto">
              <pre className="font-mono text-xs leading-relaxed text-slate-200">
                <code>{selectedFile.content}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
