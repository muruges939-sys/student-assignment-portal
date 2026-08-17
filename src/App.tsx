import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { LoginForm } from './components/LoginForm';
import { RegisterForm } from './components/RegisterForm';
import { StudentDashboard } from './components/StudentDashboard';
import { SubmitAssignmentView } from './components/SubmitAssignmentView';
import { FacultyDashboard } from './components/FacultyDashboard';
import { ProjectCodeViewer } from './components/ProjectCodeViewer';
import { GradingModal, CreateAssignmentModal } from './components/Modals';
import { Student, Assignment, Submission, FacultyUser, UserRole, ActiveView } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<ActiveView>('student-dashboard');
  const [userRole, setUserRole] = useState<UserRole>('student');
  const [currentUser, setCurrentUser] = useState<Student | FacultyUser | null>(null);

  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [preselectedAssignmentId, setPreselectedAssignmentId] = useState<string | undefined>(undefined);
  const [gradingSubmission, setGradingSubmission] = useState<Submission | null>(null);
  const [isCreateAssignmentOpen, setIsCreateAssignmentOpen] = useState(false);

  // Load initial data from server
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [studentsRes, assignmentsRes, submissionsRes] = await Promise.all([
        fetch('/api/students'),
        fetch('/api/assignments'),
        fetch('/api/submissions'),
      ]);

      if (studentsRes.ok && assignmentsRes.ok && submissionsRes.ok) {
        const studentsData: Student[] = await studentsRes.json();
        const assignmentsData: Assignment[] = await assignmentsRes.json();
        const submissionsData: Submission[] = await submissionsRes.json();

        setStudents(studentsData);
        setAssignments(assignmentsData);
        setSubmissions(submissionsData);

        // Set default logged in student to Rahul Sharma for instant preview
        if (!currentUser && studentsData.length > 0) {
          setCurrentUser(studentsData[0]);
          setUserRole('student');
        }
      }
    } catch (e) {
      console.error('Error fetching data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLoginSuccess = (role: UserRole, user: Student | FacultyUser) => {
    setUserRole(role);
    setCurrentUser(user);
    if (role === 'student') {
      setCurrentView('student-dashboard');
    } else {
      setCurrentView('faculty-dashboard');
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentUser(null);
    setCurrentView('login');
  };

  const handleRegisterSuccess = (student: Student) => {
    setStudents((prev) => [student, ...prev]);
    setUserRole('student');
    setCurrentUser(student);
    setCurrentView('student-dashboard');
  };

  const handleOpenSubmit = (assignmentId?: string) => {
    setPreselectedAssignmentId(assignmentId);
    setCurrentView('submit-assignment');
  };

  const handleSubmitComplete = (newSubmission: Submission) => {
    setSubmissions((prev) => {
      const idx = prev.findIndex(
        (s) =>
          s.studentId === newSubmission.studentId &&
          s.assignmentId === newSubmission.assignmentId
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = newSubmission;
        return updated;
      }
      return [newSubmission, ...prev];
    });
    setCurrentView('student-dashboard');
  };

  const handleSaveGrade = async (
    submissionId: string,
    grade: string,
    feedback: string
  ) => {
    try {
      const res = await fetch(`/api/submissions/${submissionId}/grade`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grade, feedback, status: 'Graded' }),
      });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) =>
            s._id === submissionId
              ? { ...s, grade, feedback, submissionStatus: 'Graded' }
              : s
          )
        );
      }
    } catch (err) {
      console.error('Failed to save grade:', err);
    }
  };

  const handleCreateAssignment = async (assignmentData: Partial<Assignment>) => {
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assignmentData),
      });
      if (res.ok) {
        const newAsg: Assignment = await res.json();
        setAssignments((prev) => [newAsg, ...prev]);
      }
    } catch (err) {
      console.error('Failed to create assignment:', err);
    }
  };

  // Filter submissions for current student
  const studentSubmissions =
    userRole === 'student' && currentUser
      ? submissions.filter((s) => s.studentId === currentUser._id)
      : [];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        currentUser={currentUser}
        userRole={userRole}
        onLogout={handleLogout}
        onOpenSubmit={handleOpenSubmit}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Quick Role Toggle Bar for Evaluator Convenience */}
        <div className="mb-6 flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-600 shadow-2xs flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">Demo Perspective:</span>
            <div className="flex items-center gap-1.5 bg-slate-100 p-0.5 rounded-lg">
              <button
                id="role-switch-student-btn"
                onClick={() => {
                  if (students.length > 0) {
                    setCurrentUser(students[0]);
                    setUserRole('student');
                    setCurrentView('student-dashboard');
                  }
                }}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  userRole === 'student'
                    ? 'bg-white text-blue-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                👨‍🎓 Student (Rahul)
              </button>
              <button
                id="role-switch-faculty-btn"
                onClick={() => {
                  setCurrentUser({
                    _id: 'fac_01',
                    fullName: 'Dr. Rajeshwar Sharma',
                    email: 'faculty@college.edu',
                    designation: 'Associate Professor & HOD',
                    department: 'Computer Science & Engineering',
                    collegeName: 'National Institute of Technology',
                  });
                  setUserRole('faculty');
                  setCurrentView('faculty-dashboard');
                }}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  userRole === 'faculty'
                    ? 'bg-white text-blue-900 shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                👨‍🏫 Faculty (Dr. Sharma)
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView('code-docs')}
              className="text-blue-800 hover:underline font-medium cursor-pointer"
            >
              Inspect Python Flask & MongoDB Setup →
            </button>
          </div>
        </div>

        {/* View Routing */}
        {currentView === 'login' && (
          <LoginForm
            onLoginSuccess={handleLoginSuccess}
            onNavigateRegister={() => setCurrentView('register')}
          />
        )}

        {currentView === 'register' && (
          <RegisterForm
            onRegisterSuccess={handleRegisterSuccess}
            onNavigateLogin={() => setCurrentView('login')}
          />
        )}

        {currentView === 'student-dashboard' && userRole === 'student' && currentUser && (
          <StudentDashboard
            student={currentUser as Student}
            assignments={assignments}
            submissions={studentSubmissions}
            onOpenSubmit={handleOpenSubmit}
          />
        )}

        {currentView === 'submit-assignment' && userRole === 'student' && currentUser && (
          <SubmitAssignmentView
            student={currentUser as Student}
            assignments={assignments}
            preselectedAssignmentId={preselectedAssignmentId}
            onBack={() => setCurrentView('student-dashboard')}
            onSubmitComplete={handleSubmitComplete}
          />
        )}

        {currentView === 'faculty-dashboard' && userRole === 'faculty' && currentUser && (
          <FacultyDashboard
            faculty={currentUser as FacultyUser}
            students={students}
            assignments={assignments}
            submissions={submissions}
            onOpenGradingModal={(sub) => setGradingSubmission(sub)}
            onOpenCreateAssignment={() => setIsCreateAssignmentOpen(true)}
          />
        )}

        {currentView === 'code-docs' && (
          <ProjectCodeViewer
            onBack={() => {
              if (userRole === 'faculty') setCurrentView('faculty-dashboard');
              else if (userRole === 'student') setCurrentView('student-dashboard');
              else setCurrentView('login');
            }}
          />
        )}
      </main>

      {/* Modals */}
      <GradingModal
        submission={gradingSubmission}
        onClose={() => setGradingSubmission(null)}
        onSaveGrade={handleSaveGrade}
      />

      <CreateAssignmentModal
        isOpen={isCreateAssignmentOpen}
        onClose={() => setIsCreateAssignmentOpen(false)}
        onCreateAssignment={handleCreateAssignment}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-12 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>© 2026 Student Assignment Portal • Academic College Project</p>
          <div className="flex items-center gap-4 text-slate-600">
            <span>Frontend: HTML/CSS/JS (React SPA)</span>
            <span>•</span>
            <span>Backend: Python Flask REST API</span>
            <span>•</span>
            <span>Database: MongoDB</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
