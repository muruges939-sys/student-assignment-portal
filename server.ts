import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

// Ensure uploads folder exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const safeOriginal = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `${uniqueSuffix}-${safeOriginal}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB limit
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(uploadsDir));

// In-memory data store replicating MongoDB collections
interface Student {
  _id: string;
  fullName: string;
  rollNumber: string;
  collegeName: string;
  department: string;
  email: string;
  password?: string;
  registeredAt: string;
}

interface Assignment {
  _id: string;
  title: string;
  subject: string;
  department: string;
  description: string;
  dueDate: string;
  maxMarks: number;
  createdAt: string;
}

interface Submission {
  _id: string;
  studentId: string;
  studentName: string;
  rollNumber: string;
  assignmentId: string;
  assignmentTitle: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  fileType: string;
  submissionDate: string;
  submissionStatus: 'Submitted' | 'Late Submission' | 'Under Review' | 'Graded';
  notes?: string;
  grade?: string;
  feedback?: string;
}

// Seed initial sample data for demonstration
let students: Student[] = [
  {
    _id: 'std_01',
    fullName: 'Rahul Sharma',
    rollNumber: '21CS045',
    collegeName: 'National Institute of Technology',
    department: 'Computer Science & Engineering',
    email: 'rahul.sharma@college.edu',
    password: 'password123',
    registeredAt: '2026-08-01 10:30 AM',
  },
  {
    _id: 'std_02',
    fullName: 'Priya Patel',
    rollNumber: '21IT028',
    collegeName: 'National Institute of Technology',
    department: 'Information Technology',
    email: 'priya.patel@college.edu',
    password: 'password123',
    registeredAt: '2026-08-03 02:15 PM',
  },
  {
    _id: 'std_03',
    fullName: 'Aman Verma',
    rollNumber: '21CS089',
    collegeName: 'National Institute of Technology',
    department: 'Computer Science & Engineering',
    email: 'aman.verma@college.edu',
    password: 'password123',
    registeredAt: '2026-08-05 11:00 AM',
  },
  {
    _id: 'std_04',
    fullName: 'Ananya Roy',
    rollNumber: '21EC014',
    collegeName: 'National Institute of Technology',
    department: 'Electronics & Communication',
    email: 'ananya.roy@college.edu',
    password: 'password123',
    registeredAt: '2026-08-06 09:45 AM',
  }
];

let assignments: Assignment[] = [
  {
    _id: 'asg_01',
    title: 'Database Normalization & BCNF Case Study',
    subject: 'Database Management Systems',
    department: 'Computer Science & Engineering',
    description: 'Decompose the given unnormalized hospital records database into 3NF and BCNF. Provide dependency diagrams and relational algebra schemas.',
    dueDate: '2026-08-25',
    maxMarks: 25,
    createdAt: '2026-08-10',
  },
  {
    _id: 'asg_02',
    title: 'Distributed Routing Algorithms Simulation',
    subject: 'Computer Networks',
    department: 'Computer Science & Engineering',
    description: 'Implement Distance Vector Routing and Link State Routing algorithms. Submit report comparing convergence time under node failure.',
    dueDate: '2026-08-28',
    maxMarks: 30,
    createdAt: '2026-08-12',
  },
  {
    _id: 'asg_03',
    title: 'Design Patterns in Web Microservices',
    subject: 'Software Engineering',
    department: 'Computer Science & Engineering',
    description: 'Prepare a technical architectural document analyzing Circuit Breaker, API Gateway, and CQRS patterns for an e-commerce platform.',
    dueDate: '2026-09-05',
    maxMarks: 20,
    createdAt: '2026-08-14',
  },
  {
    _id: 'asg_04',
    title: 'Lexical Analyzer & Syntax Tree Construction',
    subject: 'Compiler Design',
    department: 'Information Technology',
    description: 'Develop a flex/bison or Python-based lexer for a subset of C language grammar supporting loops and expressions.',
    dueDate: '2026-09-10',
    maxMarks: 25,
    createdAt: '2026-08-15',
  },
];

