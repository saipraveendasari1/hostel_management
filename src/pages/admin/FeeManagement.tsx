/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import { 
  DollarSign, Filter, Search, CheckCircle2, AlertTriangle, 
  Printer, CreditCard, Receipt, Eye, X, Check, Save, ShieldAlert 
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { FeeRecord } from '../../types';

export const FeeManagement: React.FC = () => {
  const { fees, markFeePaid, settings } = useHostel();

  // Search filter query from DashboardLayout context
  const { searchQuery } = useOutletContext<{ searchQuery: string }>();

  // Filter Status State
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterMonth, setFilterMonth] = useState<string>("All");

  // Selected Fee record for Modals
  const [paymentFee, setPaymentFee] = useState<FeeRecord | null>(null);
  const [receiptFee, setReceiptFee] = useState<FeeRecord | null>(null);
  const [paymentHistoryFee, setPaymentHistoryFee] = useState<FeeRecord | null>(null);

  // Payment Inputs
  const [payAmount, setPayAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>("Credit Card");

  // Filter Fee list
  const filteredFees = useMemo(() => {
    return fees.filter(fee => {
      // 1. Search filter
      const matchesSearch = !searchQuery || 
        fee.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fee.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fee.roomNumber.includes(searchQuery);

      // 2. Status filter
      const matchesStatus = filterStatus === "All" || fee.status === filterStatus;

      // 3. Month filter (e.g. filter by due date month)
      const matchesMonth = filterMonth === "All" || fee.dueDate.includes(`-0${filterMonth}-`);

      return matchesSearch && matchesStatus && matchesMonth;
    });
  }, [fees, searchQuery, filterStatus, filterMonth]);

  const handleOpenPayment = (fee: FeeRecord) => {
    setPaymentFee(fee);
    setPayAmount(fee.dueAmount);
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentFee) return;

    if (payAmount <= 0 || payAmount > paymentFee.dueAmount) {
      alert("Please enter a valid amount to pay (cannot exceed outstanding due).");
      return;
    }

    markFeePaid(paymentFee.id, payAmount);
    setPaymentFee(null);
    alert("Payment processed successfully and record updated!");
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="text-left">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Ledger & Fee Management</h1>
        <p className="text-xs text-slate-500">Supervise, record, and generate print-ready receipts for resident rent and deposits.</p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Collected */}
        <div className="rounded-xl border border-slate-100 bg-emerald-500 p-5 text-white shadow-xs text-left">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-100">Rent Collected (June-July)</span>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold">${fees.filter(f => f.status === 'Paid').reduce((sum, f) => sum + f.paidAmount, 0).toLocaleString()}</span>
            <CheckCircle2 className="h-6 w-6 text-emerald-100 shrink-0" />
          </div>
        </div>

        {/* Total Pending */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Pending Outstandings</span>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-amber-600">${fees.filter(f => f.status === 'Pending').reduce((sum, f) => sum + f.dueAmount, 0).toLocaleString()}</span>
            <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0" />
          </div>
        </div>

        {/* Total Overdue */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Critical Overdue Arrears</span>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-red-600">${fees.filter(f => f.status === 'Overdue').reduce((sum, f) => sum + f.dueAmount, 0).toLocaleString()}</span>
            <ShieldAlert className="h-6 w-6 text-red-500 shrink-0" />
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <Filter className="h-4 w-4 text-blue-500" />
          <span>Ledger Filter</span>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {/* Status filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Invoices</option>
              <option value="Paid">Paid Only</option>
              <option value="Pending">Pending Outstandings</option>
              <option value="Overdue">Overdue Arrears</option>
            </select>
          </div>

          {/* Month filter */}
          <div>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Months</option>
              <option value="6">June Bill</option>
              <option value="7">July Bill</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="rounded-xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs whitespace-nowrap">
            <thead className="bg-slate-50 border-b border-slate-200/60">
              <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-5 py-4">Student</th>
                <th className="px-5 py-4">Room & Bed</th>
                <th className="px-5 py-4">Monthly Fee</th>
                <th className="px-5 py-4">Sec. Deposit</th>
                <th className="px-5 py-4">Paid Amount</th>
                <th className="px-5 py-4">Remaining Due</th>
                <th className="px-5 py-4">Due Date</th>
                <th className="px-5 py-4">Payment Date</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Invoice Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-600">
              {filteredFees.slice(0, 50).map((fee) => (
                <tr key={fee.id} className="hover:bg-slate-50/60 transition-colors">
                  {/* Student info */}
                  <td className="px-5 py-3">
                    <div>
                      <span className="block font-bold text-slate-900 text-sm">{fee.studentName}</span>
                      <span className="block text-[10px] font-mono font-bold text-slate-400">{fee.studentId}</span>
                    </div>
                  </td>

                  {/* Room assignment */}
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-600">
                      Room {fee.roomNumber} - {fee.bedNumber}
                    </span>
                  </td>

                  {/* Monthly Fee */}
                  <td className="px-5 py-3 text-slate-700 font-bold">${fee.monthlyFee}</td>

                  {/* Security Deposit */}
                  <td className="px-5 py-3 text-slate-500 font-semibold">${fee.deposit}</td>

                  {/* Paid amount */}
                  <td className="px-5 py-3 text-emerald-600 font-extrabold">${fee.paidAmount}</td>

                  {/* Remaining due */}
                  <td className="px-5 py-3 text-red-500 font-extrabold">${fee.dueAmount}</td>

                  {/* Due Date */}
                  <td className="px-5 py-3 text-slate-400 font-bold">{fee.dueDate}</td>

                  {/* Payment date */}
                  <td className="px-5 py-3 text-slate-400 font-medium">{fee.paymentDate || "Unpaid"}</td>

                  {/* Status badge */}
                  <td className="px-5 py-3">
                    {fee.status === 'Paid' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Paid
                      </span>
                    )}
                    {fee.status === 'Pending' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                        Pending
                      </span>
                    )}
                    {fee.status === 'Overdue' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 animate-pulse">
                        Overdue
                      </span>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-5 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      {fee.dueAmount > 0 ? (
                        <button
                          onClick={() => handleOpenPayment(fee)}
                          className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer flex items-center gap-1"
                          title="Record payment"
                        >
                          <CreditCard className="h-3 w-3" />
                          <span>Mark Paid</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => setReceiptFee(fee)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-100 transition-colors cursor-pointer"
                          title="Print Receipt Invoice"
                        >
                          <Receipt className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setPaymentHistoryFee(fee);
                        }}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer"
                        title="Billing History Log"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="p-4 text-center text-[11px] text-slate-400 bg-slate-50/50 border-t border-slate-100 font-semibold">
          Ledger reflects live context state. Limit shown up to 50 active billing cycles.
        </p>
      </div>

      {/* 1. PROCESS PAYMENT MODAL */}
      {paymentFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setPaymentFee(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900">Record Fee Collection</h3>
            <p className="text-xs text-slate-400 mt-0.5">Recording payment for {paymentFee.studentName} ({paymentFee.studentId})</p>

            <form onSubmit={handleProcessPayment} className="mt-5 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Outstanding Balance</label>
                <div className="mt-1 flex items-center rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-extrabold text-slate-700">
                  <span>${paymentFee.dueAmount}</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white font-semibold"
                >
                  <option value="Credit Card">Credit Card / POS</option>
                  <option value="Bank Transfer">Direct Wire ACH</option>
                  <option value="Cash">Cash Receipt</option>
                  <option value="Check">Check Drawer</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Collection Amount ($) *</label>
                <input
                  type="number"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white font-extrabold"
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Specify full or partial sum collected.</span>
              </div>

              <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPaymentFee(null)}
                  className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
                >
                  <Check className="h-4 w-4" />
                  Process Clearing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. PRINT RECEIPT INVOICE MODAL */}
      {receiptFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setReceiptFee(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">Dormitory Clearance Invoice</h3>

            {/* Receipt Visual layout */}
            <div className="mt-4 border border-slate-150 rounded-2xl bg-slate-50/50 p-4 font-mono text-[10px] text-slate-600 space-y-4">
              <div className="text-center border-b border-dashed border-slate-200 pb-3 space-y-0.5">
                <h4 className="font-extrabold text-slate-800 text-xs">STANFORD RESIDENCE BOARD</h4>
                <p className="text-[9px]">450 Jane Stanford Way, Stanford CA</p>
                <p className="text-[9px]">Invoice: {receiptFee.id}</p>
                <p className="text-[9px]">Date: {receiptFee.paymentDate || "01-Jul-2026"}</p>
              </div>

              {/* Resident details */}
              <div className="space-y-1">
                <p><strong>Resident:</strong> {receiptFee.studentName}</p>
                <p><strong>Resident ID:</strong> {receiptFee.studentId}</p>
                <p><strong>Dorm Assigned:</strong> Room {receiptFee.roomNumber} - Bed {receiptFee.bedNumber}</p>
                <p><strong>Cycle Period:</strong> July 2026 Monthly Cycle</p>
              </div>

              {/* Financial table */}
              <div className="border-t border-b border-slate-200 py-2.5 space-y-1">
                <div className="flex justify-between">
                  <span>Room Rental Charges:</span>
                  <span>${receiptFee.monthlyFee}.00</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Add On Mess Fee:</span>
                  <span>$0.00 (Incl.)</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Refundable Sec. Deposit:</span>
                  <span>$0.00 (Cleared)</span>
                </div>
                <div className="flex justify-between font-extrabold text-slate-800 mt-2">
                  <span>TOTAL AMOUNT PAID:</span>
                  <span>${receiptFee.paidAmount}.00</span>
                </div>
              </div>

              <div className="text-center text-[9px] text-slate-400 pt-2 font-bold leading-relaxed">
                Thank you for your tenancy!<br />
                System generated e-invoice. No signature required.
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                onClick={() => setReceiptFee(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert("Invoice clearance sent to standard housing printer block!");
                  setReceiptFee(null);
                }}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-all shadow-md shadow-blue-100"
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. VIEW BILLING HISTORY MODAL */}
      {paymentHistoryFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setPaymentHistoryFee(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900">Billing History Log</h3>
            <p className="text-xs text-slate-400 mt-0.5">Academic Cycle Ledger: {paymentHistoryFee.studentName}</p>

            <div className="mt-5 space-y-4 text-xs font-semibold text-slate-600">
              {/* Timeline nodes */}
              <div className="relative border-l-2 border-blue-100 pl-4 space-y-5 py-1">
                
                {/* Billing cycle July */}
                <div className="relative">
                  <span className="absolute -left-[21px] top-0.5 flex h-2 w-2 rounded-full bg-blue-600 ring-4 ring-blue-50" />
                  <div>
                    <span className="block text-[10px] text-slate-400">01-JULY-2026 (Active Invoice)</span>
                    <span className="block text-slate-800 font-bold">Monthly Rental cycle: Room {paymentHistoryFee.roomNumber}</span>
                    <span className="block text-blue-600 mt-0.5">Amount billed: ${paymentHistoryFee.monthlyFee} &bull; Status: {paymentHistoryFee.status}</span>
                  </div>
                </div>

                {/* Secure deposit booking */}
                <div className="relative">
                  <span className="absolute -left-[21px] top-0.5 flex h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-50" />
                  <div>
                    <span className="block text-[10px] text-slate-400">01-JUNE-2026 (Cleared)</span>
                    <span className="block text-slate-800 font-bold">Secured Security Tenancy Deposit</span>
                    <span className="block text-emerald-600 mt-0.5">Amount paid: ${paymentHistoryFee.deposit} &bull; Cleared on registration</span>
                  </div>
                </div>

              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-100 pt-4">
              <button
                onClick={() => setPaymentHistoryFee(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
