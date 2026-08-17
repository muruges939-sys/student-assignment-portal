import React from 'react';
import { GraduationCap, LogOut, Code2, User, BookOpen, ShieldCheck } from 'lucide-react';
import { Student, FacultyUser, UserRole, ActiveView } from '../types';

interface NavbarProps {
  currentView: ActiveView;
  setCurrentView: (view: ActiveView) => void;
  currentUser: Student | FacultyUser | null;
  userRole: UserRole;
  onLogout: () => void;
  onOpenSubmit: (assignmentId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  currentUser,
  userRole,
  onLogout,
  onOpenSubmit,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Portal Title */}
          <button
            id="nav-brand-btn"
            onClick={() => {
              if (userRole === 'student') setCurrentView('student-dashboard');
              else if (userRole === 'faculty') setCurrentView('faculty-dashboard');
              else setCurrentView('login');
            }}
            className="flex items-center gap-2.5 text-left group transition-transform hover:opacity-90"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-900 flex items-center justify-center text-white shadow-sm group-hover:bg-blue-800 transition-colors">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 tracking-tight text-base sm:text-lg">
                  Student Assignment Portal
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
                  College Project
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Python Flask • MongoDB • HTML/CSS/JS
              </p>
            </div>
          </button>

          {/* Action buttons & user profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* View Project Code & MongoDB Setup Button */}
            <button
              id="nav-view-source-btn"
              onClick={() => setCurrentView('code-docs')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors border ${
                currentView === 'code-docs'
                  ? 'bg-blue-900 text-white border-blue-900'
                  : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
              title="Inspect Python Flask source code, MongoDB setup & download ZIP"
            >
              <Code2 className="w-4 h-4 text-emerald-600" />
              <span className="hidden md:inline">Flask & MongoDB Code</span>
              <span className="md:hidden">Code</span>
            </button>

            {userRole === 'student' && currentUser && (
              <>
                <button
                  id="nav-submit-asg-btn"
                  onClick={() => onOpenSubmit()}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Submit Assignment
                </button>
                <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                  <User className="w-3.5 h-3.5 text-blue-700" />
                  <span className="font-medium text-slate-800">
                    {(currentUser as Student).fullName}
                  </span>
                  <span className="text-slate-500 font-mono text-[11px]">
                    ({(currentUser as Student).rollNumber})
                  </span>
                </div>
                <button
                  id="nav-logout-student-btn"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}

            {userRole === 'faculty' && currentUser && (
              <>
                <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-lg text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="font-medium text-emerald-900">
                    {(currentUser as FacultyUser).fullName}
                  </span>
                  <span className="text-emerald-700 text-[11px]">Faculty</span>
                </div>
                <button
                  id="nav-logout-faculty-btn"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                  title="Log out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}

            {!userRole && (
              <div className="flex items-center gap-2">
                <button
                  id="nav-login-btn"
                  onClick={() => setCurrentView('login')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                    currentView === 'login'
                      ? 'bg-blue-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Sign In
                </button>
                <button
                  id="nav-register-btn"
                  onClick={() => setCurrentView('register')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors border ${
                    currentView === 'register'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-blue-800 border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  Register
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
