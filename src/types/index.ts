/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Student {
  id: string;
  photo: string;
  name: string;
  gender: 'Male' | 'Female';
  age: number;
  phone: string;
  email: string;
  parentName: string;
  parentPhone: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  collegeOrCompany: string;
  occupation: 'Student' | 'Professional';
  joiningDate: string;
  expectedCheckoutDate: string;
  roomNumber: string;
  bedNumber: string;
  foodPreference: 'Veg' | 'Non Veg';
  specialDiet?: string;
  bloodGroup: string;
  emergencyContact: string;
  idProofType: 'Aadhar' | 'PAN' | 'Passport' | 'Driving License';
  idProofNumber: string;
  idProofImage?: string;
  feeStatus: 'Paid' | 'Pending' | 'Overdue';
  leaveStatus: 'Active' | 'No Leave' | 'Pending Approval' | 'Approved';
  currentStatus: 'In Hostel' | 'On Leave' | 'Checked Out';
}

export interface Room {
  roomNumber: string;
  floor: number;
  roomType: 'Single' | 'Double' | 'Triple' | 'Quad';
  capacity: number;
  occupiedBeds: number;
  availableBeds: number;
  status: 'Available' | 'Full' | 'Maintenance';
}

export interface Bed {
  id: string; // e.g. "101-A"
  roomNumber: string;
  bedNumber: string; // e.g. "A", "B", "C", "D"
  status: 'Available' | 'Occupied' | 'Reserved';
  studentId?: string;
}

export interface FeeRecord {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  bedNumber: string;
  monthlyFee: number;
  deposit: number;
  dueAmount: number;
  paidAmount: number;
  dueDate: string;
  paymentDate?: string;
  status: 'Paid' | 'Pending' | 'Overdue';
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface MealMenu {
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
}

export interface WeeklyMenu {
  Monday: MealMenu;
  Tuesday: MealMenu;
  Wednesday: MealMenu;
  Thursday: MealMenu;
  Friday: MealMenu;
  Saturday: MealMenu;
  Sunday: MealMenu;
}

export interface MessAttendance {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  date: string;
  breakfast: 'Present' | 'Absent' | 'On Leave';
  lunch: 'Present' | 'Absent' | 'On Leave';
  dinner: 'Present' | 'Absent' | 'On Leave';
}

export interface HostelSettings {
  hostelName: string;
  contactNumber: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  logo: string;
  monthlyRent: number;
  securityDeposit: number;
  wifiSsid: string;
  gateClosingTime: string;
}

export interface AdminProfile {
  name: string;
  email: string;
  username: string;
  phone: string;
  role: string;
}
