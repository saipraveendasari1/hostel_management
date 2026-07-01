/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Utensils, ChefHat, Edit2, Check, Save, UserCheck, Calendar, 
  Sparkles, ShieldCheck, AlertTriangle, FileSpreadsheet, X, RefreshCw, Search 
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { WeeklyMenu, MealMenu, MessAttendance } from '../../types';

export const FoodManagement: React.FC = () => {
  const { 
    students, leaves, weeklyMenu, updateWeeklyMenu, 
    attendance, saveMessAttendance 
  } = useHostel();

  // Active Tab: 'dashboard' | 'menu' | 'attendance'
  const [activeTab, setActiveTab] = useState<'dashboard' | 'menu' | 'attendance'>('dashboard');

  // Meal Editing State
  const [editingDay, setEditingDay] = useState<keyof WeeklyMenu | null>(null);
  const [editingMealType, setEditingMealType] = useState<keyof MealMenu | null>(null);
  const [editContent, setEditContent] = useState("");

  // Mess Attendance State
  const [attendanceSearch, setAttendanceSearch] = useState("");
  const [activeAttendanceList, setActiveAttendanceList] = useState<MessAttendance[]>([]);

  // 1. Food Preparation Dashboard calculations
  const totalHostelStudents = students.length;
  const checkedOutCount = students.filter(s => s.currentStatus === 'Checked Out').length;
  const activeResidentsCount = totalHostelStudents - checkedOutCount;
  const studentsOnLeave = students.filter(s => s.currentStatus === 'On Leave').length;
  const studentsPresent = activeResidentsCount - studentsOnLeave;

  const vegStudentsCount = students.filter(s => s.foodPreference === 'Veg' && s.currentStatus !== 'Checked Out').length;
  const nonVegStudentsCount = activeResidentsCount - vegStudentsCount;

  // Meal counts (each present student eats 3 meals)
  const breakfastCount = studentsPresent;
  const lunchCount = studentsPresent;
  const dinnerCount = studentsPresent;
  const totalMealsToPrepareToday = breakfastCount + lunchCount + dinnerCount;

  const vegPresent = students.filter(s => s.foodPreference === 'Veg' && s.currentStatus === 'In Hostel').length;
  const nonVegPresent = studentsPresent - vegPresent;

  // Tomorrow's menu lookup
  const tomorrowDay: keyof WeeklyMenu = "Thursday"; // Since today is Wednesday, July 1st 2026 is Wednesday, tomorrow is Thursday

  // Initialize today's attendance checklist from context or generate fresh
  useMemo(() => {
    const today = '2026-07-01';
    const existing = attendance.filter(a => a.date === today);
    if (existing.length > 0) {
      setActiveAttendanceList(existing);
    } else {
      // Create fresh list for first 50 residents for demo performance
      const fresh: MessAttendance[] = students.slice(0, 50).filter(s => s.currentStatus !== 'Checked Out').map(s => {
        const isOnLeave = s.currentStatus === 'On Leave';
        return {
          id: `ATT2026${1000 + Math.random()}`,
          studentId: s.id,
          studentName: s.name,
          roomNumber: s.roomNumber,
          date: today,
          breakfast: isOnLeave ? 'On Leave' : 'Present',
          lunch: isOnLeave ? 'On Leave' : 'Present',
          dinner: isOnLeave ? 'On Leave' : 'Present'
        };
      });
      setActiveAttendanceList(fresh);
    }
  }, [attendance, students]);

  // Handle Edit Meal Save
  const handleEditMealSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDay && editingMealType) {
      updateWeeklyMenu(editingDay, editingMealType, editContent);
      setEditingDay(null);
      setEditingMealType(null);
    }
  };

  const handleOpenEditMeal = (day: keyof WeeklyMenu, mealType: keyof MealMenu, currentText: string) => {
    setEditingDay(day);
    setEditingMealType(mealType);
    setEditContent(currentText);
  };

  // Toggle single attendance value
  const handleToggleAttendance = (studentId: string, meal: 'breakfast' | 'lunch' | 'dinner', value: 'Present' | 'Absent') => {
    setActiveAttendanceList(prev => prev.map(item => {
      if (item.studentId === studentId && item[meal] !== 'On Leave') {
        return {
          ...item,
          [meal]: value
        };
      }
      return item;
    }));
  };

  // Save current checklist
  const handleSaveAttendance = () => {
    saveMessAttendance(activeAttendanceList);
    alert("Mess Attendance checklist saved securely and synced to administrative logs!");
  };

  // Generated filter for attendance table
  const filteredAttendance = useMemo(() => {
    return activeAttendanceList.filter(item => 
      item.studentName.toLowerCase().includes(attendanceSearch.toLowerCase()) ||
      item.studentId.toLowerCase().includes(attendanceSearch.toLowerCase()) ||
      item.roomNumber.includes(attendanceSearch)
    );
  }, [activeAttendanceList, attendanceSearch]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="text-left">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Food Mess & Culinary Board</h1>
        <p className="text-xs text-slate-500">Coordinate dining plans, audit meal portions based on real-time leave status, and record mess attendance.</p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex rounded-xl bg-slate-100 p-1 shrink-0 font-bold max-w-md">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs transition-all cursor-pointer ${
            activeTab === 'dashboard'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <ChefHat className="h-4 w-4" />
          Kitchen Analytics
        </button>
        <button
          onClick={() => setActiveTab('menu')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs transition-all cursor-pointer ${
            activeTab === 'menu'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Calendar className="h-4 w-4" />
          Weekly Menu
        </button>
        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs transition-all cursor-pointer ${
            activeTab === 'attendance'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <UserCheck className="h-4 w-4" />
          Mess Attendance
        </button>
      </div>

      {/* 1. KITCHEN ANALYTICS DASHBOARD */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            
            {/* Total Active Residents */}
            <div className="rounded-xl border border-slate-150 bg-white p-4 shadow-xs text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Active Residents</span>
              <span className="block text-xl font-extrabold text-slate-800 mt-1">{activeResidentsCount} residents</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Excluding checked out</span>
            </div>

            {/* Students on Leave */}
            <div className="rounded-xl border border-slate-150 bg-white p-4 shadow-xs text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Excused Leaves Today</span>
              <span className="block text-xl font-extrabold text-amber-600 mt-1">-{studentsOnLeave} heads</span>
              <span className="text-[10px] text-amber-500 font-semibold mt-1 block">Meals automatically reduced</span>
            </div>

            {/* Students Present */}
            <div className="rounded-xl border border-slate-150 bg-white p-4 shadow-xs text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-extrabold">Dining Portion Heads</span>
              <span className="block text-xl font-extrabold text-blue-600 mt-1">{studentsPresent} Present</span>
              <span className="text-[10px] text-slate-400 mt-1 block">Expected at tables</span>
            </div>

            {/* Meals To Prepare */}
            <div className="rounded-xl border border-slate-150 bg-white p-4 shadow-xs text-left col-span-2 sm:col-span-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Meals To Prepare Today</span>
              <span className="block text-xl font-extrabold text-slate-800 mt-1">{totalMealsToPrepareToday} meals</span>
              <span className="text-[10px] text-slate-400 mt-1 block">3 meals * {studentsPresent} present</span>
            </div>

          </div>

          {/* Detailed Portion Split Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Split breakdown details */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2 text-left">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3.5 mb-4">Portion Planning Portals</h3>
              
              <div className="space-y-4">
                {/* Diet Splits */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                    <span>Vegetarian Diets Portion</span>
                    <span className="text-emerald-600">{vegPresent} Portions ({Math.round(vegPresent/studentsPresent*100)}%)</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(vegPresent/studentsPresent)*100}%` }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                    <span>Non-Vegetarian Diets Portion</span>
                    <span className="text-red-500">{nonVegPresent} Portions ({Math.round(nonVegPresent/studentsPresent*100)}%)</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-red-500 rounded-full" style={{ width: `${(nonVegPresent/studentsPresent)*100}%` }} />
                  </div>
                </div>
              </div>

              {/* Portion numbers list */}
              <div className="mt-6 grid grid-cols-3 gap-4 border-t border-slate-100 pt-5">
                <div className="bg-slate-50 rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Breakfast Count</span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1 block">{breakfastCount}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">{vegPresent} Veg / {nonVegPresent} NV</span>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Lunch Count</span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1 block">{lunchCount}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">{vegPresent} Veg / {nonVegPresent} NV</span>
                </div>
                <div className="bg-slate-50 rounded-xl p-3">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Dinner Count</span>
                  <span className="text-lg font-extrabold text-slate-800 mt-1 block">{dinnerCount}</span>
                  <span className="text-[9px] text-slate-400 block mt-0.5">{vegPresent} Veg / {nonVegPresent} NV</span>
                </div>
              </div>
            </div>

            {/* Special event cards */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between text-left">
              <div>
                <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-1.5">
                  <Sparkles className="h-4.5 w-4.5 text-blue-500" />
                  Special Mess Events
                </h3>

                <div className="space-y-4 text-xs font-semibold">
                  <div className="rounded-xl bg-blue-50/40 border border-blue-100 p-3.5">
                    <h4 className="text-xs font-extrabold text-blue-700">Upcoming Festival Feast</h4>
                    <p className="text-slate-600 mt-1 font-medium text-[11px]">4th July BBQ special planned for Independence Day. Dinner porting splits will accommodate guest entries.</p>
                  </div>

                  <div className="rounded-xl bg-amber-50/40 border border-amber-100 p-3.5">
                    <h4 className="text-xs font-extrabold text-amber-700 flex items-center gap-1">
                      <AlertTriangle className="h-4 w-4" /> Portions Buffer Warning
                    </h4>
                    <p className="text-slate-600 mt-1 font-medium text-[11px]">Standard kitchen buffering factors currently set at 5%. Portions are prepared to support up to 15 extra walkins.</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => alert("Portion override workflow: buffering coefficients saved.")}
                className="mt-6 w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Configure Portions Buffer
              </button>
            </div>
          </div>

          {/* Today's & Tomorrow's Cards */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 text-left">
            {/* Today */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
                <span>Today's Culinary Menu</span>
                <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-bold">Wednesday</span>
              </h3>
              {weeklyMenu && (
                <div className="space-y-3.5 text-xs font-medium text-slate-600">
                  <div>
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Breakfast</h4>
                    <p className="mt-0.5 text-slate-700">{weeklyMenu.Wednesday.breakfast}</p>
                  </div>
                  <div>
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Lunch</h4>
                    <p className="mt-0.5 text-slate-700">{weeklyMenu.Wednesday.lunch}</p>
                  </div>
                  <div>
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Dinner</h4>
                    <p className="mt-0.5 text-slate-700">{weeklyMenu.Wednesday.dinner}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Tomorrow */}
            <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
                <span>Tomorrow's Culinary Menu</span>
                <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">Thursday</span>
              </h3>
              {weeklyMenu && (
                <div className="space-y-3.5 text-xs font-medium text-slate-600">
                  <div>
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Breakfast</h4>
                    <p className="mt-0.5 text-slate-700">{weeklyMenu.Thursday.breakfast}</p>
                  </div>
                  <div>
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Lunch</h4>
                    <p className="mt-0.5 text-slate-700">{weeklyMenu.Thursday.lunch}</p>
                  </div>
                  <div>
                    <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Dinner</h4>
                    <p className="mt-0.5 text-slate-700">{weeklyMenu.Thursday.dinner}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. WEEKLY MENU PLANNER GRID */}
      {activeTab === 'menu' && weeklyMenu && (
        <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs whitespace-nowrap table-fixed">
              <thead className="bg-slate-50 border-b border-slate-200/60">
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="px-5 py-4 w-32">Day</th>
                  <th className="px-5 py-4 w-64">Breakfast Details</th>
                  <th className="px-5 py-4 w-64">Lunch Details</th>
                  <th className="px-5 py-4 w-48">Tea Snacks Details</th>
                  <th className="px-5 py-4 w-64">Dinner Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                {(Object.keys(weeklyMenu) as Array<keyof WeeklyMenu>).map((day) => {
                  const dayMenu = weeklyMenu[day];

                  return (
                    <tr key={day} className="hover:bg-slate-50/40">
                      {/* Day Label */}
                      <td className="px-5 py-4 font-bold text-slate-900 text-sm">{day}</td>

                      {/* Breakfast */}
                      <td className="px-5 py-4 whitespace-normal text-[11px] leading-relaxed group relative">
                        <span>{dayMenu.breakfast}</span>
                        <button
                          onClick={() => handleOpenEditMeal(day, 'breakfast', dayMenu.breakfast)}
                          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 rounded-lg p-1 bg-blue-50 text-blue-600 border border-blue-100 cursor-pointer"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                      </td>

                      {/* Lunch */}
                      <td className="px-5 py-4 whitespace-normal text-[11px] leading-relaxed group relative">
                        <span>{dayMenu.lunch}</span>
                        <button
                          onClick={() => handleOpenEditMeal(day, 'lunch', dayMenu.lunch)}
                          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 rounded-lg p-1 bg-blue-50 text-blue-600 border border-blue-100 cursor-pointer"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                      </td>

                      {/* Snacks */}
                      <td className="px-5 py-4 whitespace-normal text-[11px] leading-relaxed group relative">
                        <span>{dayMenu.snacks}</span>
                        <button
                          onClick={() => handleOpenEditMeal(day, 'snacks', dayMenu.snacks)}
                          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 rounded-lg p-1 bg-blue-50 text-blue-600 border border-blue-100 cursor-pointer"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                      </td>

                      {/* Dinner */}
                      <td className="px-5 py-4 whitespace-normal text-[11px] leading-relaxed group relative">
                        <span>{dayMenu.dinner}</span>
                        <button
                          onClick={() => handleOpenEditMeal(day, 'dinner', dayMenu.dinner)}
                          className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 rounded-lg p-1 bg-blue-50 text-blue-600 border border-blue-100 cursor-pointer"
                        >
                          <Edit2 className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. MESS ATTENDANCE SHEET */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Table Search bar */}
            <div className="flex max-w-sm flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search dining list (Name, Room, ID)..."
                className="w-full bg-transparent text-xs text-slate-700 outline-hidden placeholder-slate-400"
                value={attendanceSearch}
                onChange={(e) => setAttendanceSearch(e.target.value)}
              />
            </div>

            {/* Attendance actions */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  alert("Meal Summary Statistics:\nTotal Present dining count: " + activeAttendanceList.length + "\nExcused on leave: " + studentsOnLeave + "\nEstimated plate waste: ~3.5%");
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer flex items-center gap-1.5"
              >
                <FileSpreadsheet className="h-4 w-4 text-emerald-500" />
                Generate Meal Summary
              </button>
              <button
                onClick={handleSaveAttendance}
                className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700 cursor-pointer flex items-center gap-1.5"
              >
                <Save className="h-4 w-4" />
                Save Attendance
              </button>
            </div>
          </div>

          {/* Checklist table */}
          <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs whitespace-nowrap">
                <thead className="bg-slate-50 border-b border-slate-200/60">
                  <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="px-5 py-4">Student</th>
                    <th className="px-5 py-4">Room</th>
                    <th className="px-5 py-4 text-center">Breakfast Portions</th>
                    <th className="px-5 py-4 text-center">Lunch Portions</th>
                    <th className="px-5 py-4 text-center">Dinner Portions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
                  {filteredAttendance.map((item) => (
                    <tr key={item.studentId} className="hover:bg-slate-50/40">
                      {/* Name */}
                      <td className="px-5 py-3">
                        <span className="font-bold text-slate-900 block text-xs">{item.studentName}</span>
                        <span className="text-[9px] font-mono font-bold text-slate-400">{item.studentId}</span>
                      </td>

                      {/* Room */}
                      <td className="px-5 py-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-600">Room {item.roomNumber || 'N/A'}</span>
                      </td>

                      {/* Breakfast */}
                      <td className="px-5 py-3 text-center">
                        {item.breakfast === 'On Leave' ? (
                          <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-1 rounded font-bold">On Leave</span>
                        ) : (
                          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                            <button
                              onClick={() => handleToggleAttendance(item.studentId, 'breakfast', 'Present')}
                              className={`rounded-md px-2 py-0.5 text-[9px] font-bold cursor-pointer ${
                                item.breakfast === 'Present' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() => handleToggleAttendance(item.studentId, 'breakfast', 'Absent')}
                              className={`rounded-md px-2 py-0.5 text-[9px] font-bold cursor-pointer ${
                                item.breakfast === 'Absent' ? 'bg-red-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              Absent
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Lunch */}
                      <td className="px-5 py-3 text-center">
                        {item.lunch === 'On Leave' ? (
                          <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-1 rounded font-bold">On Leave</span>
                        ) : (
                          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                            <button
                              onClick={() => handleToggleAttendance(item.studentId, 'lunch', 'Present')}
                              className={`rounded-md px-2 py-0.5 text-[9px] font-bold cursor-pointer ${
                                item.lunch === 'Present' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() => handleToggleAttendance(item.studentId, 'lunch', 'Absent')}
                              className={`rounded-md px-2 py-0.5 text-[9px] font-bold cursor-pointer ${
                                item.lunch === 'Absent' ? 'bg-red-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              Absent
                            </button>
                          </div>
                        )}
                      </td>

                      {/* Dinner */}
                      <td className="px-5 py-3 text-center">
                        {item.dinner === 'On Leave' ? (
                          <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-1 rounded font-bold">On Leave</span>
                        ) : (
                          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                            <button
                              onClick={() => handleToggleAttendance(item.studentId, 'dinner', 'Present')}
                              className={`rounded-md px-2 py-0.5 text-[9px] font-bold cursor-pointer ${
                                item.dinner === 'Present' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              Present
                            </button>
                            <button
                              onClick={() => handleToggleAttendance(item.studentId, 'dinner', 'Absent')}
                              className={`rounded-md px-2 py-0.5 text-[9px] font-bold cursor-pointer ${
                                item.dinner === 'Absent' ? 'bg-red-500 text-white shadow-xs' : 'text-slate-500 hover:text-slate-700'
                              }`}
                            >
                              Absent
                            </button>
                          </div>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MEAL DIALOG MODAL */}
      {editingDay && editingMealType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => { setEditingDay(null); setEditingMealType(null); }}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 capitalize">Edit Meal Menu</h3>
            <p className="text-xs text-slate-400 mt-0.5">{editingDay} &bull; {editingMealType} configuration</p>

            <form onSubmit={handleEditMealSave} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Meal Description</label>
                <textarea
                  className="mt-1.5 w-full h-24 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white font-semibold resize-none"
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                />
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => { setEditingDay(null); setEditingMealType(null); }}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
                >
                  <Save className="h-4 w-4" />
                  Save Meal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
