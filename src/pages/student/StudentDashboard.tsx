/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  User, Home, Utensils, DollarSign, Calendar, Compass, 
  Send, ShieldCheck, CheckCircle2, AlertTriangle, Plus, X, MessageSquare 
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Student, LeaveRequest } from '../../types';

export const StudentDashboard: React.FC = () => {
  const { 
    currentUser, students, fees, leaves, weeklyMenu, 
    applyLeaveRequest, updateStudent 
  } = useHostel();

  // Guard safety
  if (!currentUser || currentUser.role !== 'Student') {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700 font-bold">
        Access Denied. Student account credentials required.
      </div>
    );
  }

  // Find student's complete profile from the global registry
  const studentProfile = useMemo(() => {
    return students.find(s => s.id === currentUser.username) || null;
  }, [students, currentUser]);

  // Fallback profile if registry is missing
  const profile: Student = studentProfile || {
    id: currentUser.username,
    photo: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
    name: currentUser.name,
    gender: "Female",
    age: 21,
    phone: "+1 (555) 019-2834",
    email: "clara.oswald@stanford.edu",
    parentName: "John Oswald",
    parentPhone: "+1 (555) 012-3928",
    address: "450 Jane Stanford Way",
    city: "Stanford",
    state: "California",
    zipCode: "94305",
    collegeOrCompany: "Stanford University",
    occupation: "Student",
    joiningDate: "2026-06-01",
    expectedCheckoutDate: "2027-06-01",
    roomNumber: "101",
    bedNumber: "A",
    foodPreference: "Veg",
    specialDiet: "",
    bloodGroup: "A+",
    emergencyContact: "+1 (555) 012-3928",
    idProofType: "Passport",
    idProofNumber: "PP9384918",
    idProofImage: "",
    feeStatus: "Paid",
    leaveStatus: "None",
    currentStatus: "In Hostel"
  };

  // Find current room members (Roommates!)
  const roommates = useMemo(() => {
    if (!profile.roomNumber) return [];
    return students.filter(s => 
      s.roomNumber === profile.roomNumber && 
      s.id !== profile.id && 
      s.currentStatus === 'In Hostel'
    );
  }, [students, profile]);

  // Find fee records for this student
  const studentFee = useMemo(() => {
    return fees.find(f => f.studentId === profile.id) || null;
  }, [fees, profile]);

  // Find leave requests of this student
  const studentLeaves = useMemo(() => {
    return leaves.filter(l => l.studentId === profile.id);
  }, [leaves, profile]);

  // Modal Apply Leave State
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [fromDate, setFromDate] = useState("2026-07-10");
  const [toDate, setToDate] = useState("2026-07-15");
  const [reason, setReason] = useState("");

  // Toggle Food Preference
  const handleTogglePreference = () => {
    const nextPref = profile.foodPreference === 'Veg' ? 'Non Veg' : 'Veg';
    updateStudent(profile.id, { foodPreference: nextPref });
    alert(`Your dining preference has been updated to ${nextPref === 'Veg' ? 'Vegetarian' : 'Non-Vegetarian'}! Kitchen staff will modify portion plans accordingly.`);
  };

  // Submit Leave request
  const handleApplyLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      alert("Please state a valid reason for applying for leave.");
      return;
    }

    const diffMs = new Date(toDate).getTime() - new Date(fromDate).getTime();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24)) || 1;

    applyLeaveRequest({
      studentId: profile.id,
      studentName: profile.name,
      roomNumber: profile.roomNumber,
      fromDate,
      toDate,
      days,
      reason,
      status: 'Pending'
    });

    setShowLeaveModal(false);
    setReason("");
    alert("Leave request logged successfully! Administrators will audit and approve it shortly.");
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between text-left">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome, {profile.name}</h1>
          <p className="text-xs text-slate-500">Resident Portal &bull; Room {profile.roomNumber} &bull; Bed {profile.bedNumber}</p>
        </div>
        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700">
          Status: {profile.currentStatus}
        </span>
      </div>

      {/* Grid structure */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* LEFT COLUMN: Profile & Roommates */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* PROFILE SUMMARY BADGE */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left flex flex-col sm:flex-row items-center gap-5">
            <img
              src={profile.photo}
              alt={profile.name}
              className="h-24 w-24 rounded-full border-2 border-slate-200 object-cover shadow-xs shrink-0"
            />
            <div className="space-y-1.5 text-center sm:text-left flex-1">
              <h2 className="text-lg font-extrabold text-slate-800">{profile.name}</h2>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs font-semibold text-slate-500">
                <p>ID: <span className="text-slate-800 font-mono font-bold">{profile.id}</span></p>
                <p>Phone: <span className="text-slate-800">{profile.phone}</span></p>
                <p>Affiliation: <span className="text-slate-800">{profile.collegeOrCompany}</span></p>
                <p>Join Date: <span className="text-slate-800">{profile.joiningDate}</span></p>
              </div>
            </div>
          </div>

          {/* ROOM DETAILS & ROOMMATES GRID */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-1.5">
              <Home className="h-4.5 w-4.5 text-blue-500" />
              Your Housing Block: Room {profile.roomNumber}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5 text-xs text-slate-500 font-semibold border-b border-slate-100 pb-4">
              <div>
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Sharing Status</span>
                <span className="text-slate-800 font-bold">2 sharing Sharing</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Bed Allotment</span>
                <span className="text-blue-600 font-extrabold">Bed {profile.bedNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[9px] uppercase tracking-wider">Floor Wing</span>
                <span className="text-slate-800 font-bold">Floor 1 Wing</span>
              </div>
            </div>

            {/* Roommates card list */}
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dormitory Roommates</span>
              {roommates.length > 0 ? (
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {roommates.map(mate => (
                    <div key={mate.id} className="rounded-xl border border-slate-100 p-3 flex items-center gap-2.5 bg-slate-50/50">
                      <img
                        src={mate.photo}
                        alt={mate.name}
                        className="h-9 w-9 rounded-full object-cover border border-slate-200 shadow-xs"
                      />
                      <div className="text-left font-semibold">
                        <span className="block text-slate-800">{mate.name}</span>
                        <span className="block text-[10px] text-slate-400">Bed {mate.bedNumber} &bull; {mate.phone}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 italic mt-2.5 font-medium">You are currently the sole registered occupant of this room.</p>
              )}
            </div>
          </div>

          {/* LEAVE & VACATION HISTORY SECTION */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Calendar className="h-4.5 w-4.5 text-indigo-500" />
                Vacation Leaves Applied
              </h3>
              <button
                onClick={() => setShowLeaveModal(true)}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Apply for Leave
              </button>
            </div>

            {studentLeaves.length > 0 ? (
              <div className="space-y-2 text-xs">
                {studentLeaves.map((lv) => (
                  <div key={lv.id} className="rounded-xl border border-slate-100 p-3 flex items-center justify-between">
                    <div>
                      <span className="block font-bold text-slate-800">{lv.fromDate} to {lv.toDate}</span>
                      <span className="block text-[10px] text-slate-400 font-semibold">{lv.days} Days &bull; Reason: "{lv.reason}"</span>
                    </div>
                    {lv.status === 'Approved' ? (
                      <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Approved</span>
                    ) : lv.status === 'Pending' ? (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 animate-pulse">Pending</span>
                    ) : (
                      <span className="rounded bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">Rejected</span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 italic text-center py-4 font-medium">No vacation logs found on your account.</p>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN: Food Menu Preference & Fee Ledger */}
        <div className="space-y-6">
          
          {/* DIET PREFERENCE CARD */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-1.5">
              <Utensils className="h-4.5 w-4.5 text-emerald-500" />
              Dining Diet Preference
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between bg-slate-50 rounded-xl p-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Current preference</span>
                  <span className="block font-bold text-slate-700 mt-0.5">
                    {profile.foodPreference === 'Veg' ? 'Vegetarian Diet' : 'Non-Vegetarian Diet'}
                  </span>
                </div>
                <button
                  onClick={handleTogglePreference}
                  className="rounded-lg bg-emerald-50 border border-emerald-100 px-3 py-1.5 text-[10px] font-extrabold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  Change Diet
                </button>
              </div>

              {/* Today's Meals highlights */}
              {weeklyMenu && (
                <div className="space-y-3 border-t border-slate-100 pt-3.5 text-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Today's Mess Servings</span>
                  
                  <div className="flex justify-between items-start">
                    <span className="text-slate-400 font-semibold">Breakfast:</span>
                    <span className="text-slate-700 text-right font-medium max-w-[150px]">{weeklyMenu.Wednesday.breakfast}</span>
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-slate-400 font-semibold">Lunch:</span>
                    <span className="text-slate-700 text-right font-medium max-w-[150px]">{weeklyMenu.Wednesday.lunch}</span>
                  </div>
                  <div className="flex justify-between items-start">
                    <span className="text-slate-400 font-semibold">Dinner:</span>
                    <span className="text-slate-700 text-right font-medium max-w-[150px]">{weeklyMenu.Wednesday.dinner}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FEE STATUS CARD */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
            <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-3 mb-4 flex items-center gap-1.5">
              <DollarSign className="h-4.5 w-4.5 text-blue-500" />
              Rental Billing Status
            </h3>

            {studentFee ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Outstanding Balance</span>
                    <span className={`block text-xl font-extrabold mt-0.5 ${studentFee.dueAmount > 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                      ${studentFee.dueAmount}.00
                    </span>
                  </div>
                  {studentFee.status === 'Paid' ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">Account Clear</span>
                  ) : (
                    <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-[10px] font-bold text-red-700">Due Payment</span>
                  )}
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-3.5 text-xs font-semibold text-slate-500">
                  <div className="flex justify-between">
                    <span>Monthly Billed:</span>
                    <span className="text-slate-800 font-bold">${studentFee.monthlyFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Security Deposit:</span>
                    <span className="text-slate-800 font-bold">${studentFee.deposit} (Cleared)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Due Date:</span>
                    <span className="text-slate-800 font-bold">{studentFee.dueDate}</span>
                  </div>
                </div>

                {studentFee.dueAmount > 0 && (
                  <button
                    onClick={() => {
                      alert("Simulating checkout payment clearance... Processing secure wire transfer.");
                      // Mark paid internally
                      studentFee.status = 'Paid';
                      studentFee.paidAmount += studentFee.dueAmount;
                      studentFee.dueAmount = 0;
                      updateStudent(profile.id, { feeStatus: 'Paid' });
                      alert("Payment completed successfully! Balance is now cleared.");
                    }}
                    className="w-full rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition-colors shadow-md shadow-blue-100 cursor-pointer"
                  >
                    Clear Balance Online
                  </button>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-slate-400 italic text-center py-4 font-medium">No active invoice ledger found for this billing cycle.</p>
            )}
          </div>

        </div>

      </div>

      {/* APPLY LEAVE MODAL FORM */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setShowLeaveModal(false)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900">Apply for Vacation Leave</h3>
            <p className="text-xs text-slate-400 mt-0.5">Log leave dates. This automatically suspends your dining servings.</p>

            <form onSubmit={handleApplyLeave} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">From Leave Date *</label>
                <input
                  type="date"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white font-semibold"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">To Leave Date *</label>
                <input
                  type="date"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white font-semibold"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Reason for Vacation *</label>
                <textarea
                  className="mt-1.5 w-full h-20 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white font-semibold resize-none"
                  placeholder="e.g. Summer vacation, visiting family"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowLeaveModal(false)}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
                >
                  <Send className="h-4 w-4" />
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
