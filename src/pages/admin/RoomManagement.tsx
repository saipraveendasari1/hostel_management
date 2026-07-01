/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Users, AlertCircle, Eye, LogOut, ShieldAlert, X, Plus, Filter } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Room, Student } from '../../types';

export const RoomManagement: React.FC = () => {
  const { rooms, students, vacateRoom, updateStudent } = useHostel();
  const navigate = useNavigate();

  // Filters State
  const [filterFloor, setFilterFloor] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");

  // Selected Room for Residents Review Drawer
  const [reviewRoom, setReviewRoom] = useState<Room | null>(null);

  // Filter Rooms
  const filteredRooms = useMemo(() => {
    return rooms.filter(room => {
      const matchesFloor = filterFloor === "All" || room.floor === Number(filterFloor);
      
      const matchesStatus = filterStatus === "All" || 
        (filterStatus === "Full" && room.occupiedBeds === room.capacity) ||
        (filterStatus === "Available" && room.occupiedBeds < room.capacity && room.status !== 'Maintenance') ||
        (filterStatus === "Maintenance" && room.status === 'Maintenance');

      return matchesFloor && matchesStatus;
    });
  }, [rooms, filterFloor, filterStatus]);

  // Residents in selected room
  const roomResidents = useMemo(() => {
    if (!reviewRoom) return [];
    return students.filter(s => s.roomNumber === reviewRoom.roomNumber && s.currentStatus === 'In Hostel');
  }, [reviewRoom, students]);

  // Handle Bed Vacate directly from room drawer
  const handleVacate = (studentId: string) => {
    const confirm = window.confirm("Are you sure you want to vacate this resident from their assigned bed? This bed will immediately become available for other allocations.");
    if (confirm) {
      vacateRoom(studentId);
      // Refresh selected room detail after state update
      if (reviewRoom) {
        const updatedRoom = rooms.find(r => r.roomNumber === reviewRoom.roomNumber);
        if (updatedRoom) {
          setReviewRoom(updatedRoom);
        } else {
          setReviewRoom(null);
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 text-left md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Room Inventory Blocks</h1>
          <p className="text-xs text-slate-500">Track and assign students to our {rooms.length} dormitory rooms across 5 floor wings.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => alert("Configure Rooms workflow: Admin can add new wings or blocks in the next version of the ERP.")}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            + Create New Room
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <Filter className="h-4 w-4 text-blue-500" />
          <span>Quick Filters</span>
        </div>
        
        <div className="flex flex-wrap gap-3">
          {/* Floor filter */}
          <div>
            <select
              value={filterFloor}
              onChange={(e) => setFilterFloor(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Floors</option>
              <option value="1">Floor 1 Wing</option>
              <option value="2">Floor 2 Wing</option>
              <option value="3">Floor 3 Wing</option>
              <option value="4">Floor 4 Wing</option>
              <option value="5">Floor 5 Wing</option>
            </select>
          </div>

          {/* Status filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 outline-hidden focus:border-blue-500 focus:bg-white"
            >
              <option value="All">All Statuses</option>
              <option value="Available">Available Beds</option>
              <option value="Full">Fully Occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Room Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredRooms.map((room) => {
          const occupancyRate = (room.occupiedBeds / room.capacity) * 100;
          const isFull = room.occupiedBeds === room.capacity;
          const isMaintenance = room.status === 'Maintenance';

          return (
            <div 
              key={room.roomNumber}
              className="group rounded-xl border border-slate-200/80 bg-white p-5 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Home className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-800 text-sm">Room {room.roomNumber}</h3>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Floor {room.floor} Wing</span>
                    </div>
                  </div>
                  
                  {isMaintenance ? (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold text-slate-500 border border-slate-200">
                      Maintenance
                    </span>
                  ) : isFull ? (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-[9px] font-bold text-red-700">
                      Full
                    </span>
                  ) : (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-[9px] font-bold text-green-700">
                      {room.availableBeds} Free
                    </span>
                  )}
                </div>

                {/* Technical stats */}
                <div className="mt-5 grid grid-cols-2 gap-2 text-[11px] text-slate-500 font-semibold border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase tracking-wide">Sharing style</span>
                    <span className="text-slate-700 font-bold">{room.roomType} Sharing</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase tracking-wide">Capacity</span>
                    <span className="text-slate-700 font-bold">{room.occupiedBeds} / {room.capacity} Beds</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-3.5">
                  <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase mb-1">
                    <span>Occupancy Rate</span>
                    <span className={isFull ? 'text-red-500' : 'text-blue-600'}>{Math.round(occupancyRate)}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        isFull ? 'bg-red-500' : isMaintenance ? 'bg-slate-400' : 'bg-blue-600'
                      }`}
                      style={{ width: `${occupancyRate}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-5 pt-3.5 border-t border-slate-100 flex gap-2">
                <button
                  onClick={() => setReviewRoom(room)}
                  className="flex-1 rounded-lg border border-slate-200 py-1.5 text-center text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-blue-600 hover:border-blue-100 transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View Beds</span>
                </button>
                <button
                  onClick={() => navigate('/admin/add-student?room=' + room.roomNumber)}
                  disabled={isFull || isMaintenance}
                  className="rounded-lg bg-blue-600 px-3 py-1.5 text-center text-xs font-bold text-white hover:bg-blue-700 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  title="Assign resident to this room"
                >
                  Assign
                </button>
              </div>
            </div>
          );
        })}
        {filteredRooms.length === 0 && (
          <div className="col-span-full rounded-xl border border-dashed border-slate-200 py-16 text-center text-slate-400">
            No rooms match your active search settings.
          </div>
        )}
      </div>

      {/* VIEW BEDS & RESIDENTS DRAWER / MODAL */}
      {reviewRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setReviewRoom(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900">Room {reviewRoom.roomNumber} Residents Dossier</h3>
            <p className="text-xs text-slate-400">Total Capacity: {reviewRoom.capacity} beds &bull; {reviewRoom.occupiedBeds} occupied &bull; {reviewRoom.availableBeds} available</p>

            <div className="mt-5 space-y-3.5">
              {/* Bed Allocation list mapping */}
              {['A', 'B', 'C', 'D', 'E'].slice(0, reviewRoom.capacity).map((bedLetter) => {
                const occupant = roomResidents.find(s => s.bedNumber === bedLetter);

                return (
                  <div 
                    key={bedLetter}
                    className={`rounded-xl border p-3 flex items-center justify-between text-xs ${
                      occupant 
                        ? 'border-blue-100 bg-blue-50/20' 
                        : 'border-slate-100 bg-slate-50/30 border-dashed'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-bold ${
                        occupant ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-400'
                      }`}>
                        {bedLetter}
                      </div>

                      {occupant ? (
                        <div className="flex items-center gap-2.5">
                          <img
                            src={occupant.photo}
                            alt={occupant.name}
                            className="h-8 w-8 rounded-full border border-slate-200 object-cover shadow-xs"
                          />
                          <div className="text-left">
                            <span className="block font-bold text-slate-800">{occupant.name}</span>
                            <span className="block text-[9px] text-slate-400 font-semibold">{occupant.id} &bull; {occupant.phone}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="text-left text-slate-400 font-semibold italic">
                          Bed Available for booking
                        </div>
                      )}
                    </div>

                    {occupant ? (
                      <button
                        onClick={() => handleVacate(occupant.id)}
                        className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                        title="Vacate Bed allocation"
                      >
                        <LogOut className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setReviewRoom(null);
                          navigate(`/admin/add-student?room=${reviewRoom.roomNumber}&bed=${bedLetter}`);
                        }}
                        className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-bold text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
                      >
                        Book Bed
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4 flex justify-end">
              <button
                onClick={() => setReviewRoom(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
