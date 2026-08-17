export interface Student {
  _id: string;
  fullName: string;
  rollNumber: string;
  collegeName: string;
  department: string;
  email: string;
  password?: string;
  registeredAt: string;
}

export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  department: string;
  description: string;
  dueDate: string;
  maxMarks: number;
  createdAt: string;
}

export interface Submission {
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

export interface FacultyUser {
  _id: string;
  fullName: string;
  email: string;
  designation: string;
  department: string;
  collegeName: string;
}

export type UserRole = 'student' | 'faculty' | null;

export type ActiveView = 
  | 'login' 
  | 'register' 
  | 'student-dashboard' 
  | 'submit-assignment' 
  | 'faculty-dashboard' 
  | 'code-docs';
