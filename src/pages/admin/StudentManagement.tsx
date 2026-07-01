/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useOutletContext, Link } from 'react-router-dom';
import { 
  Search, Filter, ArrowUpDown, ChevronLeft, ChevronRight, 
  Eye, Edit, Trash2, Printer, ShieldAlert, X, Check, Save, UserPlus 
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Student } from '../../types';

export const StudentManagement: React.FC = () => {
  const { students, updateStudent, deleteStudent, rooms, beds } = useHostel();
  
  // Retrieve global search query from layout context
  const { searchQuery, setSearchQuery } = useOutletContext<{ 
    searchQuery: string; 
    setSearchQuery: (q: string) => void 
  }>();

  // Filters State
  const [filterGender, setFilterGender] = useState<string>("All");
  const [filterFood, setFilterFood] = useState<string>("All");
  const [filterFee, setFilterFee] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  
  // Sort State
  const [sortBy, setSortBy] = useState<keyof Student>("name");
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>("asc");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected Student for Modals
  const [viewingStudent, setViewingStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [deletingStudent, setDeletingStudent] = useState<Student | null>(null);
  const [printIdCardStudent, setPrintIdCardStudent] = useState<Student | null>(null);

  // Form Validation State inside Edit modal
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});

  // Reset page when filters change
  const resetPagination = () => setCurrentPage(1);

  // Sorting controller
  const handleSort = (field: keyof Student) => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
    resetPagination();
  };

  // Filter & Search Logic
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      // 1. Global Search
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query || 
        student.name.toLowerCase().includes(query) ||
        student.id.toLowerCase().includes(query) ||
        student.phone.toLowerCase().includes(query) ||
        student.roomNumber.toLowerCase().includes(query) ||
        student.bedNumber.toLowerCase().includes(query) ||
        student.collegeOrCompany.toLowerCase().includes(query) ||
        student.feeStatus.toLowerCase().includes(query);

      // 2. Gender Filter
      const matchesGender = filterGender === "All" || student.gender === filterGender;

      // 3. Food Preference Filter
      const matchesFood = filterFood === "All" || student.foodPreference === filterFood;

      // 4. Fee Status Filter
      const matchesFee = filterFee === "All" || student.feeStatus === filterFee;

      // 5. Status Filter
      const matchesStatus = filterStatus === "All" || student.currentStatus === filterStatus;

      return matchesSearch && matchesGender && matchesFood && matchesFee && matchesStatus;
    }).sort((a, b) => {
      // Sorting
      let valA = a[sortBy] ?? "";
      let valB = b[sortBy] ?? "";

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortDirection === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        const numA = Number(valA);
        const numB = Number(valB);
        return sortDirection === 'asc' ? numA - numB : numB - numA;
      }
    });
  }, [students, searchQuery, filterGender, filterFood, filterFee, filterStatus, sortBy, sortDirection]);

  // Paginated Students
  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredStudents.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredStudents, currentPage]);

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;

  // Confirm delete handler
  const handleDeleteConfirm = () => {
    if (deletingStudent) {
      deleteStudent(deletingStudent.id);
      setDeletingStudent(null);
    }
  };

  // Save edited details
  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    // Basic Validation
    const errors: Record<string, string> = {};
    if (!editingStudent.name.trim()) errors.name = "Name is required.";
    if (!editingStudent.phone.trim()) errors.phone = "Phone is required.";
    if (!editingStudent.email.trim()) errors.email = "Email is required.";
    if (!editingStudent.parentName.trim()) errors.parentName = "Guardian name is required.";
    if (!editingStudent.parentPhone.trim()) errors.parentPhone = "Guardian phone is required.";

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    updateStudent(editingStudent);
    setEditingStudent(null);
    setEditErrors({});
  };

  // Helper lists for assignments in edit
  const availableRoomsList = rooms.filter(r => r.availableBeds > 0 || r.roomNumber === editingStudent?.roomNumber);

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col gap-3 text-left md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Students Registry</h1>
          <p className="text-xs text-slate-500">
            Review, filter, register, or print credential cards for {filteredStudents.length} matching profiles of {students.length} total.
          </p>
        </div>
        <Link
          to="/admin/add-student"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700 hover:shadow-md transition-all self-start md:self-auto"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add New Student</span>
        </Link>
      </div>

      {/* Advanced Filter Pane */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
          <Filter className="h-4 w-4 text-blue-500" />
          <span>Filter Parameters</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {/* Gender */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Gender</label>
            <select
              value={filterGender}
              onChange={(e) => { setFilterGender(e.target.value); resetPagination(); }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </div>

          {/* Food Pref */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Food Preference</label>
            <select
              value={filterFood}
              onChange={(e) => { setFilterFood(e.target.value); resetPagination(); }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Preferences</option>
              <option value="Veg">Vegetarian</option>
              <option value="Non Veg">Non-Vegetarian</option>
            </select>
          </div>

          {/* Fee Status */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Fee Status</label>
            <select
              value={filterFee}
              onChange={(e) => { setFilterFee(e.target.value); resetPagination(); }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Fee Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>

          {/* Attendance Status */}
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase">Resident Status</label>
            <select
              value={filterStatus}
              onChange={(e) => { setFilterStatus(e.target.value); resetPagination(); }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="In Hostel">In Hostel</option>
              <option value="On Leave">On Leave</option>
              <option value="Checked Out">Checked Out</option>
            </select>
          </div>
        </div>
      </div>

      {/* Primary Registry Table Card */}
      <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200/60">
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-5 py-4">Photo & ID</th>
                <th className="px-5 py-4 cursor-pointer" onClick={() => handleSort('name')}>
                  <div className="flex items-center gap-1">
                    <span>Name</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>
                <th className="px-5 py-4">Contact</th>
                <th className="px-5 py-4" onClick={() => handleSort('roomNumber')}>
                  <div className="flex items-center gap-1 cursor-pointer">
                    <span>Room & Bed</span>
                    <ArrowUpDown className="h-3 w-3 text-slate-400" />
                  </div>
                </th>
                <th className="px-5 py-4">Affiliation</th>
                <th className="px-5 py-4">Food</th>
                <th className="px-5 py-4">Fees</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {paginatedStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/60 transition-colors">
                  {/* Photo & ID */}
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={student.photo}
                        alt={student.name}
                        className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                      />
                      <div>
                        <span className="block text-[10px] font-mono font-bold text-slate-400">{student.id}</span>
                        <span className="block text-[11px] font-bold text-slate-400">{student.gender}, {student.age} yrs</span>
                      </div>
                    </div>
                  </td>

                  {/* Name */}
                  <td className="px-5 py-3">
                    <span className="font-bold text-slate-900 text-sm block">{student.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium block">Joined: {student.joiningDate}</span>
                  </td>

                  {/* Contact */}
                  <td className="px-5 py-3">
                    <span className="block font-semibold text-slate-700">{student.phone}</span>
                    <span className="block text-[10px] text-slate-400 truncate max-w-[150px]">{student.email}</span>
                  </td>

                  {/* Room & Bed */}
                  <td className="px-5 py-3">
                    {student.roomNumber ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2 py-1 text-xs font-bold text-blue-600">
                        Room {student.roomNumber} - {student.bedNumber}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-xs">Unassigned</span>
                    )}
                  </td>

                  {/* College/Company */}
                  <td className="px-5 py-3">
                    <span className="block text-slate-700 truncate max-w-[150px]">{student.collegeOrCompany}</span>
                    <span className="block text-[10px] text-slate-400 font-bold capitalize">{student.occupation}</span>
                  </td>

                  {/* Food Preference */}
                  <td className="px-5 py-3">
                    {student.foodPreference === 'Veg' ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 border border-emerald-100">
                        Veg
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-600 border border-red-100">
                        Non Veg
                      </span>
                    )}
                  </td>

                  {/* Fee Status */}
                  <td className="px-5 py-3">
                    {student.feeStatus === 'Paid' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Paid
                      </span>
                    )}
                    {student.feeStatus === 'Pending' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700 animate-pulse">
                        Pending
                      </span>
                    )}
                    {student.feeStatus === 'Overdue' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">
                        Overdue
                      </span>
                    )}
                  </td>

                  {/* Attendance Current status */}
                  <td className="px-5 py-3">
                    {student.currentStatus === 'In Hostel' && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                        In Hostel
                      </span>
                    )}
                    {student.currentStatus === 'On Leave' && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                        On Leave
                      </span>
                    )}
                    {student.currentStatus === 'Checked Out' && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                        Checked Out
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => setViewingStudent(student)}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-100 transition-colors"
                        title="View Dossier"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setEditingStudent(student)}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-amber-600 hover:border-amber-100 transition-colors"
                        title="Edit Details"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setPrintIdCardStudent(student)}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-teal-600 hover:border-teal-100 transition-colors"
                        title="Print ID Card"
                      >
                        <Printer className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingStudent(student)}
                        className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors"
                        title="De-register"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedStudents.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-slate-400">
                    No student records matched the active search and filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Paginated Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-4">
          <p className="text-xs font-semibold text-slate-500">
            Showing <span className="text-slate-800">{filteredStudents.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to{' '}
            <span className="text-slate-800">{Math.min(currentPage * itemsPerPage, filteredStudents.length)}</span> of{' '}
            <span className="text-slate-800">{filteredStudents.length}</span> students
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <div className="hidden items-center gap-1 sm:flex text-xs font-bold">
              <span className="text-slate-700 px-2 py-1">Page {currentPage} of {totalPages}</span>
            </div>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-all cursor-pointer"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 1. VIEW DOSSIER MODAL */}
      {viewingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto backdrop-blur-xs">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setViewingStudent(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
            
            <div className="flex flex-col gap-6 sm:flex-row border-b border-slate-100 pb-5">
              <img
                src={viewingStudent.photo}
                alt={viewingStudent.name}
                className="h-28 w-28 rounded-2xl border-2 border-slate-200 object-cover shadow-sm self-center sm:self-start"
              />
              <div className="flex-1 space-y-1.5 text-center sm:text-left">
                <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-600">
                  ID: {viewingStudent.id}
                </span>
                <h3 className="text-xl font-bold text-slate-900">{viewingStudent.name}</h3>
                <p className="text-xs text-slate-400 font-semibold uppercase">{viewingStudent.gender}, {viewingStudent.age} Years Old &bull; Blood group: {viewingStudent.bloodGroup}</p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-2">
                  <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    Room {viewingStudent.roomNumber || 'N/A'} - {viewingStudent.bedNumber || 'N/A'}
                  </span>
                  <span className="rounded-lg bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
                    Rent: $600/mo
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 text-xs">
              <div className="space-y-4">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contact Credentials</h4>
                  <p className="mt-1 text-slate-700 font-semibold">{viewingStudent.phone}</p>
                  <p className="text-slate-400 mt-0.5">{viewingStudent.email}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Permanent Residence</h4>
                  <p className="mt-1 text-slate-700 leading-relaxed font-semibold">
                    {viewingStudent.address},<br />
                    {viewingStudent.city}, {viewingStudent.state} &bull; {viewingStudent.zipCode}
                  </p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic/Corporate Affiliation</h4>
                  <p className="mt-1 text-slate-700 font-bold">{viewingStudent.collegeOrCompany}</p>
                  <p className="text-slate-400 mt-0.5 capitalize">{viewingStudent.occupation}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Emergency / Guardian</h4>
                  <p className="mt-1 text-slate-700 font-bold">{viewingStudent.parentName} (Parent)</p>
                  <p className="text-slate-400 mt-0.5">Primary Parent Contact: {viewingStudent.parentPhone}</p>
                  <p className="text-slate-400 mt-0.5">Emergency Mobile: {viewingStudent.emergencyContact}</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Preferences & Document Status</h4>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <span className="rounded bg-amber-50 border border-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                      Food: {viewingStudent.foodPreference}
                    </span>
                    <span className="rounded bg-teal-50 border border-teal-100 px-2 py-0.5 text-[10px] font-bold text-teal-700">
                      ID verified: {viewingStudent.idProofType} ({viewingStudent.idProofNumber})
                    </span>
                  </div>
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dossier Documents</h4>
                  <div className="mt-1.5 flex items-center gap-2 rounded-xl border border-slate-100 p-2">
                    <span className="text-[10px] font-mono text-slate-500 truncate max-w-[120px]">id_proof_scan.jpg</span>
                    <a 
                      href={viewingStudent.idProofImage} 
                      target="_blank" 
                      rel="noreferrer"
                      className="ml-auto text-[10px] font-bold text-blue-600 hover:underline"
                    >
                      View Scan
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 flex justify-end">
              <button
                onClick={() => setViewingStudent(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. EDIT DOSSIER MODAL */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto backdrop-blur-xs">
          <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setEditingStudent(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">Edit Resident Profile</h3>

            <form onSubmit={handleEditSave} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Full Name</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={editingStudent.name}
                  onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                />
                {editErrors.name && <span className="text-red-500 font-semibold mt-1 block">{editErrors.name}</span>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Email Address</label>
                <input
                  type="email"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={editingStudent.email}
                  onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })}
                />
                {editErrors.email && <span className="text-red-500 font-semibold mt-1 block">{editErrors.email}</span>}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Phone Number</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={editingStudent.phone}
                  onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                />
                {editErrors.phone && <span className="text-red-500 font-semibold mt-1 block">{editErrors.phone}</span>}
              </div>

              {/* Occupation */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Occupation</label>
                <select
                  value={editingStudent.occupation}
                  onChange={(e) => setEditingStudent({ ...editingStudent, occupation: e.target.value as Student['occupation'] })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                >
                  <option value="Student">Student</option>
                  <option value="Professional">Professional</option>
                </select>
              </div>

              {/* Affiliation */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">College / Company</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={editingStudent.collegeOrCompany}
                  onChange={(e) => setEditingStudent({ ...editingStudent, collegeOrCompany: e.target.value })}
                />
              </div>

              {/* Food Preference */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Food Preference</label>
                <select
                  value={editingStudent.foodPreference}
                  onChange={(e) => setEditingStudent({ ...editingStudent, foodPreference: e.target.value as Student['foodPreference'] })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                >
                  <option value="Veg">Veg</option>
                  <option value="Non Veg">Non Veg</option>
                </select>
              </div>

              {/* Guardian Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Parent/Guardian Name</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={editingStudent.parentName}
                  onChange={(e) => setEditingStudent({ ...editingStudent, parentName: e.target.value })}
                />
                {editErrors.parentName && <span className="text-red-500 font-semibold mt-1 block">{editErrors.parentName}</span>}
              </div>

              {/* Guardian Phone */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Guardian Contact</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={editingStudent.parentPhone}
                  onChange={(e) => setEditingStudent({ ...editingStudent, parentPhone: e.target.value })}
                />
                {editErrors.parentPhone && <span className="text-red-500 font-semibold mt-1 block">{editErrors.parentPhone}</span>}
              </div>

              {/* Room Assignments in Edit Mode */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Assign Block Room</label>
                <select
                  value={editingStudent.roomNumber}
                  onChange={(e) => setEditingStudent({ ...editingStudent, roomNumber: e.target.value, bedNumber: "A" })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                >
                  <option value="">Unassigned (Checked Out)</option>
                  {availableRoomsList.map(r => (
                    <option key={r.roomNumber} value={r.roomNumber}>Room {r.roomNumber} ({r.roomType}, {r.availableBeds} beds free)</option>
                  ))}
                </select>
              </div>

              {/* Bed assignments */}
              {editingStudent.roomNumber && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase">Select Bed</label>
                  <select
                    value={editingStudent.bedNumber}
                    onChange={(e) => setEditingStudent({ ...editingStudent, bedNumber: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  >
                    <option value="A">Bed A</option>
                    <option value="B">Bed B</option>
                    <option value="C">Bed C</option>
                    <option value="D">Bed D</option>
                    <option value="E">Bed E</option>
                  </select>
                </div>
              )}

              <div className="mt-4 border-t border-slate-100 pt-4 flex justify-end gap-2 sm:col-span-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all hover:shadow-md"
                >
                  <Save className="h-4 w-4" />
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. DELETE CONFIRMATION DIALOG */}
      {deletingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600 mb-4">
              <ShieldAlert className="h-6 w-6" />
            </div>
            
            <h3 className="text-base font-bold text-slate-900">De-register Resident</h3>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              Are you sure you want to remove <strong className="text-slate-800">{deletingStudent.name} ({deletingStudent.id})</strong> from the active hostel registry? 
              This action will release Room <strong>{deletingStudent.roomNumber} - Bed {deletingStudent.bedNumber}</strong> immediately, and cancel associated active food mess counts. This is irreversible.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setDeletingStudent(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                No, Keep
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white hover:bg-red-700 transition-all shadow-md shadow-red-100"
              >
                Yes, De-register
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. PRINT ID CARD MODAL */}
      {printIdCardStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setPrintIdCardStudent(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Generate Student ID Badge</h3>

            {/* Visual ID Card Card Container */}
            <div className="mt-5 flex justify-center">
              <div id="student-badge" className="relative w-72 rounded-2xl border border-slate-200 bg-white p-5 shadow-lg flex flex-col items-center text-center overflow-hidden">
                {/* Accent design stripes */}
                <div className="absolute top-0 inset-x-0 h-20 bg-blue-600 flex flex-col justify-center items-center px-4">
                  <span className="text-[10px] font-extrabold text-white tracking-widest uppercase">Stanford University</span>
                  <span className="text-[7px] text-blue-100 font-bold uppercase mt-0.5">Housing & Residence Board</span>
                </div>

                {/* Profile Photo */}
                <div className="mt-11 relative z-10">
                  <img
                    src={printIdCardStudent.photo}
                    alt={printIdCardStudent.name}
                    className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md"
                  />
                </div>

                <div className="mt-3.5 space-y-1">
                  <h4 className="text-base font-extrabold text-slate-800 leading-tight">{printIdCardStudent.name}</h4>
                  <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-600 border border-blue-100">
                    ID: {printIdCardStudent.id}
                  </span>
                </div>

                {/* Technical data table */}
                <div className="mt-5 w-full border-t border-b border-slate-100 py-3 grid grid-cols-2 gap-y-2 gap-x-4 text-left text-[10px] text-slate-500 font-semibold">
                  <div>
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Allocated block</span>
                    <span className="block text-slate-800 font-extrabold">Room {printIdCardStudent.roomNumber || 'N/A'} (Bed {printIdCardStudent.bedNumber || 'N/A'})</span>
                  </div>
                  <div>
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Food mess</span>
                    <span className="block text-slate-800 font-extrabold">{printIdCardStudent.foodPreference} preference</span>
                  </div>
                  <div>
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Blood Group</span>
                    <span className="block text-slate-800 font-extrabold">{printIdCardStudent.bloodGroup}</span>
                  </div>
                  <div>
                    <span className="block text-[8px] font-bold text-slate-400 uppercase tracking-wide">Emergency Mob</span>
                    <span className="block text-slate-800 font-extrabold">{printIdCardStudent.parentPhone}</span>
                  </div>
                </div>

                {/* Barcode representation */}
                <div className="mt-5 flex flex-col items-center">
                  <div className="flex h-6 items-end gap-0.5">
                    {[1,2,3,1,2,1,3,2,1,2,3,1,2,1,1,2,3,1,2,3,1].map((val, idx) => (
                      <span key={idx} className="bg-slate-800" style={{ width: `${val}px`, height: '20px' }} />
                    ))}
                  </div>
                  <span className="text-[8px] font-mono font-bold text-slate-400 uppercase mt-1">*{printIdCardStudent.id}*</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                onClick={() => setPrintIdCardStudent(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  alert(`ID Card Print command sent for ${printIdCardStudent.name}! System mapped to standard office thermal printers.`);
                  setPrintIdCardStudent(null);
                }}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
              >
                <Printer className="h-4 w-4" />
                Print Badge
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
