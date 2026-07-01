/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, KeyRound, User, Eye, EyeOff, ShieldCheck, HelpCircle } from 'lucide-react';
import { useHostel } from '../context/HostelContext';

export const Login: React.FC = () => {
  const { loginAdmin, loginStudent, currentUser } = useHostel();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'admin' | 'student'>('admin');
  const [username, setUsername] = useState('admin');
  const [studentId, setStudentId] = useState('STU20260001');
  const [password, setPassword] = useState('admin123');
  
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    // If already logged in, redirect based on role
    if (currentUser) {
      if (currentUser.type === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/student/dashboard');
      }
    }
  }, [currentUser, navigate]);

  // Adjust default values based on active tab
  const handleTabChange = (tab: 'admin' | 'student') => {
    setActiveTab(tab);
    setError("");
    setSuccess("");
    if (tab === 'admin') {
      setUsername('admin');
      setPassword('admin123');
    } else {
      setPassword('student123');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (activeTab === 'admin') {
      if (!username || !password) {
        setError("Please enter username and password.");
        return;
      }
      const ok = loginAdmin(username, password);
      if (ok) {
        setSuccess("Admin authenticated successfully! Redirecting...");
        setTimeout(() => navigate('/admin/dashboard'), 1000);
      } else {
        setError("Invalid admin username or password (hint: admin / admin123).");
      }
    } else {
      if (!studentId || !password) {
        setError("Please enter student ID and password.");
        return;
      }
      const ok = loginStudent(studentId, password);
      if (ok) {
        setSuccess("Student authenticated successfully! Redirecting...");
        setTimeout(() => navigate('/student/dashboard'), 1000);
      } else {
        setError("Invalid student credentials (hint: STU20260001 / student123).");
      }
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 md:px-6">
      {/* Visual background accents */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-blue-100/40 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-indigo-100/40 blur-3xl" />

      <div className="relative w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xl shadow-slate-100/50 md:p-8">
        {/* Header logo / details */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-200">
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Residence Portal
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Stanford Graduate Housing & Residence ERP
          </p>
        </div>

        {/* Tab Selection */}
        <div className="mt-8 flex rounded-xl bg-slate-100 p-1">
          <button
            onClick={() => handleTabChange('admin')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all ${
              activeTab === 'admin'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Portal
          </button>
          <button
            onClick={() => handleTabChange('student')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-semibold transition-all ${
              activeTab === 'student'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <User className="h-4 w-4" />
            Student Portal
          </button>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-100 p-3 text-xs font-semibold text-red-600">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 rounded-xl bg-green-50 border border-green-100 p-3 text-xs font-semibold text-green-600 animate-pulse">
            {success}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {activeTab === 'admin' ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Username
              </label>
              <div className="relative mt-1.5 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-1 focus-within:ring-blue-500">
                <User className="h-4.5 w-4.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Enter admin username"
                  className="ml-2 w-full bg-transparent text-sm text-slate-700 outline-hidden placeholder:text-slate-400"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Student ID
              </label>
              <div className="relative mt-1.5 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-1 focus-within:ring-blue-500">
                <User className="h-4.5 w-4.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g., STU20260001"
                  className="ml-2 w-full bg-transparent text-sm text-slate-700 outline-hidden placeholder:text-slate-400"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Password
              </label>
              {activeTab === 'admin' && (
                <button
                  type="button"
                  onClick={() => alert("Demo Password recovery: Use standard username 'admin' and password 'admin123'.")}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <div className="relative mt-1.5 flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-1 focus-within:ring-blue-500">
              <KeyRound className="h-4.5 w-4.5 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter account password"
                className="ml-2 w-full bg-transparent text-sm text-slate-700 outline-hidden placeholder:text-slate-400"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
              </button>
            </div>
          </div>

          {activeTab === 'admin' && (
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                  className="h-4 w-4 rounded-sm border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Remember Me
              </label>
            </div>
          )}

          <button
            type="submit"
            className="mt-2 w-full rounded-xl bg-blue-600 py-3 text-sm font-bold text-white hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all active:scale-98"
          >
            Authenticate Portal
          </button>
        </form>

        {/* Credential hints box */}
        <div className="mt-6 rounded-xl bg-slate-50 border border-slate-100 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
            <HelpCircle className="h-4 w-4 text-blue-500" />
            <span>Developer Login Credentials:</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px] text-slate-500">
            <div>
              <p className="font-bold text-slate-700">Admin Mode:</p>
              <p>Username: <code className="bg-slate-200/60 px-1 py-0.5 rounded">admin</code></p>
              <p>Password: <code className="bg-slate-200/60 px-1 py-0.5 rounded">admin123</code></p>
            </div>
            <div>
              <p className="font-bold text-slate-700">Student Mode:</p>
              <p>ID: <code className="bg-slate-200/60 px-1 py-0.5 rounded">STU20260001</code></p>
              <p>Password: <code className="bg-slate-200/60 px-1 py-0.5 rounded">student123</code></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
