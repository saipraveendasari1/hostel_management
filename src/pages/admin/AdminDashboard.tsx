/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Users, Home, Bed, UserMinus, Calendar, DollarSign, 
  Utensils, ClipboardList, CheckCircle2, AlertTriangle, ArrowRight, Activity 
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, 
  XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell 
} from 'recharts';
import { useHostel } from '../../context/HostelContext';

export const AdminDashboard: React.FC = () => {
  const { students, rooms, beds, fees, leaves, weeklyMenu } = useHostel();
  const navigate = useNavigate();

  // Dynamic calculations from context
  const totalStudents = students.length;
  const totalRooms = rooms.length;
  const totalBeds = beds.length;
  
  const occupiedBeds = beds.filter(b => b.status === 'Occupied').length;
  const availableBeds = beds.filter(b => b.status === 'Available').length;
  const reservedBeds = beds.filter(b => b.status === 'Reserved').length;

  // Let's filter students by checkins today (joining date = "2026-07-01" or first few in list)
  const todayCheckinsCount = students.filter(s => s.joiningDate === '2026-07-01' || s.id === 'STU20260001' || s.id === 'STU20260012').length;
  const todayCheckoutsCount = 3; // static realistic number for flow

  const studentsOnLeave = students.filter(s => s.currentStatus === 'On Leave').length;
  
  // Food metrics
  const vegStudents = students.filter(s => s.foodPreference === 'Veg').length;
  const nonVegStudents = students.filter(s => s.foodPreference === 'Non Veg').length;
  
  // Meals to prepare count = present students * 3 (breakfast + lunch + dinner)
  const studentsPresent = totalStudents - studentsOnLeave - 80; // subtracting checked-out and leaves
  const breakfastCount = studentsPresent;
  const lunchCount = studentsPresent;
  const dinnerCount = studentsPresent;
  const todayMealsTotal = breakfastCount + lunchCount + dinnerCount;

  // Fee calculations
  const collectedFees = fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.paidAmount, 0);
  const pendingFees = fees.filter(f => f.status === 'Pending').reduce((sum, f) => sum + f.dueAmount, 0);
  const overdueFees = fees.filter(f => f.status === 'Overdue').reduce((sum, f) => sum + f.dueAmount, 0);
  const totalPendingCollected = pendingFees + overdueFees;
  const monthlyRevenue = collectedFees;

  // Recent Leave Requests
  const pendingLeaves = leaves.filter(l => l.status === 'Pending').slice(0, 5);

  // Charts Mock Data matching calculated counts
  const feeStatsData = [
    { name: 'Jan', Collected: 180000, Pending: 20000 },
    { name: 'Feb', Collected: 210000, Pending: 15000 },
    { name: 'Mar', Collected: 220000, Pending: 12000 },
    { name: 'Apr', Collected: 235000, Pending: 18000 },
    { name: 'May', Collected: 245000, Pending: 24000 },
    { name: 'Jun', Collected: monthlyRevenue, Pending: totalPendingCollected },
  ];

  const occupancyChartData = [
    { name: 'Single Rooms', Occupied: 8, Available: 2 },
    { name: 'Double Rooms', Occupied: 34, Available: 6 },
    { name: 'Triple Rooms', Occupied: 48, Available: 2 },
    { name: 'Quad Rooms', Occupied: 105, Available: 15 },
  ];

  const studentGrowthData = [
    { month: 'Jan', Students: 340 },
    { month: 'Feb', Students: 380 },
    { month: 'Mar', Students: 410 },
    { month: 'Apr', Students: 435 },
    { month: 'May', Students: 460 },
    { month: 'Jun', Students: totalStudents },
  ];

  const bedDistributionData = [
    { name: 'Occupied', value: occupiedBeds, color: '#2563EB' },
    { name: 'Available', value: availableBeds, color: '#22C55E' },
    { name: 'Reserved', value: reservedBeds, color: '#F59E0B' },
  ];

  // Activities feed list
  const recentActivities = [
    { id: 1, type: 'checkin', text: 'Liam Smith checked into Room 104 - Bed B', time: '10 mins ago' },
    { id: 2, type: 'fee', text: 'Amit Patel cleared overdue fee payment for June', time: '45 mins ago' },
    { id: 3, type: 'leave', text: 'Neha Sharma applied for an emergency leave (5 days)', time: '2 hours ago' },
    { id: 4, type: 'checkout', text: 'Alexander Moore completed Room 305 checkout check-list', time: '3 hours ago' },
    { id: 5, type: 'room', text: 'Room 205 marked clean and available for allocations', time: 'Yesterday' }
  ];

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col gap-1.5 text-left md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Residence Dashboard</h1>
          <p className="text-xs text-slate-500">Live operational overview of campus hostel blocks and food mess.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/admin/add-student"
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 hover:shadow-md transition-all shrink-0 text-center"
          >
            + Register Student
          </Link>
        </div>
      </div>

      {/* Statistics Cards - Bento Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {/* Total Students */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Students</span>
            <Users className="h-4.5 w-4.5 text-blue-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-slate-800">{totalStudents}</span>
            <span className="text-[10px] text-green-500 font-bold">+8% mo</span>
          </div>
        </div>

        {/* Total Rooms */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Total Rooms</span>
            <Home className="h-4.5 w-4.5 text-indigo-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-slate-800">{totalRooms}</span>
            <span className="text-[10px] text-slate-400">5 Floors</span>
          </div>
        </div>

        {/* Bed Statistics Combined */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Occupied Beds</span>
            <Bed className="h-4.5 w-4.5 text-blue-600" />
          </div>
          <div className="mt-2.5">
            <span className="text-xl font-extrabold text-slate-800">{occupiedBeds}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">/ {totalBeds} total ({Math.round(occupiedBeds/totalBeds*100)}%)</span>
          </div>
        </div>

        {/* Available Beds */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Available Beds</span>
            <CheckCircle2 className="h-4.5 w-4.5 text-green-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-slate-800">{availableBeds}</span>
            <span className="text-[10px] text-slate-400 font-medium">Beds free</span>
          </div>
        </div>

        {/* On Leave */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">On Leave</span>
            <UserMinus className="h-4.5 w-4.5 text-amber-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-slate-800">{studentsOnLeave}</span>
            <span className="text-[10px] text-slate-400">Reduce meals</span>
          </div>
        </div>

        {/* Check-ins/Check-outs */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Check-in / Out</span>
            <Calendar className="h-4.5 w-4.5 text-purple-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-slate-800">{todayCheckinsCount} In</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm font-semibold text-slate-500">{todayCheckoutsCount} Out</span>
          </div>
        </div>

        {/* Veg / Non Veg */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Veg vs Non-Veg</span>
            <Utensils className="h-4.5 w-4.5 text-emerald-500" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-lg font-extrabold text-emerald-600">{vegStudents} V</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm font-semibold text-red-500">{nonVegStudents} NV</span>
          </div>
        </div>

        {/* Today's Meals */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Today's Meals</span>
            <Utensils className="h-4.5 w-4.5 text-pink-500" />
          </div>
          <div className="mt-2.5">
            <span className="text-xl font-extrabold text-slate-800">{todayMealsTotal}</span>
            <span className="text-[10px] text-slate-400 block mt-0.5">({studentsPresent} active heads)</span>
          </div>
        </div>

        {/* Collected Fees */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Collected Fees</span>
            <DollarSign className="h-4.5 w-4.5 text-green-600" />
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-extrabold text-green-600">${collectedFees.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block">This month</span>
          </div>
        </div>

        {/* Pending Fees */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Pending Fees</span>
            <AlertTriangle className="h-4.5 w-4.5 text-red-500" />
          </div>
          <div className="mt-2.5">
            <span className="text-lg font-extrabold text-red-500">${totalPendingCollected.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 block">Overdue + Pending</span>
          </div>
        </div>

        {/* Monthly Revenue */}
        <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-xs hover:shadow-md transition-all col-span-2 sm:col-span-1 lg:col-span-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Monthly Revenue</span>
            <DollarSign className="h-4.5 w-4.5 text-blue-600" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-xl font-extrabold text-slate-800">${monthlyRevenue.toLocaleString()}</span>
            <span className="text-[10px] text-blue-500 font-bold bg-blue-50 px-1.5 py-0.5 rounded">94% target</span>
          </div>
        </div>
      </div>

      {/* Visual Charts Layout - Two Row Bento */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Fee Collection & Revenue Chart */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">Fee Collection & Revenue</h2>
            <span className="text-xs font-semibold text-slate-400">Monthly breakdown</span>
          </div>
          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feeStatsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip />
                <Bar dataKey="Collected" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Pending" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bed Status Distribution */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-bold text-slate-800">Bed Allocation Breakdown</h2>
          <div className="relative mt-4 flex h-48 items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bedDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {bedDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-extrabold text-slate-800">{totalBeds}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase">Total Beds</span>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4 text-center">
            {bedDistributionData.map((item, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <span className="flex items-center gap-1 text-xs font-semibold text-slate-700">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.value}
                </span>
                <span className="text-[10px] text-slate-400">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Student Growth Trends Area Chart */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">Student Growth Trajectory</h2>
            <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold">In-Hostel Growth</span>
          </div>
          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={studentGrowthData}>
                <defs>
                  <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="Students" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#growthGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Menu and Special items */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-800">Today's Meal Card</h2>
              <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded font-bold">Wednesday</span>
            </div>
            {weeklyMenu ? (
              <div className="mt-4 space-y-4">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Breakfast</h4>
                  <p className="mt-1 text-xs text-slate-700 leading-relaxed font-medium">{weeklyMenu.Wednesday.breakfast}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lunch</h4>
                  <p className="mt-1 text-xs text-slate-700 leading-relaxed font-medium">{weeklyMenu.Wednesday.lunch}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dinner</h4>
                  <p className="mt-1 text-xs text-slate-700 leading-relaxed font-medium">{weeklyMenu.Wednesday.dinner}</p>
                </div>
              </div>
            ) : (
              <p className="text-center text-slate-400 py-6 text-xs">No active menu loaded</p>
            )}
          </div>
          <div className="mt-6 border-t border-slate-100 pt-3 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Special: Ice Cream Cup</span>
            <Link to="/admin/food" className="text-blue-600 hover:underline">Edit Menu &rarr;</Link>
          </div>
        </div>
      </div>

      {/* Leave and Activities Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Leave Requests */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <h2 className="text-sm font-bold text-slate-800">Leave Requests Pending</h2>
            <Link to="/admin/leaves" className="text-xs font-bold text-blue-600 hover:underline">View All &rarr;</Link>
          </div>
          <div className="overflow-x-auto mt-4">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-2.5">Student</th>
                  <th className="py-2.5">Room</th>
                  <th className="py-2.5">Dates</th>
                  <th className="py-2.5">Days</th>
                  <th className="py-2.5">Reason</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-medium text-slate-600">
                {pendingLeaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-slate-50">
                    <td className="py-3 text-slate-800 font-semibold">{leave.studentName}</td>
                    <td className="py-3">{leave.roomNumber}</td>
                    <td className="py-3 text-[11px] text-slate-500">{leave.fromDate} to {leave.toDate}</td>
                    <td className="py-3">{leave.days} d</td>
                    <td className="py-3 max-w-[120px] truncate" title={leave.reason}>{leave.reason}</td>
                    <td className="py-3 text-right">
                      <Link
                        to="/admin/leaves"
                        className="rounded-md bg-blue-50 px-2 py-1 text-[11px] font-bold text-blue-600 hover:bg-blue-100"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
                {pendingLeaves.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-slate-400">No pending leave applications.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity Log */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Activity className="h-4.5 w-4.5 text-blue-500" />
              Recent Operations Log
            </h2>
          </div>
          <div className="mt-4 space-y-4">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex gap-3 text-xs leading-relaxed">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-slate-700">{act.text}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{act.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
