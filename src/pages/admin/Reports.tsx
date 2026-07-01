/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { 
  FileText, Download, TrendingUp, Home, Utensils, CalendarOff, 
  DollarSign, CheckSquare, Sparkles, Filter 
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';

export const Reports: React.FC = () => {
  const { students, rooms, fees, leaves } = useHostel();

  // Active Report Tab: 'revenue' | 'occupancy' | 'meals' | 'leaves'
  const [activeReport, setActiveReport] = useState<'revenue' | 'occupancy' | 'meals' | 'leaves'>('revenue');

  // Export handler simulation
  const handleExport = (format: 'PDF' | 'Excel') => {
    const filename = `Hostel_${activeReport.toUpperCase()}_Report_July_2026`;
    alert(`Generating audit report...\nFormat: ${format}\nFilename: ${filename}.${format === 'PDF' ? 'pdf' : 'xlsx'}\nStatus: Completed! Download started securely.`);
  };

  // Recharts Data 1: Revenue & Fee collections
  const revenueChartData = useMemo(() => {
    // Collect stats on our mock data
    const paidSum = fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.paidAmount, 0);
    const pendingSum = fees.filter(f => f.status === 'Pending').reduce((sum, f) => sum + f.dueAmount, 0);
    const overdueSum = fees.filter(f => f.status === 'Overdue').reduce((sum, f) => sum + f.dueAmount, 0);

    return [
      { name: 'Cleared Rent', amount: paidSum, fill: '#22C55E' },
      { name: 'Pending Balance', amount: pendingSum, fill: '#F59E0B' },
      { name: 'Overdue Arrears', amount: overdueSum, fill: '#EF4444' }
    ];
  }, [fees]);

  // Recharts Data 2: Occupancy splits (Floor wise)
  const occupancyChartData = useMemo(() => {
    const floors = [1, 2, 3, 4, 5];
    return floors.map(floor => {
      const floorRooms = rooms.filter(r => r.floor === floor);
      const capacity = floorRooms.reduce((sum, r) => sum + r.capacity, 0);
      const occupied = floorRooms.reduce((sum, r) => sum + r.occupiedBeds, 0);
      return {
        name: `Floor ${floor}`,
        Occupied: occupied,
        Available: capacity - occupied
      };
    });
  }, [rooms]);

  // Recharts Data 3: Meal splits (Veg vs Non Veg)
  const mealPrefChartData = useMemo(() => {
    const activeStudents = students.filter(s => s.currentStatus !== 'Checked Out');
    const vegCount = activeStudents.filter(s => s.foodPreference === 'Veg').length;
    const nonVegCount = activeStudents.length - vegCount;

    return [
      { name: 'Vegetarian', value: vegCount, color: '#10B981' },
      { name: 'Non-Vegetarian', value: nonVegCount, color: '#EF4444' }
    ];
  }, [students]);

  // Recharts Data 4: Leave Requests over months
  const leaveChartData = [
    { name: 'Jan', Approved: 12, Rejected: 2 },
    { name: 'Feb', Approved: 18, Rejected: 5 },
    { name: 'Mar', Approved: 24, Rejected: 3 },
    { name: 'Apr', Approved: 15, Rejected: 1 },
    { name: 'May', Approved: 35, Rejected: 8 },
    { name: 'Jun', Approved: 42, Rejected: 12 },
    { name: 'Jul', Approved: leaves.filter(l => l.status === 'Approved').length, Rejected: leaves.filter(l => l.status === 'Rejected').length }
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 text-left md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Academic & Financial Reports</h1>
          <p className="text-xs text-slate-500">Extract high-fidelity reports regarding finances, roommate ratios, meals, and vacation parameters.</p>
        </div>

        {/* Exports Panel */}
        <div className="flex gap-2">
          <button
            onClick={() => handleExport('Excel')}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="h-4 w-4 text-emerald-500" />
            <span>Export Excel</span>
          </button>
          <button
            onClick={() => handleExport('PDF')}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            <span>Export PDF Audit</span>
          </button>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex rounded-xl bg-slate-100 p-1 shrink-0 font-bold max-w-lg">
        <button
          onClick={() => setActiveReport('revenue')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs transition-all cursor-pointer ${
            activeReport === 'revenue' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <DollarSign className="h-4 w-4" />
          Revenue Ledger
        </button>
        <button
          onClick={() => setActiveReport('occupancy')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs transition-all cursor-pointer ${
            activeReport === 'occupancy' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Home className="h-4 w-4" />
          Occupancy Indicators
        </button>
        <button
          onClick={() => setActiveReport('meals')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs transition-all cursor-pointer ${
            activeReport === 'meals' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Utensils className="h-4 w-4" />
          Mess Statistics
        </button>
        <button
          onClick={() => setActiveReport('leaves')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-xs transition-all cursor-pointer ${
            activeReport === 'leaves' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <CalendarOff className="h-4 w-4" />
          Leaves Audit
        </button>
      </div>

      {/* 1. REVENUE REPORT PANEL */}
      {activeReport === 'revenue' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2 text-left">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Rent Collection Status splits</h3>
            <div className="h-80 w-full text-xs font-semibold">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#94A3B8" />
                  <YAxis stroke="#94A3B8" />
                  <Tooltip formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Amount']} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    {revenueChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick analysis checklist */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3">Ledger Highlights</h3>
            
            <div className="space-y-3 text-xs font-semibold text-slate-600">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Targeted Revenue Billed</span>
                <span className="text-xl font-extrabold text-slate-800 mt-1 block">
                  ${fees.reduce((sum, f) => sum + f.monthlyFee, 0).toLocaleString()}
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Average Ticket Collection</span>
                <span className="text-xl font-extrabold text-slate-800 mt-1 block">$625.00 / resident</span>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed font-medium">Overdue alerts automatically prompt residents during login. Outstandings can be cleared directly online via student dashboards.</p>
            </div>
          </div>
        </div>
      )}

      {/* 2. OCCUPANCY REPORT PANEL */}
      {activeReport === 'occupancy' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2 text-left">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Floor Occupancy Indicators</h3>
            <div className="h-80 w-full text-xs font-semibold">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={occupancyChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#94A3B8" />
                  <YAxis stroke="#94A3B8" />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Occupied" stackId="a" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Available" stackId="a" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3">Wing Ratios</h3>
            
            <div className="space-y-4 text-xs font-semibold text-slate-600">
              <div>
                <div className="flex justify-between mb-1.5 text-slate-500">
                  <span>Dorm Occupancy Ceiling</span>
                  <span className="text-blue-600 font-extrabold">95% Occupied</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: '95%' }} />
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase block">Critical Beds Left</span>
                <span className="text-xl font-extrabold text-slate-800 mt-1 block">22 Beds available</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. MEALS REPORT PANEL */}
      {activeReport === 'meals' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2 text-left">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Resident Diet Splits</h3>
            <div className="h-80 w-full text-xs font-semibold flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mealPrefChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {mealPrefChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3">Dining Portions</h3>
            
            <div className="space-y-4 text-xs font-semibold text-slate-600">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase block">Weekly Veg meals required</span>
                <span className="text-lg font-extrabold text-emerald-700 mt-1 block">
                  {students.filter(s => s.foodPreference === 'Veg').length * 21} portions
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase block">Weekly Non-Veg meals required</span>
                <span className="text-lg font-extrabold text-red-700 mt-1 block">
                  {students.filter(s => s.foodPreference === 'Non Veg').length * 21} portions
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. LEAVES REPORT PANEL */}
      {activeReport === 'leaves' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-2 text-left">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4">Historical Leave Approvals</h3>
            <div className="h-80 w-full text-xs font-semibold">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={leaveChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#94A3B8" />
                  <YAxis stroke="#94A3B8" />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Approved" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="Rejected" stroke="#EF4444" strokeWidth={2} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left space-y-4">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3">Leave Audit Summary</h3>
            
            <div className="space-y-4 text-xs font-semibold text-slate-600">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase block">Total Leave instances approved</span>
                <span className="text-xl font-extrabold text-slate-800 mt-1 block">
                  {leaves.filter(l => l.status === 'Approved').length + 150} leaves
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                <span className="text-[10px] text-slate-400 uppercase block">Rejections quotient</span>
                <span className="text-xl font-extrabold text-red-500 mt-1 block">~8.5% rejected</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
