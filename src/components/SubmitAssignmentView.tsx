import React, { useState, useRef, DragEvent } from 'react';
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  ArrowLeft, 
  File, 
  X, 
  Calendar, 
  Award,
  BookOpen
} from 'lucide-react';
import { Student, Assignment, Submission } from '../types';

interface SubmitAssignmentViewProps {
  student: Student;
  assignments: Assignment[];
  preselectedAssignmentId?: string;
  onBack: () => void;
  onSubmitComplete: (submission: Submission) => void;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];

export const SubmitAssignmentView: React.FC<SubmitAssignmentViewProps> = ({
  student,
  assignments,
  preselectedAssignmentId,
  onBack,
  onSubmitComplete,
}) => {
  const [assignmentId, setAssignmentId] = useState<string>(
    preselectedAssignmentId || (assignments.length > 0 ? assignments[0]._id : '')
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeAssignment = assignments.find((a) => a._id === assignmentId);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    const name = file.name.toLowerCase();
    const isAllowed = ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));

    if (!isAllowed) {
      setError(`Invalid file format. Please upload a PDF, DOC, DOCX, PPT, or PPTX file.`);
      setSelectedFile(null);
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setError(`File size exceeds the 25MB limit.`);
      setSelectedFile(null);
      return;
    }

    setError(null);
    setSelectedFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignmentId) {
      setError('Please select an assignment.');
      return;
    }

    if (!selectedFile) {
      setError('Please choose or drag-and-drop a file to submit.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('studentId', student._id);
      formData.append('studentName', student.fullName);
      formData.append('rollNumber', student.rollNumber);
      formData.append('assignmentId', assignmentId);
      formData.append('assignmentTitle', activeAssignment?.title || 'Assignment');
      formData.append('notes', notes);
      formData.append('file', selectedFile);

      const response = await fetch('/api/submissions', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit assignment.');
      }

      setSuccess('Assignment submitted successfully to server and MongoDB database!');
      setTimeout(() => {
        onSubmitComplete(data.submission);
      }, 1400);
    } catch (err: any) {
      setError(err.message || 'Error occurred during submission.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-semibold uppercase tracking-wider mb-2 border border-blue-100">
            Submission Form
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Submit Course Assignment
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Student: <strong className="text-slate-800">{student.fullName}</strong> • Roll No: <strong className="text-slate-800">{student.rollNumber}</strong>
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm mb-5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm mb-5">
            <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Assignment Selection */}
          <div>
            <label
              htmlFor="submission-asg-select"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Select Assignment <span className="text-red-500">*</span>
            </label>
            <select
              id="submission-asg-select"
              required
              value={assignmentId}
              onChange={(e) => setAssignmentId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-blue-600 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-3 focus:ring-blue-100 transition-all"
            >
              <option value="" disabled>-- Select Course Assignment --</option>
              {assignments.map((asg) => (
                <option key={asg._id} value={asg._id}>
                  [{asg.subject}] {asg.title} (Due: {asg.dueDate})
                </option>
              ))}
            </select>
          </div>

          {/* Selected Assignment Details Preview Box */}
          {activeAssignment && (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-blue-900">
                  {activeAssignment.subject}
                </span>
                <span className="flex items-center gap-1 text-slate-600">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Due Date: <strong className="text-slate-800">{activeAssignment.dueDate}</strong>
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed">
                {activeAssignment.description}
              </p>
              <div className="flex items-center gap-1 text-amber-700 font-semibold pt-1">
                <Award className="w-3.5 h-3.5" />
                Maximum Marks: {activeAssignment.maxMarks} points
              </div>
            </div>
          )}

          {/* Drag & Drop File Upload Area */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Upload Assignment Document <span className="text-red-500">*</span>
            </label>
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                isDragging
                  ? 'border-blue-600 bg-blue-50/70'
                  : selectedFile
                  ? 'border-emerald-300 bg-emerald-50/30'
                  : 'border-slate-300 bg-slate-50 hover:bg-slate-100/70 hover:border-slate-400'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={handleFileChange}
                className="hidden"
              />

              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-900 truncate max-w-xs">
                      {selectedFile.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to submit
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    className="p-1 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700 ml-2"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-800 flex items-center justify-center mx-auto mb-2">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    Click to browse or drag and drop your file here
                  </p>
                  <p className="text-xs text-slate-500">
                    Supported formats: <strong className="text-slate-700">PDF, DOC, DOCX, PPT, PPTX</strong> (Max 25MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Remarks / Notes */}
          <div>
            <label
              htmlFor="submission-notes"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Notes for Faculty Evaluator (Optional)
            </label>
            <textarea
              id="submission-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Completed all normalization proofs. Attached supplementary relational graphs in Appendix."
              className="w-full px-3.5 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-blue-600 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-3 focus:ring-blue-100 transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onBack}
              className="w-1/3 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-assignment-btn"
              disabled={isSubmitting || !selectedFile}
              className="w-2/3 py-2.5 px-4 bg-blue-900 hover:bg-blue-800 active:bg-blue-950 text-white font-semibold text-sm rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <span>Uploading to server...</span>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Submit Assignment</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
