/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Bell, Sun, Moon, LogOut, User, Menu, ShieldAlert } from 'lucide-react';
import { useHostel } from '../context/HostelContext';

interface NavbarProps {
  onSearchChange: (query: string) => void;
  searchQuery: string;
  toggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSearchChange, searchQuery, toggleSidebar }) => {
  const { currentUser, logout, leaves, fees } = useHostel();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Notification items from pending leaves and overdue fees
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').slice(0, 3);
  const pendingFees = fees.filter(f => f.status === 'Overdue').slice(0, 2);
  const notificationsCount = pendingLeaves.length + pendingFees.length;

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    // Simulating dark mode class on document element
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-6 shrink-0 shadow-xs">
      {/* Left side: mobile toggle & System badge */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden cursor-pointer"
          id="sidebar-toggle"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden items-center gap-2 sm:flex">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">System Online</span>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="relative w-80 md:w-96">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
          <Search className="h-4.5 w-4.5" />
        </span>
        <input
          type="text"
          placeholder="Search students, rooms, or transactions..."
          className="block w-full pl-10 pr-12 py-2 border border-slate-200 rounded-lg bg-slate-50 text-sm font-medium text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {searchQuery && (
          <button 
            onClick={() => onSearchChange("")}
            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 md:gap-4">
        {/* Dark Mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="rounded-lg p-2 text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition-colors cursor-pointer"
          title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {isDarkMode ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-lg p-2 text-slate-400 hover:text-blue-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Bell className="h-5 w-5" />
            {notificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-extrabold text-white ring-2 ring-white">
                {notificationsCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lg ring-1 ring-black/5 animate-in fade-in slide-in-from-top-2 duration-200 z-50">
              <div className="border-b border-slate-100 px-3 py-2 font-bold text-slate-800 text-xs">
                Notifications ({notificationsCount})
              </div>
              <div className="max-h-72 overflow-y-auto py-1">
                {pendingLeaves.map(leave => (
                  <div key={leave.id} className="flex flex-col border-b border-slate-50 px-3 py-2 text-xs hover:bg-slate-50 text-left">
                    <div className="flex items-center justify-between text-slate-800 font-semibold">
                      <span>Leave Request</span>
                      <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-normal">Pending</span>
                    </div>
                    <p className="text-slate-500 mt-1">{leave.studentName} applied for {leave.days} days.</p>
                  </div>
                ))}
                {pendingFees.map(fee => (
                  <div key={fee.id} className="flex flex-col border-b border-slate-50 px-3 py-2 text-xs hover:bg-slate-50 text-left">
                    <div className="flex items-center justify-between text-red-600 font-semibold">
                      <span className="flex items-center gap-1"><ShieldAlert className="h-3.5 w-3.5" /> Fee Overdue</span>
                      <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-normal">${fee.dueAmount}</span>
                    </div>
                    <p className="text-slate-500 mt-1">{fee.studentName} - Room {fee.roomNumber}</p>
                  </div>
                ))}
                {notificationsCount === 0 && (
                  <p className="text-center text-slate-400 py-6 text-xs">No pending notifications</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile menu */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2.5 rounded-lg p-1 hover:bg-slate-50 transition-colors focus:outline-hidden cursor-pointer"
          >
            <img
              src={currentUser?.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop"}
              alt="Profile"
              className="h-8 w-8 rounded-full border border-slate-200 object-cover"
            />
            <div className="hidden text-left md:block">
              <p className="text-xs font-bold text-slate-800">{currentUser?.name}</p>
              <p className="text-[10px] text-slate-400 font-medium capitalize">{currentUser?.type}</p>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg ring-1 ring-black/5 z-50">
              <div className="border-b border-slate-100 px-3 py-2 text-xs text-left">
                <p className="font-bold text-slate-800">{currentUser?.name}</p>
                <p className="text-slate-400 text-[10px] truncate">{currentUser?.type === 'admin' ? currentUser.username : currentUser?.id}</p>
              </div>
              <button
                onClick={logout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