let submissions: Submission[] = [
  {
    _id: 'sub_01',
    studentId: 'std_01',
    studentName: 'Rahul Sharma',
    rollNumber: '21CS045',
    assignmentId: 'asg_01',
    assignmentTitle: 'Database Normalization & BCNF Case Study',
    fileName: 'Rahul_21CS045_DBMS_Assignment.pdf',
    filePath: '/uploads/sample_dbms_report.pdf',
    fileSize: 1024 * 1420,
    fileType: 'application/pdf',
    submissionDate: '2026-08-15 04:30 PM',
    submissionStatus: 'Submitted',
    notes: 'Included all functional dependency tables and decomposition proofs in section 3.',
    grade: '24/25',
    feedback: 'Excellent work on the lossless join decomposition proofs.'
  },
  {
    _id: 'sub_02',
    studentId: 'std_02',
    studentName: 'Priya Patel',
    rollNumber: '21IT028',
    assignmentId: 'asg_01',
    assignmentTitle: 'Database Normalization & BCNF Case Study',
    fileName: 'Priya_21IT028_DBMS_Lab1.docx',
    filePath: '/uploads/sample_dbms_lab1.docx',
    fileSize: 1024 * 850,
    fileType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    submissionDate: '2026-08-16 11:15 AM',
    submissionStatus: 'Submitted',
    notes: 'Attached SQL scripts for 3NF tables creation.'
  },
  {
    _id: 'sub_03',
    studentId: 'std_01',
    studentName: 'Rahul Sharma',
    rollNumber: '21CS045',
    assignmentId: 'asg_02',
    assignmentTitle: 'Distributed Routing Algorithms Simulation',
    fileName: 'Rahul_Networks_DV_Simulation.pdf',
    filePath: '/uploads/sample_networks_dv.pdf',
    fileSize: 1024 * 2300,
    fileType: 'application/pdf',
    submissionDate: '2026-08-17 01:20 PM',
    submissionStatus: 'Submitted',
    notes: 'Python script results plotted using matplotlib.'
  }
];

// ---------------- REST API ENDPOINTS ---------------- //

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', serverTime: new Date().toISOString() });
});

// Authentication: Student Registration
app.post('/api/auth/register', (req, res) => {
  const { fullName, rollNumber, collegeName, department, email, password } = req.body;

  if (!fullName || !rollNumber || !collegeName || !department || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  // Check if roll number or email already registered
  const existing = students.find(
    (s) => s.email.toLowerCase() === email.toLowerCase() || s.rollNumber.toLowerCase() === rollNumber.toLowerCase()
  );

  if (existing) {
    return res.status(409).json({ error: 'A student with this Roll Number or Email already exists.' });
  }

  const newStudent: Student = {
    _id: `std_${Date.now()}`,
    fullName: fullName.trim(),
    rollNumber: rollNumber.trim().toUpperCase(),
    collegeName: collegeName.trim(),
    department: department.trim(),
    email: email.trim().toLowerCase(),
    password,
    registeredAt: new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }),
  };

  students.push(newStudent);

  // Return student object without password
  const { password: _, ...studentData } = newStudent;
  res.status(201).json({
    message: 'Registration successful! You can now log in.',
    student: studentData,
  });
});

// Authentication: Student & Faculty Login
app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  if (role === 'faculty') {
    // Demo faculty check
    if (email.includes('faculty') || email.includes('admin') || password === 'faculty123' || email.includes('@')) {
      return res.json({
        role: 'faculty',
        user: {
          _id: 'fac_01',
          fullName: 'Dr. Rajeshwar Sharma',
          email,
          designation: 'Associate Professor & HOD',
          department: 'Computer Science & Engineering',
          collegeName: 'National Institute of Technology',
        },
      });
    }
    return res.status(401).json({ error: 'Invalid faculty credentials' });
  }

  // Student login
  const student = students.find(
    (s) => s.email.toLowerCase() === email.toLowerCase().trim() && s.password === password
  );

  if (!student) {
    // If entered generic credentials for demo, find by email or provide fallback
    const studentByEmail = students.find((s) => s.email.toLowerCase() === email.toLowerCase().trim());
    if (studentByEmail) {
      return res.status(401).json({ error: 'Incorrect password. Try "password123" for demo accounts.' });
    }
    return res.status(401).json({ error: 'Student not found with this email. Please register first.' });
  }

  const { password: _, ...studentData } = student;
  res.json({
    role: 'student',
    user: studentData,
  });
});

// Get all students (for Faculty Dashboard)
app.get('/api/students', (_req, res) => {
  const sanitized = students.map(({ password: _, ...s }) => s);
  res.json(sanitized);
});

// Get all assignments
app.get('/api/assignments', (_req, res) => {
  res.json(assignments);
});

// Create new assignment (Faculty)
app.post('/api/assignments', (req, res) => {
  const { title, subject, department, description, dueDate, maxMarks } = req.body;
  if (!title || !subject || !dueDate) {
    return res.status(400).json({ error: 'Title, subject and due date are required' });
  }

  const newAssignment: Assignment = {
    _id: `asg_${Date.now()}`,
    title: title.trim(),
    subject: subject.trim(),
    department: department || 'Computer Science & Engineering',
    description: description || '',
    dueDate,
    maxMarks: Number(maxMarks) || 20,
    createdAt: new Date().toISOString().split('T')[0],
  };

  assignments.unshift(newAssignment);
  res.status(201).json(newAssignment);
});

