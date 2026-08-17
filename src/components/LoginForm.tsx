import React, { useState } from 'react';
import { User, Lock, ArrowRight, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';
import { Student, FacultyUser, UserRole } from '../types';

interface LoginFormProps {
  onLoginSuccess: (role: UserRole, user: Student | FacultyUser) => void;
  onNavigateRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onLoginSuccess,
  onNavigateRegister,
}) => {
  const [role, setRole] = useState<'student' | 'faculty'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed. Please check your credentials.');
      }

      onLoginSuccess(data.role, data.user);
    } catch (err: any) {
      setError(err.message || 'Unable to connect to server.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = (demoEmail: string, demoPass: string, demoRole: 'student' | 'faculty') => {
    setRole(demoRole);
    setEmail(demoEmail);
    setPassword(demoPass);
    setError(null);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-semibold uppercase tracking-wider mb-2 border border-blue-100">
            {role === 'student' ? 'Student Portal Access' : 'Faculty Administration'}
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            Account Sign In
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Access your course assignments, records, and submissions
          </p>
        </div>

        {/* Role Switcher */}
        <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl mb-6 border border-slate-200">
          <button
            type="button"
            id="login-tab-student"
            onClick={() => {
              setRole('student');
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
              role === 'student'
                ? 'bg-white text-blue-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            Student Login
          </button>
          <button
            type="button"
            id="login-tab-faculty"
            onClick={() => {
              setRole('faculty');
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all ${
              role === 'faculty'
                ? 'bg-white text-blue-900 shadow-xs border border-slate-200'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Faculty Login
          </button>
        </div>

        {/* Error alert */}
        {error && (
          <div className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm mb-4">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              {role === 'student' ? 'Institutional Student Email' : 'Faculty Email ID'}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  role === 'student'
                    ? 'e.g. rahul.sharma@college.edu'
                    : 'faculty@college.edu'
                }
                className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-blue-600 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-3 focus:ring-blue-100 transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-9 pr-3.5 py-2.5 bg-slate-50 hover:bg-white focus:bg-white border border-slate-300 focus:border-blue-600 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-3 focus:ring-blue-100 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            id="login-submit-btn"
            disabled={isLoading}
            className="w-full mt-2 py-2.5 px-4 bg-blue-900 hover:bg-blue-800 active:bg-blue-950 text-white font-semibold text-sm rounded-lg shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
          >
            {isLoading ? (
              <span>Signing in...</span>
            ) : (
              <>
                <span>Sign In to Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Fast-login options */}
        <div className="mt-6 pt-5 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Quick Test Credentials
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              id="demo-student-1"
              onClick={() =>
                handleDemoFill('rahul.sharma@college.edu', 'password123', 'student')
              }
              className="text-left px-2.5 py-2 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-xs text-slate-700 transition-colors"
            >
              <div className="font-semibold text-slate-900">👨‍🎓 Rahul (CSE)</div>
              <div className="text-[11px] text-slate-500 font-mono">21CS045 (Demo)</div>
            </button>
            <button
              type="button"
              id="demo-faculty-1"
              onClick={() =>
                handleDemoFill('faculty@college.edu', 'faculty123', 'faculty')
              }
              className="text-left px-2.5 py-2 rounded-lg bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-xs text-slate-700 transition-colors"
            >
              <div className="font-semibold text-slate-900">👨‍🏫 Faculty Demo</div>
              <div className="text-[11px] text-slate-500">Dr. Sharma (HOD)</div>
            </button>
          </div>
        </div>

        {/* Registration Footer Link */}
        <div className="mt-5 text-center text-xs text-slate-600">
          Not yet enrolled?{' '}
          <button
            type="button"
            id="login-to-register-link"
            onClick={onNavigateRegister}
            className="font-semibold text-blue-800 hover:text-blue-900 hover:underline cursor-pointer ml-1"
          >
            Create a Student Account
          </button>
        </div>
      </div>
    </div>
  );
};
