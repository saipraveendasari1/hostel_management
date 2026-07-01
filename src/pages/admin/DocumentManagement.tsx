/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  ShieldCheck, ShieldAlert, FileText, CheckCircle2, XCircle, 
  Eye, Check, X, Shield, Filter, Search, Download 
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Student } from '../../types';

export const DocumentManagement: React.FC = () => {
  const { students, updateStudent } = useHostel();

  // Filters State
  const [filterDocType, setFilterDocType] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Selected Student for Document Scan View Modal
  const [reviewStudent, setReviewStudent] = useState<Student | null>(null);

  // Filter students
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = !searchQuery || 
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.id.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesDocType = filterDocType === "All" || s.idProofType === filterDocType;

      // Simulate document verification status based on mock data patterns
      // (Let's assume students with joining dates before 2026-06-15 are verified, others are pending)
      const isVerified = s.joiningDate < "2026-06-15";
      const status = isVerified ? "Verified" : "Pending";
      const matchesStatus = filterStatus === "All" || status === filterStatus;

      return matchesSearch && matchesDocType && matchesStatus;
    });
  }, [students, searchQuery, filterDocType, filterStatus]);

  const handleVerify = (studentId: string) => {
    alert("Document scan verified successfully! A security verification badge is issued to the resident dossier.");
    // For demo purposes, we can update the joiningDate to something earlier so it counts as verified
    updateStudent(studentId, { joiningDate: "2026-05-10" });
    setReviewStudent(null);
  };

  const handleReject = (studentId: string) => {
    alert("Document rejected. A notification is dispatched to the resident to upload a high-resolution scan.");
    setReviewStudent(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="text-left">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Document Management Portal</h1>
        <p className="text-xs text-slate-500">Audit, verify, and stamp resident identification documents (Passports, Visas, Aadhar, Driving Licenses) for legal compliance.</p>
      </div>

      {/* Overview Counters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Verified */}
        <div className="rounded-xl border border-slate-150 bg-white p-5 shadow-xs flex items-center justify-between text-left">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Verified Documents</span>
            <span className="block text-2xl font-extrabold text-emerald-600 mt-1">
              {students.filter(s => s.joiningDate < "2026-06-15").length} dossiers
            </span>
          </div>
          <ShieldCheck className="h-7 w-7 text-emerald-500 shrink-0" />
        </div>

        {/* Pending Audits */}
        <div className="rounded-xl border border-slate-150 bg-white p-5 shadow-xs flex items-center justify-between text-left">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Pending Security Audits</span>
            <span className="block text-2xl font-extrabold text-amber-500 mt-1">
              {students.filter(s => s.joiningDate >= "2026-06-15").length} dossiers
            </span>
          </div>
          <ShieldAlert className="h-7 w-7 text-amber-500 shrink-0" />
        </div>

        {/* Total Documents catalogued */}
        <div className="rounded-xl border border-slate-150 bg-white p-5 shadow-xs flex items-center justify-between text-left">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase">Catalogued Files</span>
            <span className="block text-2xl font-extrabold text-blue-600 mt-1">
              {students.length * 2} uploads
            </span>
          </div>
          <FileText className="h-7 w-7 text-blue-500 shrink-0" />
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Search Input */}
        <div className="flex max-w-xs flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
          <Search className="h-4 w-4 text-slate-400 shrink-0" />
          <input
            type="text"
            placeholder="Search dossier (Name, ID)..."
            className="w-full bg-transparent text-xs text-slate-700 outline-hidden placeholder-slate-400"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Quick filters */}
        <div className="flex flex-wrap gap-3">
          {/* Doc Type select */}
          <div>
            <select
              value={filterDocType}
              onChange={(e) => setFilterDocType(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Document Types</option>
              <option value="Aadhar">Aadhar Card</option>
              <option value="Passport">Passport</option>
              <option value="PAN Card">PAN Card</option>
              <option value="Driving License">Driving License</option>
            </select>
          </div>

          {/* Verification Status */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Verification Status</option>
              <option value="Verified">Verified only</option>
              <option value="Pending">Pending Audit</option>
            </select>
          </div>
        </div>
      </div>

      {/* Documents Registry Table */}
      <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200/60">
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-5 py-4">Student Name</th>
                <th className="px-5 py-4">Resident ID</th>
                <th className="px-5 py-4">Required Proof File</th>
                <th className="px-5 py-4">Credential Number</th>
                <th className="px-5 py-4">Verification Audit</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {filteredStudents.slice(0, 30).map((student) => {
                const isVerified = student.joiningDate < "2026-06-15";

                return (
                  <tr key={student.id} className="hover:bg-slate-50/40 transition-colors">
                    {/* Name */}
                    <td className="px-5 py-3">
                      <span className="font-bold text-slate-900 block text-sm">{student.name}</span>
                    </td>

                    {/* ID */}
                    <td className="px-5 py-3 text-slate-400 font-mono font-bold">{student.id}</td>

                    {/* Proof Type */}
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1 text-slate-700 font-bold">
                        <FileText className="h-4 w-4 text-slate-400" />
                        {student.idProofType} Scan
                      </span>
                    </td>

                    {/* Credential ID number */}
                    <td className="px-5 py-3 text-slate-500 font-semibold">{student.idProofNumber || "N/A"}</td>

                    {/* Verification Audit status */}
                    <td className="px-5 py-3">
                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Checked & Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 animate-pulse">
                          <ShieldAlert className="h-3.5 w-3.5" /> Pending Audit
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setReviewStudent(student)}
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-100 cursor-pointer"
                          title="View ID proof scan"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {!isVerified && (
                          <>
                            <button
                              onClick={() => handleVerify(student.id)}
                              className="rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 p-1.5 hover:bg-emerald-100 cursor-pointer"
                              title="Approve Scan"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleReject(student.id)}
                              className="rounded-lg bg-red-50 text-red-600 border border-red-100 p-1.5 hover:bg-red-100 cursor-pointer"
                              title="Reject Scan"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>

                  </tr>
                );
              })}
              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No documents matching your filter search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW SCAN POPUP MODAL */}
      {reviewStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setReviewStudent(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 capitalize">{reviewStudent.idProofType} Scan Clearance</h3>
            <p className="text-xs text-slate-400 mt-0.5">Dossier audit: {reviewStudent.name} ({reviewStudent.id})</p>

            {/* Document scan visual container */}
            <div className="mt-5 border border-slate-200 bg-slate-50/50 rounded-2xl p-5 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[200px]">
              {/* Stamp watermark */}
              {reviewStudent.joiningDate < "2026-06-15" ? (
                <div className="absolute right-4 top-4 rotate-12 border-2 border-dashed border-emerald-500 bg-emerald-50 text-emerald-700 text-[10px] px-3 py-1 font-extrabold rounded-md uppercase tracking-wider">
                  ✔ SECURE VERIFIED
                </div>
              ) : (
                <div className="absolute right-4 top-4 -rotate-12 border-2 border-dashed border-amber-500 bg-amber-50 text-amber-700 text-[10px] px-3 py-1 font-extrabold rounded-md uppercase tracking-wider animate-pulse">
                  ⚠ UNVERIFIED AUDIT
                </div>
              )}

              <Shield className="h-14 w-14 text-slate-300 mb-2.5" />
              <div className="font-mono text-[10px] text-slate-600 space-y-1">
                <p className="font-extrabold text-slate-800 text-xs">GOVERNMENT ISSUED CREDENTIAL</p>
                <p><strong>Document:</strong> {reviewStudent.idProofType}</p>
                <p><strong>Number:</strong> {reviewStudent.idProofNumber || "ID392849"}</p>
                <p><strong>Holder Name:</strong> {reviewStudent.name.toUpperCase()}</p>
                <p className="text-[8px] text-slate-400 pt-3">Digital copy verified against housing guidelines.</p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                onClick={() => setReviewStudent(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Close View
              </button>
              {reviewStudent.joiningDate >= "2026-06-15" ? (
                <>
                  <button
                    onClick={() => handleReject(reviewStudent.id)}
                    className="rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Reject ID
                  </button>
                  <button
                    onClick={() => handleVerify(reviewStudent.id)}
                    className="rounded-xl bg-blue-600 px-4.5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md"
                  >
                    Approve & Stamp
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    alert("Simulating digital ID credential download...");
                  }}
                  className="rounded-xl bg-blue-50 text-blue-600 border border-blue-100 px-4 py-2 text-xs font-bold hover:bg-blue-100 transition-all flex items-center gap-1 cursor-pointer"
                >
                  <Download className="h-4 w-4" /> Download PDF
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
