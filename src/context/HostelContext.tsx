/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Student, Room, Bed, FeeRecord, LeaveRequest, WeeklyMenu, MessAttendance, HostelSettings, AdminProfile } from '../types';
import { initializeMockData, getStoredData, setStoredData } from '../data/mockData';

interface HostelContextType {
  rooms: Room[];
  beds: Bed[];
  students: Student[];
  fees: FeeRecord[];
  leaves: LeaveRequest[];
  weeklyMenu: WeeklyMenu | null;
  attendance: MessAttendance[];
  settings: HostelSettings | null;
  adminProfile: AdminProfile | null;
  
  // Auth state
  currentUser: {
    type: 'admin' | 'student';
    id?: string;
    username?: string;
    name: string;
    photo?: string;
  } | null;

  // Actions
  loginAdmin: (username: string, password: string) => boolean;
  loginStudent: (studentId: string, password: string) => boolean;
  logout: () => void;
  
  addStudent: (student: Omit<Student, 'id' | 'feeStatus' | 'leaveStatus' | 'currentStatus'>) => void;
  updateStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  vacateRoom: (studentId: string) => void;
  assignRoom: (studentId: string, roomNumber: string, bedNumber: string) => void;
  
  markFeePaid: (feeId: string, amount: number) => void;
  approveLeave: (leaveId: string) => void;
  rejectLeave: (leaveId: string) => void;
  applyLeave: (studentId: string, fromDate: string, toDate: string, reason: string) => void;
  
  updateWeeklyMenu: (day: keyof WeeklyMenu, mealType: keyof WeeklyMenu['Monday'], mealContent: string) => void;
  saveMessAttendance: (attendanceList: MessAttendance[]) => void;
  updateSettings: (settings: HostelSettings) => void;
  updateAdminProfile: (profile: AdminProfile) => void;

  isLoading: boolean;
}

const HostelContext = createContext<HostelContextType | undefined>(undefined);

