import React, { useState } from 'react';
import { 
  Users, 
  FileSpreadsheet, 
  Search, 
  Filter, 
  Plus, 
  Download, 
  FileText, 
  CheckCircle2, 
  Clock, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Sparkles,
  ExternalLink,
  Edit3
} from 'lucide-react';
import { Student, Assignment, Submission, FacultyUser } from '../types';

interface FacultyDashboardProps {
  faculty: FacultyUser;
  students: Student[];
  assignments: Assignment[];
  submissions: Submission[];
  onOpenGradingModal: (submission: Submission) => void;
  onOpenCreateAssignment: () => void;
}

export const FacultyDashboard: React.FC<FacultyDashboardProps> = ({
  faculty,
  students,
  assignments,
  submissions,
  onOpenGradingModal,
  onOpenCreateAssignment,
}) => {
  const [activeTab, setActiveTab] = useState<'submissions' | 'students' | 'assignments'>('submissions');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAssignmentFilter, setSelectedAssignmentFilter] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');

  // Filtered submissions
  const filteredSubmissions = submissions.filter((sub) => {
    const matchesSearch =
      searchTerm === '' ||
      sub.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.fileName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAssignment =
      selectedAssignmentFilter === '' || sub.assignmentId === selectedAssignmentFilter;

    const matchesStatus =
      selectedStatusFilter === '' || sub.submissionStatus === selectedStatusFilter;

    return matchesSearch && matchesAssignment && matchesStatus;
  });

  // Filtered students
  const filteredStudents = students.filter((std) => {
    return (
      searchTerm === '' ||
      std.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      std.rollNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      std.department.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalStudents = students.length;
  const totalAssignments = assignments.length;
  const totalSubmissions = submissions.length;

  return (
    <div className="space-y-6">
      {/* Faculty Welcome & Metric Cards */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-2 border border-emerald-200">
              Faculty Administration Panel
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              {faculty.fullName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {faculty.designation} • {faculty.department} • {faculty.collegeName}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="faculty-add-assignment-btn"
              onClick={onOpenCreateAssignment}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Assignment
            </button>
          </div>
        </div>

        {/* 3 Metric cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-6 pt-5 border-t border-slate-100">
          <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-blue-900 text-white flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-2xl font-bold text-slate-900">
                {totalStudents}
              </span>
              <p className="text-xs font-medium text-slate-600">
                Enrolled Students
              </p>
            </div>
          </div>

          <div className="bg-purple-50/70 border border-purple-200/80 rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-purple-800 text-white flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="text-2xl font-bold text-slate-900">
                {totalAssignments}
              </span>
              <p className="text-xs font-medium text-slate-600">
                Active Assignments
              </p>
            </div>
          </div>

          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <span className="text-2xl font-bold text-slate-900">
                {totalSubmissions}
              </span>
              <p className="text-xs font-medium text-slate-600">
                Submitted Solutions
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Faculty Content Section */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 px-5 pt-3 bg-slate-50/80">
          <button
            id="faculty-tab-submissions"
            onClick={() => setActiveTab('submissions')}
            className={`pb-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'submissions'
                ? 'border-blue-900 text-blue-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Submissions Tracking Table ({submissions.length})
          </button>
          <button
            id="faculty-tab-students"
            onClick={() => setActiveTab('students')}
            className={`pb-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'students'
                ? 'border-blue-900 text-blue-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Registered Students ({students.length})
          </button>
          <button
            id="faculty-tab-assignments"
            onClick={() => setActiveTab('assignments')}
            className={`pb-3 px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'assignments'
                ? 'border-blue-900 text-blue-900'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Assignment Catalog ({assignments.length})
          </button>
        </div>

        {/* Tab 1: Submissions Tracking */}
        {activeTab === 'submissions' && (
          <div className="p-5 sm:p-6">
            {/* Search and Filters Bar */}
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between mb-5">
              <div className="relative flex-1 max-w-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-4 h-4" />
                </div>
                <input
                  id="faculty-search-input"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by student name, roll number, or file..."
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-50 focus:bg-white border border-slate-300 focus:border-blue-600 rounded-lg text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-3 focus:ring-blue-100 transition-all"
                />
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <select
                  id="faculty-filter-asg"
                  value={selectedAssignmentFilter}
                  onChange={(e) => setSelectedAssignmentFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">All Assignments</option>
                  {assignments.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.subject}: {a.title.slice(0, 24)}...
                    </option>
                  ))}
                </select>

                <select
                  id="faculty-filter-status"
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">All Statuses</option>
                  <option value="Submitted">Submitted</option>
                  <option value="Graded">Graded</option>
                </select>
              </div>
            </div>

            {/* Requested Submissions Table: Roll No | Student Name | Email | Assignment | Status | Submitted Date */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Roll No</th>
                    <th className="py-3 px-4">Student Name</th>
                    <th className="py-3 px-4 hidden md:table-cell">Email</th>
                    <th className="py-3 px-4">Assignment</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 hidden sm:table-cell">Submitted Date</th>
                    <th className="py-3 px-4 text-right">File & Evaluation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubmissions.length > 0 ? (
                    filteredSubmissions.map((sub) => {
                      const studentObj = students.find((s) => s._id === sub.studentId);
                      const email = studentObj?.email || `${sub.rollNumber.toLowerCase()}@college.edu`;

                      return (
                        <tr key={sub._id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3.5 px-4 font-mono font-bold text-blue-950">
                            {sub.rollNumber}
                          </td>
                          <td className="py-3.5 px-4 font-medium text-slate-900">
                            {sub.studentName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500 hidden md:table-cell">
                            {email}
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-medium text-slate-800 line-clamp-1">
                              {sub.assignmentTitle}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                sub.grade
                                  ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                  : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {sub.grade ? `Graded (${sub.grade})` : 'Submitted'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-500 hidden sm:table-cell text-xs whitespace-nowrap">
                            {sub.submissionDate}
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <a
                                href={sub.filePath}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 transition-colors"
                                title="Download / Open uploaded document"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                <span className="hidden lg:inline">{sub.fileName.slice(0, 16)}...</span>
                                <span className="lg:hidden">File</span>
                              </a>
                              <button
                                onClick={() => onOpenGradingModal(sub)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300 transition-colors cursor-pointer"
                                title="Grade or provide remarks"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                Grade
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500 text-xs sm:text-sm">
                        No submissions matching the search filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Registered Students Roster */}
        {activeTab === 'students' && (
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800">
                Registered Students in MongoDB ({filteredStudents.length})
              </h3>
              <div className="text-xs text-slate-500">
                Sorted by latest enrollment
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase text-[11px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Roll Number</th>
                    <th className="py-3 px-4">Full Name</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4 hidden md:table-cell">College</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4 text-center">Submissions Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((std) => {
                    const studentSubs = submissions.filter((s) => s.studentId === std._id);
                    return (
                      <tr key={std._id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-blue-900">
                          {std.rollNumber}
                        </td>
                        <td className="py-3.5 px-4 font-medium text-slate-900">
                          {std.fullName}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md text-[11px] font-medium">
                            {std.department}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 hidden md:table-cell">
                          {std.collegeName}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">
                          {std.email}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className="font-bold text-blue-900 px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-xs">
                            {studentSubs.length} / {assignments.length}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Assignments List */}
        {activeTab === 'assignments' && (
          <div className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800">
                Current Course Modules ({assignments.length})
              </h3>
              <button
                onClick={onOpenCreateAssignment}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add New Assignment
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignments.map((asg) => {
                const asgSubmissions = submissions.filter((s) => s.assignmentId === asg._id);
                return (
                  <div
                    key={asg._id}
                    className="border border-slate-200 rounded-xl p-4 bg-white flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-bold text-blue-900 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                          {asg.subject}
                        </span>
                        <span className="text-xs text-amber-700 font-semibold">
                          Max: {asg.maxMarks} pts
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-sm mb-1.5">
                        {asg.title}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                        {asg.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                      <span className="text-slate-500">
                        Due: <strong className="text-slate-800">{asg.dueDate}</strong>
                      </span>
                      <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {asgSubmissions.length} Submissions Received
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