// Get all submissions or filter by student / assignment
app.get('/api/submissions', (req, res) => {
  const { studentId, assignmentId } = req.query;
  let result = [...submissions];

  if (studentId) {
    result = result.filter((s) => s.studentId === studentId);
  }
  if (assignmentId) {
    result = result.filter((s) => s.assignmentId === assignmentId);
  }

  res.json(result);
});

// Submit an assignment (with file upload)
app.post('/api/submissions', upload.single('file'), (req, res) => {
  try {
    const { studentId, studentName, rollNumber, assignmentId, assignmentTitle, notes } = req.body;

    if (!studentId || !assignmentId) {
      return res.status(400).json({ error: 'studentId and assignmentId are required.' });
    }

    const file = req.file;
    const fileName = file ? file.originalname : req.body.fileName || 'assignment_submission.pdf';
    const filePath = file ? `/uploads/${file.filename}` : req.body.filePath || '/uploads/sample_assignment.pdf';
    const fileSize = file ? file.size : 1024 * 512;
    const fileType = file ? file.mimetype : 'application/pdf';

    // Check if student already submitted this assignment
    const existingIndex = submissions.findIndex(
      (s) => s.studentId === studentId && s.assignmentId === assignmentId
    );

    const nowFormatted = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newSubmission: Submission = {
      _id: existingIndex >= 0 ? submissions[existingIndex]._id : `sub_${Date.now()}`,
      studentId,
      studentName: studentName || 'Student',
      rollNumber: rollNumber || '21CS000',
      assignmentId,
      assignmentTitle: assignmentTitle || 'Assignment',
      fileName,
      filePath,
      fileSize,
      fileType,
      submissionDate: nowFormatted,
      submissionStatus: 'Submitted',
      notes: notes || '',
    };

    if (existingIndex >= 0) {
      // Update existing submission (resubmission)
      submissions[existingIndex] = newSubmission;
    } else {
      submissions.unshift(newSubmission);
    }

    res.status(201).json({
      message: 'Assignment submitted successfully!',
      submission: newSubmission,
    });
  } catch (error: any) {
    res.status(500).json({ error: error?.message || 'File upload failed' });
  }
});

// Faculty: Grade or give feedback on a submission
app.patch('/api/submissions/:id/grade', (req, res) => {
  const { id } = req.params;
  const { grade, feedback, status } = req.body;

  const sub = submissions.find((s) => s._id === id);
  if (!sub) {
    return res.status(404).json({ error: 'Submission not found' });
  }

  if (grade !== undefined) sub.grade = grade;
  if (feedback !== undefined) sub.feedback = feedback;
  if (status !== undefined) sub.submissionStatus = status;

  res.json({ message: 'Grade updated successfully', submission: sub });
});

// Reset data back to default demo state
app.post('/api/reset-demo', (_req, res) => {
  students = [
    {
      _id: 'std_01',
      fullName: 'Rahul Sharma',
      rollNumber: '21CS045',
      collegeName: 'National Institute of Technology',
      department: 'Computer Science & Engineering',
      email: 'rahul.sharma@college.edu',
      password: 'password123',
      registeredAt: '2026-08-01 10:30 AM',
    },
    {
      _id: 'std_02',
      fullName: 'Priya Patel',
      rollNumber: '21IT028',
      collegeName: 'National Institute of Technology',
      department: 'Information Technology',
      email: 'priya.patel@college.edu',
      password: 'password123',
      registeredAt: '2026-08-03 02:15 PM',
    },
    {
      _id: 'std_03',
      fullName: 'Aman Verma',
      rollNumber: '21CS089',
      collegeName: 'National Institute of Technology',
      department: 'Computer Science & Engineering',
      email: 'aman.verma@college.edu',
      password: 'password123',
      registeredAt: '2026-08-05 11:00 AM',
    },
    {
      _id: 'std_04',
      fullName: 'Ananya Roy',
      rollNumber: '21EC014',
      collegeName: 'National Institute of Technology',
      department: 'Electronics & Communication',
      email: 'ananya.roy@college.edu',
      password: 'password123',
      registeredAt: '2026-08-06 09:45 AM',
    }
  ];
  res.json({ message: 'Demo data reset successfully' });
});

// ---------------- VITE MIDDLEWARE & SERVER START ---------------- //
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Student Assignment Portal server running on http://localhost:${PORT}`);
  });
}

startServer();
