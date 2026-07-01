/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { HostelProvider } from './context/HostelContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Login } from './pages/Login';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { StudentManagement } from './pages/admin/StudentManagement';
import { AddStudent } from './pages/admin/AddStudent';
import { RoomManagement } from './pages/admin/RoomManagement';
import { BedManagement } from './pages/admin/BedManagement';
import { FoodManagement } from './pages/admin/FoodManagement';
import { FeeManagement } from './pages/admin/FeeManagement';
import { LeaveManagement } from './pages/admin/LeaveManagement';
import { DocumentManagement } from './pages/admin/DocumentManagement';
import { Reports } from './pages/admin/Reports';
import { Settings } from './pages/admin/Settings';

// Student Pages
import { StudentDashboard } from './pages/student/StudentDashboard';

// Custom Animated 404 Page
const NotFound: React.FC = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl bg-blue-100 text-blue-600 shadow-xs mb-6">
        <span className="font-extrabold text-2xl">404</span>
      </div>
      <h2 className="text-xl font-extrabold text-slate-800">Page Not Found</h2>
      <p className="mt-1.5 text-xs text-slate-500 max-w-xs leading-relaxed">The requested administrative module is not declared in the active ERP bundle or access has expired.</p>
      <Link 
        to="/login"
        className="mt-6 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all cursor-pointer"
      >
        Back to Login Portal
      </Link>
    </div>
  );
};

export default function App() {
  return (
    <HostelProvider>
      <BrowserRouter>
        <Routes>
          {/* Root Redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Authentication Page */}
          <Route path="/login" element={<Login />} />

          {/* ADMIN MANAGEMENT PANEL */}
          <Route path="/admin" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="students" element={<StudentManagement />} />
            <Route path="add-student" element={<AddStudent />} />
            <Route path="rooms" element={<RoomManagement />} />
            <Route path="beds" element={<BedManagement />} />
            <Route path="food" element={<FoodManagement />} />
            <Route path="fees" element={<FeeManagement />} />
            <Route path="leaves" element={<LeaveManagement />} />
            <Route path="documents" element={<DocumentManagement />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* STUDENT LOUNGE PANEL */}
          <Route path="/student" element={<DashboardLayout />}>
            <Route index element={<Navigate to="/student/dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            {/* Student secondary tabs map to cohesive panels to prevent broken routes */}
            <Route path="profile" element={<StudentDashboard />} />
            <Route path="documents" element={<DocumentManagement />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          {/* Fallback 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </HostelProvider>
  );
}
