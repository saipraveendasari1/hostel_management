/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, User, Home, Utensils, Award, ShieldAlert, Upload } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Student } from '../../types';

export const AddStudent: React.FC = () => {
  const { addStudent, rooms, beds } = useHostel();
  const navigate = useNavigate();

  // Form State
  const [name, setName] = useState("");
  const [dob, setDob] = useState("2004-01-01");
  const [gender, setGender] = useState<'Male' | 'Female'>("Male");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");

  // Guardian Details
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  // Academic / Professional Affiliation
  const [collegeOrCompany, setCollegeOrCompany] = useState("");
  const [occupation, setOccupation] = useState<'Student' | 'Professional'>("Student");
  const [joiningDate, setJoiningDate] = useState("2026-07-01");
  const [expectedCheckoutDate, setExpectedCheckoutDate] = useState("2027-06-30");

  // Room Assignment
  const [roomNumber, setRoomNumber] = useState("");
  const [bedNumber, setBedNumber] = useState("");

  // Food Preference
  const [foodPreference, setFoodPreference] = useState<'Veg' | 'Non Veg'>("Veg");
  const [specialDiet, setSpecialDiet] = useState("");

  // Files simulation
  const [photoUploaded, setPhotoUploaded] = useState(false);
  const [idUploaded, setIdUploaded] = useState(false);

  // Errors state
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Memoize available rooms
  const availableRooms = useMemo(() => {
    return rooms.filter(r => r.availableBeds > 0);
  }, [rooms]);

  // Memoize available beds for the selected room
  const availableBedsForSelectedRoom = useMemo(() => {
    if (!roomNumber) return [];
    return beds.filter(b => b.roomNumber === roomNumber && b.status === 'Available');
  }, [roomNumber, beds]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate fields
    const formErrors: Record<string, string> = {};
    if (!name.trim()) formErrors.name = "Full name is required.";
    if (!phone.trim()) formErrors.phone = "Phone number is required.";
    if (!email.trim()) formErrors.email = "Email address is required.";
    if (!parentName.trim()) formErrors.parentName = "Parent/Guardian name is required.";
    if (!parentPhone.trim()) formErrors.parentPhone = "Parent contact number is required.";
    if (!collegeOrCompany.trim()) formErrors.collegeOrCompany = "College/Company name is required.";
    if (!roomNumber) formErrors.roomNumber = "Please assign a room.";
    if (!bedNumber) formErrors.bedNumber = "Please select an available bed.";

    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      // scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Default stock photos for demo purposes
    const malePhotos = [
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop",
      "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&h=150&fit=crop"
    ];
    const femalePhotos = [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop",
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop"
    ];

    const finalPhoto = gender === 'Male' 
      ? malePhotos[Math.floor(Math.random() * malePhotos.length)]
      : femalePhotos[Math.floor(Math.random() * femalePhotos.length)];

    // Create student payload
    addStudent({
      photo: finalPhoto,
      name,
      gender,
      age: new Date().getFullYear() - new Date(dob).getFullYear() || 20,
      phone,
      email,
      parentName,
      parentPhone,
      address: address || "450 Jane Stanford Way",
      city: city || "Stanford",
      state: state || "California",
      zipCode: zipCode || "94305",
      collegeOrCompany,
      occupation,
      joiningDate,
      expectedCheckoutDate,
      roomNumber,
      bedNumber,
      foodPreference,
      specialDiet,
      bloodGroup: "O+", // default standard
      emergencyContact: emergencyContact || parentPhone,
      idProofType: "Aadhar",
      idProofNumber: "ID392849"
    });

    alert("Resident profile created and room bed reserved successfully!");
    navigate('/admin/students');
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 text-left">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Resident Enrolment</h1>
          <p className="text-xs text-slate-500">Register new students or professionals, assign room beds, and set mess configurations.</p>
        </div>
        <button
          onClick={() => navigate('/admin/students')}
          className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-1 shrink-0"
        >
          <X className="h-4 w-4" />
          <span>Cancel</span>
        </button>
      </div>

      {errors && Object.keys(errors).length > 0 && (
        <div className="rounded-xl bg-red-50 border border-red-100 p-4 text-xs font-semibold text-red-600 flex gap-2">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold uppercase tracking-wider text-[10px]">Form Validation Failed:</p>
            <ul className="mt-1 list-disc list-inside space-y-0.5">
              {Object.values(errors).map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Main Form Entry */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. PERSONAL INFORMATION */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="h-5 w-5 text-blue-500" />
            <span>Personal Identification Dossier</span>
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Full Name *</label>
              <input
                type="text"
                placeholder="First and last name"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Date of Birth</label>
              <input
                type="date"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Gender</label>
              <div className="mt-2.5 flex gap-4">
                <label className="flex items-center gap-1.5 font-semibold text-slate-600">
                  <input
                    type="radio"
                    name="gender"
                    checked={gender === 'Male'}
                    onChange={() => setGender('Male')}
                    className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Male
                </label>
                <label className="flex items-center gap-1.5 font-semibold text-slate-600">
                  <input
                    type="radio"
                    name="gender"
                    checked={gender === 'Female'}
                    onChange={() => setGender('Female')}
                    className="h-4 w-4 border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  Female
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Phone Number *</label>
              <input
                type="text"
                placeholder="+1 (555) 019-2834"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Email Address *</label>
              <input
                type="email"
                placeholder="example@student.com"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Permanent Address</label>
              <input
                type="text"
                placeholder="Street name and number"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">City</label>
              <input
                type="text"
                placeholder="e.g. Palo Alto"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">State</label>
              <input
                type="text"
                placeholder="e.g. California"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Zip Code</label>
              <input
                type="text"
                placeholder="94305"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* 2. GUARDIAN & EMERGENCY CONTACTS */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="h-5 w-5 text-indigo-500" />
            <span>Guardian & Emergency Logistics</span>
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Guardian Name *</label>
              <input
                type="text"
                placeholder="Parent or emergency guardian name"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Guardian Contact Phone *</label>
              <input
                type="text"
                placeholder="+1 (555) 012-3928"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={parentPhone}
                onChange={(e) => setParentPhone(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Secondary Emergency Contact</label>
              <input
                type="text"
                placeholder="+1 (555) 024-3849"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* 3. ACADEMIC & PROFESSIONAL DETAILS */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="h-5 w-5 text-purple-500" />
            <span>Affiliation & Resident Tenancy</span>
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Occupation Type</label>
              <select
                value={occupation}
                onChange={(e) => setOccupation(e.target.value as 'Student' | 'Professional')}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
              >
                <option value="Student">Student</option>
                <option value="Professional">Corporate Professional</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">College / Company Affiliation *</label>
              <input
                type="text"
                placeholder="e.g. Stanford University or Google"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={collegeOrCompany}
                onChange={(e) => setCollegeOrCompany(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Joining Date</label>
              <input
                type="date"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Expected Checkout Date</label>
              <input
                type="date"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={expectedCheckoutDate}
                onChange={(e) => setExpectedCheckoutDate(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* 4. DORMITORY ROOM ALLOCATION */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Home className="h-5 w-5 text-blue-600" />
            <span>Room Bed Block Assignment</span>
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Select Block Room *</label>
              <select
                value={roomNumber}
                onChange={(e) => { setRoomNumber(e.target.value); setBedNumber(""); }}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
              >
                <option value="">-- Choose a Room with capacity --</option>
                {availableRooms.map(r => (
                  <option key={r.roomNumber} value={r.roomNumber}>
                    Room {r.roomNumber} - Floor {r.floor} ({r.roomType}, {r.availableBeds} beds free)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Assign Bed Letter *</label>
              <select
                value={bedNumber}
                onChange={(e) => setBedNumber(e.target.value)}
                disabled={!roomNumber}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white disabled:opacity-50"
              >
                <option value="">-- Select Bed --</option>
                {availableBedsForSelectedRoom.map(b => (
                  <option key={b.id} value={b.bedNumber}>
                    Bed {b.bedNumber} (Status: Available)
                  </option>
                ))}
              </select>
              {!roomNumber && <p className="text-[10px] text-slate-400 mt-1">Select a room first to see available beds.</p>}
            </div>
          </div>
        </div>

        {/* 5. FOOD PREFERENCE */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Utensils className="h-5 w-5 text-emerald-500" />
            <span>Mess Attendance & Food Preference</span>
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Food Preference Diet</label>
              <div className="mt-2.5 flex gap-4">
                <label className="flex items-center gap-1.5 font-semibold text-slate-600">
                  <input
                    type="radio"
                    name="food"
                    checked={foodPreference === 'Veg'}
                    onChange={() => setFoodPreference('Veg')}
                    className="h-4 w-4 border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  Vegetarian
                </label>
                <label className="flex items-center gap-1.5 font-semibold text-slate-600">
                  <input
                    type="radio"
                    name="food"
                    checked={foodPreference === 'Non Veg'}
                    onChange={() => setFoodPreference('Non Veg')}
                    className="h-4 w-4 border-slate-300 text-red-600 focus:ring-red-500"
                  />
                  Non-Vegetarian
                </label>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase">Special Diet Notes (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Gluten free, peanut allergies"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
                value={specialDiet}
                onChange={(e) => setSpecialDiet(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* 6. PHOTO & IDENTIFICATION PROOFS */}
        <div className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs text-left">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Upload className="h-5 w-5 text-pink-500" />
            <span>ID Verification Docs & Photos</span>
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            {/* Student Photo */}
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 flex flex-col items-center justify-center text-center">
              <Upload className="h-8 w-8 text-slate-400 mb-2" />
              <span className="font-semibold text-slate-700 text-xs">Resident Portrait Photograph</span>
              <span className="text-[10px] text-slate-400 mt-0.5">JPEG or PNG under 2MB</span>
              
              <button
                type="button"
                onClick={() => setPhotoUploaded(true)}
                className={`mt-3 rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                  photoUploaded 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-white text-blue-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {photoUploaded ? '✔ Photo Uploaded' : 'Simulate Upload'}
              </button>
            </div>

            {/* ID proof scan */}
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 flex flex-col items-center justify-center text-center">
              <Upload className="h-8 w-8 text-slate-400 mb-2" />
              <span className="font-semibold text-slate-700 text-xs">ID Verification Scan (Aadhar/Passport)</span>
              <span className="text-[10px] text-slate-400 mt-0.5">PDF or High-Res Image under 5MB</span>
              
              <button
                type="button"
                onClick={() => setIdUploaded(true)}
                className={`mt-3 rounded-lg px-3 py-1.5 text-[11px] font-bold ${
                  idUploaded 
                    ? 'bg-green-100 text-green-700 border border-green-200' 
                    : 'bg-white text-blue-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {idUploaded ? '✔ ID Proof Uploaded' : 'Simulate Upload'}
              </button>
            </div>
          </div>
        </div>

        {/* Submission Buttons */}
        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => navigate('/admin/students')}
            className="rounded-xl bg-slate-100 px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Discard
          </button>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-6 py-3 text-xs font-bold text-white hover:bg-blue-700 transition-all hover:shadow-lg hover:shadow-blue-200"
          >
            <Save className="h-4.5 w-4.5" />
            <span>Submit Registration</span>
          </button>
        </div>

      </form>
    </div>
  );
};
