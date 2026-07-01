/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Navbar } from '../components/Navbar';
import { useHostel } from '../context/HostelContext';

export const DashboardLayout: React.FC = () => {
  const { currentUser, isLoading } = useHostel();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();
  const navigate = useNavigate();

  // Route guarding: redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !currentUser) {
      navigate('/login');
    }
  }, [currentUser, isLoading, navigate]);

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    
    // Auto redirect to Students page if user starts typing a global search (Admin mode)
    if (query && currentUser?.type === 'admin' && location.pathname !== '/admin/students') {
      navigate('/admin/students');
    }
  };

  // Clear query on page transition unless we are on the students page
  useEffect(() => {
    if (location.pathname !== '/admin/students') {
      setSearchQuery("");
    }
  }, [location.pathname]);

  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          <p className="text-sm font-semibold text-slate-500">Loading Hostel Residence ERP...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) return null;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#F8FAFC] font-sans text-slate-800">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Pane */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Navbar 
          onSearchChange={handleSearchChange} 
          searchQuery={searchQuery}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
        />
        
        {/* Scrollable Viewport Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="mx-auto w-full max-w-7xl">
            {/* The routed content gets injected here, passing the current search query as context if needed */}
            <Outlet context={{ searchQuery, setSearchQuery }} />
          </div>
        </main>
      </div>
    </div>
  );
};
