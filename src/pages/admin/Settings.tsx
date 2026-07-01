/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, Shield, Bell, Image, Building, 
  Lock, Save, RefreshCw, CheckCircle2, AlertTriangle, Upload 
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';

export const Settings: React.FC = () => {
  const { settings, updateSettings, updateAdminProfile } = useHostel();

  // Admin Profile form states
  const [adminName, setAdminName] = useState("Chief Warden Office");
  const [adminEmail, setAdminEmail] = useState("warden@stanford.edu");
  const [adminPhone, setAdminPhone] = useState("+1 (555) 102-3928");

  // Hostel settings states
  const [hostelName, setHostelName] = useState(settings.hostelName);
  const [hostelPhone, setHostelPhone] = useState(settings.phone);
  const [address, setAddress] = useState(settings.address);
  const [roomRent, setRoomRent] = useState(settings.monthlyRentRate);
  const [secDeposit, setSecDeposit] = useState(settings.securityDepositRate);

  // Notification toggles
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [autoDuesReminder, setAutoDuesReminder] = useState(false);

  // Security password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateAdminProfile({
      name: adminName,
      email: adminEmail,
      phone: adminPhone
    });
    alert("Administrative Warden credentials updated successfully! Changes synced immediately.");
  };

  const handleSaveHostel = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      hostelName,
      phone: hostelPhone,
      address,
      monthlyRentRate: Number(roomRent),
      securityDepositRate: Number(secDeposit)
    });
    alert("Hostel configuration properties saved! Global parameters updated.");
  };

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      alert("Please fill in current and new password fields.");
      return;
    }
    alert("Warden account passkey updated successfully!");
    setCurrentPassword("");
    setNewPassword("");
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="text-left border-b border-slate-100 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">ERP System Configurations</h1>
        <p className="text-xs text-slate-500">Configure administrative parameters, billing tariffs, mess preferences, and notification modules.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 text-left">
        
        {/* LEFT COLUMN: Profile & Security */}
        <div className="space-y-6 lg:col-span-2">
          
          {/* PROFILE CARD */}
          <form onSubmit={handleSaveProfile} className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <Shield className="h-4.5 w-4.5 text-blue-500" />
              Warden Account Profile
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Warden Name / Title *</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={adminName}
                  onChange={(e) => setAdminName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Contact Email *</label>
                <input
                  type="email"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Official Phone *</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                />
              </div>

              {/* Upload simulation */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Warden Avatar</label>
                <button
                  type="button"
                  onClick={() => alert("Simulating Warden profile photo upload...")}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-blue-600 font-bold hover:bg-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="h-4 w-4" />
                  Upload Photo
                </button>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition-all cursor-pointer shadow-md shadow-blue-100"
              >
                <Save className="h-4 w-4" />
                Save Profile
              </button>
            </div>
          </form>

          {/* HOSTEL PARAMETERS CARD */}
          <form onSubmit={handleSaveHostel} className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <Building className="h-4.5 w-4.5 text-indigo-500" />
              Hostel Property Details
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Hostel / Campus Name *</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={hostelName}
                  onChange={(e) => setHostelName(e.target.value)}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Campus Postal Address *</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Campus Office Phone *</label>
                <input
                  type="text"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={hostelPhone}
                  onChange={(e) => setHostelPhone(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Monthly Rental Base Rate ($)</label>
                <input
                  type="number"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={roomRent}
                  onChange={(e) => setRoomRent(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Required Security Deposit ($)</label>
                <input
                  type="number"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                  value={secDeposit}
                  onChange={(e) => setSecDeposit(Number(e.target.value))}
                />
              </div>

              {/* Logo simulation */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Warden Office Official Stamp / Logo</label>
                <button
                  type="button"
                  onClick={() => alert("Simulating hostel branding logo upload...")}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-blue-600 font-bold hover:bg-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Image className="h-4 w-4" />
                  Upload Logo Badge
                </button>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 transition-all cursor-pointer shadow-md shadow-blue-100"
              >
                <Save className="h-4 w-4" />
                Save Hostel Configs
              </button>
            </div>
          </form>

        </div>

        {/* RIGHT COLUMN: Notifications & Security passkey */}
        <div className="space-y-6">
          
          {/* NOTIFICATIONS SETTINGS */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <Bell className="h-4.5 w-4.5 text-amber-500" />
              Automated Messaging Rules
            </h2>

            <div className="space-y-4 text-xs font-semibold text-slate-600">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4.5 w-4.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 mt-0.5"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                />
                <div>
                  <span className="block text-slate-800">Email Leave Notifications</span>
                  <span className="block text-[10px] text-slate-400 font-normal mt-0.5">Email warden immediately upon student leave application.</span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4.5 w-4.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 mt-0.5"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                />
                <div>
                  <span className="block text-slate-800">SMS Outstandings Reminders</span>
                  <span className="block text-[10px] text-slate-400 font-normal mt-0.5">SMS automatic warning alerts for overdue rentals on 5th of each month.</span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  className="h-4.5 w-4.5 text-blue-600 rounded border-slate-300 focus:ring-blue-500 mt-0.5"
                  checked={autoDuesReminder}
                  onChange={(e) => setAutoDuesReminder(e.target.checked)}
                />
                <div>
                  <span className="block text-slate-800">Daily Backup Synced</span>
                  <span className="block text-[10px] text-slate-400 font-normal mt-0.5">Auto compile database and sync backups to AWS-S3 server block.</span>
                </div>
              </label>
            </div>
          </div>

          {/* SECURITY PASSKEY CARD */}
          <form onSubmit={handleSaveSecurity} className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <Lock className="h-4.5 w-4.5 text-red-500" />
              Account Security Passkey
            </h2>

            <div className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">Current Password</label>
                <input
                  type="password"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white font-semibold"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase">New Security Passkey</label>
                <input
                  type="password"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white font-semibold"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-800 py-2.5 text-xs font-bold text-white hover:bg-slate-900 transition-colors shadow-xs cursor-pointer"
              >
                Update Account Passkey
              </button>
            </div>
          </form>

        </div>

      </div>

    </div>
  );
};
