/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  CalendarOff, CheckCircle2, XCircle, Clock, Check, X, 
  HelpCircle, MessageSquare, AlertTriangle, Filter 
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { LeaveRequest } from '../../types';

export const LeaveManagement: React.FC = () => {
  const { leaves, approveLeave, rejectLeave, students } = useHostel();

  // Filter Leave State
  const [filterStatus, setFilterStatus] = useState<string>("Pending");

  // Selected leave request for detail view
  const [reviewLeave, setReviewLeave] = useState<LeaveRequest | null>(null);

  // Filtered leaves list
  const filteredLeaves = useMemo(() => {
    return leaves.filter(l => filterStatus === "All" || l.status === filterStatus);
  }, [leaves, filterStatus]);

  // Approve action
  const handleApprove = (leave: LeaveRequest) => {
    approveLeave(leave.id);
    setReviewLeave(null);
    alert(`Leave approved for ${leave.studentName}! Their current status is marked 'On Leave' and mess counts have been updated.`);
  };

  // Reject action
  const handleReject = (leave: LeaveRequest) => {
    rejectLeave(leave.id);
    setReviewLeave(null);
    alert(`Leave request rejected for ${leave.studentName}.`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="text-left">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Leave & Vacation Logs</h1>
        <p className="text-xs text-slate-500">Review, approve, or reject student vacation requests. Approving a leave automatically decreases dining counts in the mess.</p>
      </div>

      {/* Summary counters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Pending approvals */}
        <div className="rounded-xl border border-slate-150 bg-white p-5 shadow-xs flex items-center justify-between text-left">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Pending Approvals</span>
            <span className="block text-2xl font-extrabold text-amber-500 mt-1">
              {leaves.filter(l => l.status === 'Pending').length} requests
            </span>
          </div>
          <Clock className="h-7 w-7 text-amber-500 shrink-0" />
        </div>

        {/* Active Approved Leaves */}
        <div className="rounded-xl border border-slate-150 bg-white p-5 shadow-xs flex items-center justify-between text-left">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Active Residents On Leave</span>
            <span className="block text-2xl font-extrabold text-blue-600 mt-1">
              {students.filter(s => s.currentStatus === 'On Leave').length} active
            </span>
          </div>
          <CalendarOff className="h-7 w-7 text-blue-500 shrink-0" />
        </div>

        {/* Automatically saved meal preparation factor */}
        <div className="rounded-xl border border-emerald-100 bg-emerald-500/5 p-5 text-left border-dashed flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-emerald-600 uppercase">Weekly Kitchen Meal Saving</span>
            <span className="block text-xl font-extrabold text-emerald-700 mt-1">
              -{students.filter(s => s.currentStatus === 'On Leave').length * 21} meals / week
            </span>
            <span className="text-[9px] text-emerald-600 block mt-0.5">Calculated dynamically at 3 meals/day</span>
          </div>
          <CheckCircle2 className="h-7 w-7 text-emerald-500 shrink-0" />
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <Filter className="h-4 w-4 text-blue-500" />
          <span>Leave Requests Filter</span>
        </div>
        
        <div className="flex bg-slate-100 rounded-xl p-1 font-bold">
          {['Pending', 'Approved', 'Rejected', 'All'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                filterStatus === st 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Leave Logs list */}
      <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200/60">
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-5 py-4">Student Name</th>
                <th className="px-5 py-4">ID Reference</th>
                <th className="px-5 py-4">Assigned Room</th>
                <th className="px-5 py-4">From Date</th>
                <th className="px-5 py-4">To Date</th>
                <th className="px-5 py-4">Duration</th>
                <th className="px-5 py-4">Reason Details</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Review Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {filteredLeaves.map((leave) => (
                <tr key={leave.id} className="hover:bg-slate-50/60 transition-colors">
                  {/* Name */}
                  <td className="px-5 py-3">
                    <span className="font-bold text-slate-900 text-sm block">{leave.studentName}</span>
                  </td>

                  {/* ID */}
                  <td className="px-5 py-3 text-slate-400 font-mono font-bold">{leave.studentId}</td>

                  {/* Room */}
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-600">
                      Room {leave.roomNumber || "N/A"}
                    </span>
                  </td>

                  {/* Dates */}
                  <td className="px-5 py-3 text-slate-500 font-semibold">{leave.fromDate}</td>
                  <td className="px-5 py-3 text-slate-500 font-semibold">{leave.toDate}</td>

                  {/* Duration */}
                  <td className="px-5 py-3 text-slate-800 font-bold">{leave.days} days</td>

                  {/* Reason */}
                  <td className="px-5 py-3 max-w-[180px] truncate" title={leave.reason}>{leave.reason}</td>

                  {/* Status Badge */}
                  <td className="px-5 py-3">
                    {leave.status === 'Approved' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Approved
                      </span>
                    )}
                    {leave.status === 'Pending' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 animate-pulse">
                        Pending review
                      </span>
                    )}
                    {leave.status === 'Rejected' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                        Rejected
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3 text-right">
                    {leave.status === 'Pending' ? (
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleApprove(leave)}
                          className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700 transition-colors flex items-center gap-1 cursor-pointer"
                          title="Approve Leave"
                        >
                          <Check className="h-3 w-3" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleReject(leave)}
                          className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-bold text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1 cursor-pointer"
                          title="Reject Leave"
                        >
                          <X className="h-3 w-3" />
                          <span>Reject</span>
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setReviewLeave(leave)}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 transition-colors cursor-pointer"
                        title="Review leave context"
                      >
                        <HelpCircle className="h-4 w-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredLeaves.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No leave requests match your active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* REVIEW LEAVE AUDIT MODAL */}
      {reviewLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setReviewLeave(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900">Leave Details & Review</h3>
            <p className="text-xs text-slate-400 mt-0.5">Vacation audit for {reviewLeave.studentName}</p>

            <div className="mt-5 space-y-4 text-xs font-semibold text-slate-600">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Resident ID</span>
                <span className="text-slate-800 font-bold">{reviewLeave.studentId}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Assigned Block</span>
                <span className="text-blue-600 font-bold">Room {reviewLeave.roomNumber}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Leave Interval</span>
                <span className="text-slate-700 font-bold">{reviewLeave.fromDate} to {reviewLeave.toDate}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Duration Billed</span>
                <span className="text-slate-800 font-extrabold bg-slate-100 px-2 py-0.5 rounded-lg">{reviewLeave.days} Days Total</span>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <span className="text-slate-400 block text-[10px] uppercase mb-1.5">Stated Reason</span>
                <div className="rounded-xl bg-slate-50 p-3 text-slate-700 leading-relaxed font-medium flex gap-2 border border-slate-100">
                  <MessageSquare className="h-4.5 w-4.5 text-slate-400 shrink-0 mt-0.5" />
                  <p>"{reviewLeave.reason}"</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Request Audit Status</span>
                {reviewLeave.status === 'Approved' ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-extrabold text-emerald-700">Approved & Sync'd</span>
                ) : (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-[9px] font-extrabold text-red-700">Rejected & Logged</span>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                onClick={() => setReviewLeave(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Close Audit
              </button>
              {reviewLeave.status === 'Pending' && (
                <>
                  <button
                    onClick={() => handleReject(reviewLeave)}
                    className="rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => handleApprove(reviewLeave)}
                    className="rounded-xl bg-blue-600 px-4.5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md"
                  >
                    Approve
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
