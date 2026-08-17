import React from 'react';
import { 
  Calendar, 
  Clock, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Upload, 
  BookOpen, 
  Award, 
  Building2, 
  IdCard, 
  Mail,
  FileCheck
} from 'lucide-react';
import { Student, Assignment, Submission } from '../types';

interface StudentDashboardProps {
  student: Student;
  assignments: Assignment[];
  submissions: Submission[];
  onOpenSubmit: (assignmentId?: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  student,
  assignments,
  submissions,
  onOpenSubmit,
}) => {
  // Map submissions by assignmentId
  const submissionMap = new Map<string, Submission>();
  submissions.forEach((sub) => {
    submissionMap.set(sub.assignmentId, sub);
  });

  const totalAssignments = assignments.length;
  const submittedCount = submissions.length;
  const pendingCount = Math.max(0, totalAssignments - submittedCount);

  return (
    <div className="space-y-6">
      {/* Student Profile Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-900 text-white flex items-center justify-center text-2xl font-bold shadow-xs shrink-0">
              {student.fullName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                  {student.fullName}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200">
                  {student.rollNumber}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-1.5 flex-wrap">
                <span className="flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  {student.collegeName}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-medium text-slate-700">
                  <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                  {student.department}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  {student.email}
                </span>
              </div>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
            <button
              id="student-quick-submit-btn"
              onClick={() => onOpenSubmit()}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-900 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Submit Assignment
            </button>
            <span className="text-[11px] text-slate-400 mt-1">
              Registered: {student.registeredAt || 'Active'}
            </span>
          </div>
        </div>

        {/* Quick Metrics Bar */}
        <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-slate-100">
          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 text-center">
            <span className="text-xl sm:text-2xl font-bold text-slate-800">
              {totalAssignments}
            </span>
            <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
              Assigned Tasks
            </p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200/80 rounded-xl p-3 text-center">
            <span className="text-xl sm:text-2xl font-bold text-emerald-800">
              {submittedCount}
            </span>
            <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider mt-0.5">
              Completed
            </p>
          </div>
          <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 text-center">
            <span className="text-xl sm:text-2xl font-bold text-amber-800">
              {pendingCount}
            </span>
            <p className="text-[11px] font-semibold text-amber-600 uppercase tracking-wider mt-0.5">
              Pending
            </p>
          </div>
        </div>
      </div>

      {/* Available Assignments Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Coursework & Assignments
            </h2>
            <p className="text-xs text-slate-500">
              Upload your solutions in PDF, DOCX, or PPT format prior to deadline
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">
              Showing {assignments.length} Course Modules
            </span>
          </div>
        </div>

        {/* Assignment Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {assignments.map((asg) => {
            const submission = submissionMap.get(asg._id);
            const isSubmitted = !!submission;

            return (
              <div
                key={asg._id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition-all ${
                  isSubmitted
                    ? 'bg-emerald-50/30 border-emerald-200 hover:border-emerald-300'
                    : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-xs'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-100/70 text-blue-900 border border-blue-200/50 truncate max-w-[170px]">
                      {asg.subject}
                    </span>
                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Submitted
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        <Clock className="w-3 h-3" />
                        Pending
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-snug mb-2">
                    {asg.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed mb-4">
                    {asg.description}
                  </p>
                </div>

                <div>
                  {/* Meta Details: Due date and Marks */}
                  <div className="flex items-center justify-between text-xs py-2.5 px-3 bg-slate-50 rounded-lg border border-slate-100 mb-4">
                    <div className="flex items-center gap-1.5 text-slate-600">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>Due: <strong className="text-slate-800">{asg.dueDate}</strong></span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-600">
                      <Award className="w-3.5 h-3.5 text-amber-500" />
                      <span>{asg.maxMarks} Marks</span>
                    </div>
                  </div>

                  {/* Submission Details Banner if already submitted */}
                  {isSubmitted && submission && (
                    <div className="mb-3 p-2.5 bg-white border border-emerald-200 rounded-lg text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-emerald-900 flex items-center gap-1 truncate max-w-[180px]">
                          <FileCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="truncate">{submission.fileName}</span>
                        </span>
                        <a
                          href={submission.filePath}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] font-semibold text-blue-700 hover:underline shrink-0"
                        >
                          View File
                        </a>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        🕒 {submission.submissionDate}
                      </p>
                      {submission.grade && (
                        <div className="pt-1 mt-1 border-t border-slate-100 text-[11px] text-slate-700">
                          <strong>Grade: {submission.grade}</strong> {submission.feedback && `— "${submission.feedback}"`}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Action Button */}
                  <button
                    id={`asg-action-btn-${asg._id}`}
                    onClick={() => onOpenSubmit(asg._id)}
                    className={`w-full py-2 px-3 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      isSubmitted
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300'
                        : 'bg-blue-900 hover:bg-blue-800 text-white shadow-xs'
                    }`}
                  >
                    {isSubmitted ? (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        Resubmit / Update File
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        Submit Assignment Now
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