export const HostelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [beds, setBeds] = useState<Bed[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [weeklyMenu, setWeeklyMenu] = useState<WeeklyMenu | null>(null);
  const [attendance, setAttendance] = useState<MessAttendance[]>([]);
  const [settings, setSettings] = useState<HostelSettings | null>(null);
  const [adminProfile, setAdminProfile] = useState<AdminProfile | null>(null);
  const [currentUser, setCurrentUser] = useState<HostelContextType['currentUser']>(null);

  useEffect(() => {
    // 1. Initialize mock data in localstorage if needed
    initializeMockData();

    // 2. Load states from localstorage
    setRooms(getStoredData<Room[]>('hostel_rooms', []));
    setBeds(getStoredData<Bed[]>('hostel_beds', []));
    setStudents(getStoredData<Student[]>('hostel_students', []));
    setFees(getStoredData<FeeRecord[]>('hostel_fees', []));
    setLeaves(getStoredData<LeaveRequest[]>('hostel_leaves', []));
    setWeeklyMenu(getStoredData<WeeklyMenu | null>('hostel_menu', null));
    setAttendance(getStoredData<MessAttendance[]>('hostel_attendance', []));
    setSettings(getStoredData<HostelSettings | null>('hostel_settings', null));
    setAdminProfile(getStoredData<AdminProfile | null>('hostel_admin_profile', null));

    // Restore login session if available
    const savedUser = localStorage.getItem('hostel_logged_in_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }

    setIsLoading(false);
  }, []);

  // Update localStorage helper
  const updateRoomsState = (newRooms: Room[]) => {
    setRooms(newRooms);
    setStoredData('hostel_rooms', newRooms);
  };

  const updateBedsState = (newBeds: Bed[]) => {
    setBeds(newBeds);
    setStoredData('hostel_beds', newBeds);
  };

  const updateStudentsState = (newStudents: Student[]) => {
    setStudents(newStudents);
    setStoredData('hostel_students', newStudents);
  };

  const updateFeesState = (newFees: FeeRecord[]) => {
    setFees(newFees);
    setStoredData('hostel_fees', newFees);
  };

  const updateLeavesState = (newLeaves: LeaveRequest[]) => {
    setLeaves(newLeaves);
    setStoredData('hostel_leaves', newLeaves);
  };

  const updateMenuState = (newMenu: WeeklyMenu) => {
    setWeeklyMenu(newMenu);
    setStoredData('hostel_menu', newMenu);
  };

  const updateAttendanceState = (newAttendance: MessAttendance[]) => {
    setAttendance(newAttendance);
    setStoredData('hostel_attendance', newAttendance);
  };

  // Auth Operations
  const loginAdmin = (username: string, password: string): boolean => {
    if (adminProfile && username === adminProfile.username && password === 'admin123') {
      const userObj: HostelContextType['currentUser'] = {
        type: 'admin',
        username: adminProfile.username,
        name: adminProfile.name,
        photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop'
      };
      setCurrentUser(userObj);
      localStorage.setItem('hostel_logged_in_user', JSON.stringify(userObj));
      return true;
    }
    return false;
  };

  const loginStudent = (studentId: string, password: string): boolean => {
    const student = students.find(s => s.id.toLowerCase() === studentId.toLowerCase());
    // For demo purposes, allow any valid student ID with password 'student123'
    if (student && password === 'student123') {
      const userObj: HostelContextType['currentUser'] = {
        type: 'student',
        id: student.id,
        name: student.name,
        photo: student.photo
      };
      setCurrentUser(userObj);
      localStorage.setItem('hostel_logged_in_user', JSON.stringify(userObj));
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('hostel_logged_in_user');
  };

  // CRUD Students
  const addStudent = (studentData: Omit<Student, 'id' | 'feeStatus' | 'leaveStatus' | 'currentStatus'>) => {
    const nextId = `STU${20260000 + students.length + 1}`;
    
    // Allocate bed status
    let updatedBeds = [...beds];
    let updatedRooms = [...rooms];

    if (studentData.roomNumber && studentData.bedNumber) {
      const bedId = `${studentData.roomNumber}-${studentData.bedNumber}`;
      updatedBeds = beds.map(b => b.id === bedId ? { ...b, status: 'Occupied' as const, studentId: nextId } : b);
      
      updatedRooms = rooms.map(r => {
        if (r.roomNumber === studentData.roomNumber) {
          const occupied = r.occupiedBeds + 1;
          const available = r.capacity - occupied;
          return {
            ...r,
            occupiedBeds: occupied,
            availableBeds: available,
            status: (available === 0 ? 'Full' : 'Available') as Room['status']
          };
        }
        return r;
      });
    }

    const newStudent: Student = {
      ...studentData,
      id: nextId,
      feeStatus: 'Pending',
      leaveStatus: 'No Leave',
      currentStatus: 'In Hostel'
    };

    updateStudentsState([newStudent, ...students]);
    updateBedsState(updatedBeds);
    updateRoomsState(updatedRooms);

    // Create Initial Fee Record for the Student
    const newFee: FeeRecord = {
      id: `FEE2026${2000 + fees.length + 1}`,
      studentId: nextId,
      studentName: newStudent.name,
      roomNumber: newStudent.roomNumber,
      bedNumber: newStudent.bedNumber,
      monthlyFee: settings?.monthlyRent || 600,
      deposit: settings?.securityDeposit || 1200,
      dueAmount: settings?.monthlyRent || 600,
      paidAmount: 0,
      dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 5 days from now
      status: 'Pending'
    };
    updateFeesState([newFee, ...fees]);
  };

  const updateStudent = (updatedStudent: Student) => {
    // Check if room/bed assignment changed
    const original = students.find(s => s.id === updatedStudent.id);
    let updatedBeds = [...beds];
    let updatedRooms = [...rooms];

    if (original && (original.roomNumber !== updatedStudent.roomNumber || original.bedNumber !== updatedStudent.bedNumber)) {
      // 1. Release original bed
      if (original.roomNumber && original.bedNumber) {
        const origBedId = `${original.roomNumber}-${original.bedNumber}`;
        updatedBeds = updatedBeds.map(b => b.id === origBedId ? { ...b, status: 'Available' as const, studentId: undefined } : b);
        
        updatedRooms = updatedRooms.map(r => {
          if (r.roomNumber === original.roomNumber) {
            const occupied = Math.max(0, r.occupiedBeds - 1);
            const available = r.capacity - occupied;
            return {
              ...r,
              occupiedBeds: occupied,
              availableBeds: available,
              status: (available === 0 ? 'Full' : 'Available') as Room['status']
            };
          }
          return r;
        });
      }

      // 2. Book new bed
      if (updatedStudent.roomNumber && updatedStudent.bedNumber) {
        const newBedId = `${updatedStudent.roomNumber}-${updatedStudent.bedNumber}`;
        updatedBeds = updatedBeds.map(b => b.id === newBedId ? { ...b, status: 'Occupied' as const, studentId: updatedStudent.id } : b);
        
        updatedRooms = updatedRooms.map(r => {
          if (r.roomNumber === updatedStudent.roomNumber) {
            const occupied = r.occupiedBeds + 1;
            const available = r.capacity - occupied;
            return {
              ...r,
              occupiedBeds: occupied,
              availableBeds: available,
              status: (available === 0 ? 'Full' : 'Available') as Room['status']
            };
          }
          return r;
        });
      }
    }

    const nextStudents = students.map(s => s.id === updatedStudent.id ? updatedStudent : s);
    updateStudentsState(nextStudents);
    updateBedsState(updatedBeds);
    updateRoomsState(updatedRooms);

    // Sync context user details if updated user is logged in
    if (currentUser?.type === 'student' && currentUser.id === updatedStudent.id) {
      const updatedUserObj = {
        ...currentUser,
        name: updatedStudent.name,
        photo: updatedStudent.photo
      };
      setCurrentUser(updatedUserObj);
      localStorage.setItem('hostel_logged_in_user', JSON.stringify(updatedUserObj));
    }
  };

  const deleteStudent = (id: string) => {
    const student = students.find(s => s.id === id);
    if (!student) return;

    let updatedBeds = [...beds];
    let updatedRooms = [...rooms];

    // Release bed
    if (student.roomNumber && student.bedNumber) {
      const bedId = `${student.roomNumber}-${student.bedNumber}`;
      updatedBeds = beds.map(b => b.id === bedId ? { ...b, status: 'Available' as const, studentId: undefined } : b);
      
      updatedRooms = rooms.map(r => {
        if (r.roomNumber === student.roomNumber) {
          const occupied = Math.max(0, r.occupiedBeds - 1);
          const available = r.capacity - occupied;
          return {
            ...r,
            occupiedBeds: occupied,
            availableBeds: available,
            status: (available === 0 ? 'Full' : 'Available') as Room['status']
          };
        }
        return r;
      });
    }

    updateStudentsState(students.filter(s => s.id !== id));
    updateBedsState(updatedBeds);
    updateRoomsState(updatedRooms);
    updateFeesState(fees.filter(f => f.studentId !== id));
    updateLeavesState(leaves.filter(l => l.studentId !== id));
  };

  const vacateRoom = (studentId: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student || !student.roomNumber) return;

    const originalRoom = student.roomNumber;
    const originalBed = student.bedNumber;

    const updatedStudent: Student = {
      ...student,
      roomNumber: "",
      bedNumber: "",
      currentStatus: 'Checked Out'
    };

    let updatedBeds = beds.map(b => 
      b.roomNumber === originalRoom && b.bedNumber === originalBed 
        ? { ...b, status: 'Available' as const, studentId: undefined } 
        : b
    );

    let updatedRooms = rooms.map(r => {
      if (r.roomNumber === originalRoom) {
        const occupied = Math.max(0, r.occupiedBeds - 1);
        const available = r.capacity - occupied;
        return {
          ...r,
          occupiedBeds: occupied,
          availableBeds: available,
          status: 'Available' as const
        };
      }
      return r;
    });

    updateStudentsState(students.map(s => s.id === studentId ? updatedStudent : s));
    updateBedsState(updatedBeds);
    updateRoomsState(updatedRooms);
  };

  const assignRoom = (studentId: string, roomNumber: string, bedNumber: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const updatedStudent: Student = {
      ...student,
      roomNumber,
      bedNumber,
      currentStatus: 'In Hostel'
    };

    const bedId = `${roomNumber}-${bedNumber}`;
    let updatedBeds = beds.map(b => b.id === bedId ? { ...b, status: 'Occupied' as const, studentId } : b);
    
    let updatedRooms = rooms.map(r => {
      if (r.roomNumber === roomNumber) {
        const occupied = r.occupiedBeds + 1;
        const available = r.capacity - occupied;
        return {
          ...r,
          occupiedBeds: occupied,
          availableBeds: available,
          status: (available === 0 ? 'Full' : 'Available') as Room['status']
        };
      }
      return r;
    });

    updateStudentsState(students.map(s => s.id === studentId ? updatedStudent : s));
    updateBedsState(updatedBeds);
    updateRoomsState(updatedRooms);
  };

  // Fee Operations
  const markFeePaid = (feeId: string, amount: number) => {
    const updatedFees = fees.map(f => {
      if (f.id === feeId) {
        const due = Math.max(0, f.dueAmount - amount);
        const paid = f.paidAmount + amount;
        const status: FeeRecord['status'] = due === 0 ? 'Paid' : 'Pending';
        return {
          ...f,
          paidAmount: paid,
          dueAmount: due,
          paymentDate: new Date().toISOString().split('T')[0],
          status
        };
      }
      return f;
    });

    updateFeesState(updatedFees);

    // Sync student fee status if all fees are clear
    const record = fees.find(f => f.id === feeId);
    if (record) {
      const studentFees = updatedFees.filter(f => f.studentId === record.studentId);
      const isAnyOverdue = studentFees.some(f => f.status === 'Overdue');
      const isAnyPending = studentFees.some(f => f.status === 'Pending');
      
      const newStatus: Student['feeStatus'] = isAnyOverdue 
        ? 'Overdue' 
        : (isAnyPending ? 'Pending' : 'Paid');

      updateStudentsState(students.map(s => s.id === record.studentId ? { ...s, feeStatus: newStatus } : s));
    }
  };

  // Leave Operations
  const approveLeave = (leaveId: string) => {
    const leave = leaves.find(l => l.id === leaveId);
    if (!leave) return;

    updateLeavesState(leaves.map(l => l.id === leaveId ? { ...l, status: 'Approved' as const } : l));
    
    // Set student currentStatus to 'On Leave'
    updateStudentsState(students.map(s => 
      s.id === leave.studentId 
        ? { ...s, leaveStatus: 'Approved' as const, currentStatus: 'On Leave' as const } 
        : s
    ));
  };

  const rejectLeave = (leaveId: string) => {
    const leave = leaves.find(l => l.id === leaveId);
    if (!leave) return;

    updateLeavesState(leaves.map(l => l.id === leaveId ? { ...l, status: 'Rejected' as const } : l));
    updateStudentsState(students.map(s => 
      s.id === leave.studentId 
        ? { ...s, leaveStatus: 'No Leave' as const } 
        : s
    ));
  };

  const applyLeave = (studentId: string, fromDate: string, toDate: string, reason: string) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const diffTime = Math.abs(new Date(toDate).getTime() - new Date(fromDate).getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

    const newLeave: LeaveRequest = {
      id: `LV2026${200 + leaves.length + 1}`,
      studentId,
      studentName: student.name,
      roomNumber: student.roomNumber,
      fromDate,
      toDate,
      days,
      reason,
      status: 'Pending'
    };

    updateLeavesState([newLeave, ...leaves]);
    updateStudentsState(students.map(s => s.id === studentId ? { ...s, leaveStatus: 'Pending Approval' as const } : s));
  };

  // Food Operations
  const updateWeeklyMenu = (day: keyof WeeklyMenu, mealType: keyof WeeklyMenu['Monday'], mealContent: string) => {
    if (!weeklyMenu) return;
    const updatedMenu = {
      ...weeklyMenu,
      [day]: {
        ...weeklyMenu[day],
        [mealType]: mealContent
      }
    };
    updateMenuState(updatedMenu);
  };

  const saveMessAttendance = (attendanceList: MessAttendance[]) => {
    // Merge new with old
    const currentDay = '2026-07-01';
    const remaining = attendance.filter(a => a.date !== currentDay);
    updateAttendanceState([...attendanceList, ...remaining]);
  };

  // Settings
  const updateSettings = (updatedSettings: HostelSettings) => {
    setSettings(updatedSettings);
    setStoredData('hostel_settings', updatedSettings);
  };

  const updateAdminProfile = (updatedProfile: AdminProfile) => {
    setAdminProfile(updatedProfile);
    setStoredData('hostel_admin_profile', updatedProfile);
    
    // Sync current user name if admin is logged in
    if (currentUser?.type === 'admin') {
      const updatedUserObj = {
        ...currentUser,
        name: updatedProfile.name
      };
      setCurrentUser(updatedUserObj);
      localStorage.setItem('hostel_logged_in_user', JSON.stringify(updatedUserObj));
    }
  };

  return (
    <HostelContext.Provider value={{
      rooms,
      beds,
      students,
      fees,
      leaves,
      weeklyMenu,
      attendance,
      settings,
      adminProfile,
      currentUser,
      loginAdmin,
      loginStudent,
      logout,
      addStudent,
      updateStudent,
      deleteStudent,
      vacateRoom,
      assignRoom,
      markFeePaid,
      approveLeave,
      rejectLeave,
      applyLeave,
      updateWeeklyMenu,
      saveMessAttendance,
      updateSettings,
      updateAdminProfile,
      isLoading
    }}>
      {children}
    </HostelContext.Provider>
  );
};

export const useHostel = () => {
  const context = useContext(HostelContext);
  if (context === undefined) {
    throw new Error('useHostel must be used within a HostelProvider');
  }
  return context;
};
