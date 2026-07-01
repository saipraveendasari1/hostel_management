/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bed as BedIcon, Home, User, Check, AlertCircle, Calendar, Utensils, X, Filter } from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Bed, Student } from '../../types';

export const BedManagement: React.FC = () => {
  const { rooms, beds, students } = useHostel();
  const navigate = useNavigate();

  // Filters State
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [statusFilter, setStatusFilter] = useState<string>("All");

  // Selected Bed for Detail Modal
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);

  // Filter beds according to selected floor and status
  const displayedRooms = useMemo(() => {
    return rooms.filter(r => r.floor === selectedFloor);
  }, [rooms, selectedFloor]);

  const bedOccupantMap = useMemo(() => {
    const map = new Map<string, Student>();
    students.forEach(s => {
      if (s.roomNumber && s.bedNumber) {
        map.set(`${s.roomNumber}-${s.bedNumber}`, s);
      }
    });
    return map;
  }, [students]);

  const handleBedClick = (bed: Bed) => {
    if (bed.status === 'Occupied') {
      setSelectedBed(bed);
    } else if (bed.status === 'Available') {
      const confirm = window.confirm(`Bed ${bed.bedNumber} in Room ${bed.roomNumber} is available. Would you like to register a resident for this bed?`);
      if (confirm) {
        navigate(`/admin/add-student?room=${bed.roomNumber}&bed=${bed.bedNumber}`);
      }
    } else {
      alert(`Bed ${bed.bedNumber} is currently reserved for upcoming registrations.`);
    }
  };

  const selectedBedOccupant = useMemo(() => {
    if (!selectedBed) return null;
    return bedOccupantMap.get(`${selectedBed.roomNumber}-${selectedBed.bedNumber}`) || null;
  }, [selectedBed, bedOccupantMap]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="text-left">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Bed Allocation Grid</h1>
        <p className="text-xs text-slate-500">Interactive schematic of hostel beds. Click on any bed unit to view resident dossiers or assign bookings.</p>
      </div>

      {/* Bed Legend Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        {/* Floor selection tabs */}
        <div className="flex bg-slate-100 rounded-xl p-1 shrink-0">
          {[1, 2, 3, 4, 5].map((fl) => (
            <button
              key={fl}
              onClick={() => setSelectedFloor(fl)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                selectedFloor === fl 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Floor {fl}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500 border border-emerald-600" />
            <span>Available (Green)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-red-500 border border-red-600" />
            <span>Occupied (Red)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-amber-400 border border-amber-500" />
            <span>Reserved (Yellow)</span>
          </div>
        </div>
      </div>

      {/* Interactive Visual Block Map */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {displayedRooms.map((room) => {
          // Get beds belonging to this room
          const roomBeds = beds.filter(b => b.roomNumber === room.roomNumber);

          return (
            <div 
              key={room.roomNumber}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs hover:border-slate-300 transition-all text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                <div className="flex items-center gap-1.5">
                  <Home className="h-4 w-4 text-slate-400" />
                  <span className="font-bold text-slate-800 text-sm">Room {room.roomNumber}</span>
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">{room.roomType} Sharing</span>
              </div>

              {/* Bed layout buttons */}
              <div className="grid grid-cols-5 gap-1.5">
                {roomBeds.map((bed) => {
                  let statusBg = "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100";
                  if (bed.status === 'Occupied') {
                    statusBg = "bg-red-50 border-red-200 text-red-700 hover:bg-red-100";
                  } else if (bed.status === 'Reserved') {
                    statusBg = "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100";
                  }

                  return (
                    <button
                      key={bed.id}
                      onClick={() => handleBedClick(bed)}
                      className={`flex flex-col items-center justify-center border rounded-xl py-2 px-1 transition-all group cursor-pointer ${statusBg}`}
                      title={`Bed ${bed.bedNumber} - ${bed.status}`}
                    >
                      <BedIcon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                      <span className="text-[10px] font-bold mt-1">{bed.bedNumber}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* BED OCCUPANT DETAILS MODAL */}
      {selectedBed && selectedBedOccupant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl text-left animate-in fade-in zoom-in-95 duration-200">
            <button 
              onClick={() => setSelectedBed(null)}
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Header info */}
            <div className="flex flex-col items-center text-center pb-4 border-b border-slate-100">
              <img
                src={selectedBedOccupant.photo}
                alt={selectedBedOccupant.name}
                className="h-20 w-20 rounded-full border-2 border-slate-200 object-cover shadow-xs"
              />
              <h3 className="text-base font-extrabold text-slate-900 mt-2.5">{selectedBedOccupant.name}</h3>
              <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full mt-1">
                Resident ID: {selectedBedOccupant.id}
              </span>
            </div>

            {/* List Details */}
            <div className="mt-4 space-y-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Allocated Bed</span>
                <span className="text-blue-600 font-extrabold">Room {selectedBed.roomNumber} &bull; Bed {selectedBed.bedNumber}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Joining Date</span>
                <span className="text-slate-700 font-bold flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {selectedBedOccupant.joiningDate}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Phone Contact</span>
                <span className="text-slate-700 font-extrabold">{selectedBedOccupant.phone}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Food Preference</span>
                {selectedBedOccupant.foodPreference === 'Veg' ? (
                  <span className="rounded bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">Veg Preference</span>
                ) : (
                  <span className="rounded bg-red-50 border border-red-100 px-1.5 py-0.5 text-[10px] font-bold text-red-700">Non-Veg preference</span>
                )}
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">ID Verification</span>
                <span className="text-slate-700 font-bold text-[11px]">
                  {selectedBedOccupant.idProofType} ({selectedBedOccupant.idProofNumber})
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold text-[10px] uppercase">Fee Balance</span>
                {selectedBedOccupant.feeStatus === 'Paid' ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-extrabold text-emerald-700">No Due</span>
                ) : (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-[9px] font-extrabold text-red-700 animate-pulse">Fees Pending</span>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                onClick={() => {
                  setSelectedBed(null);
                  navigate('/admin/students?search=' + selectedBedOccupant.id);
                }}
                className="flex-1 rounded-xl bg-blue-50 px-3 py-2 text-center text-xs font-bold text-blue-600 hover:bg-blue-100 transition-all cursor-pointer"
              >
                Go to Dossier
              </button>
              <button
                onClick={() => setSelectedBed(null)}
                className="rounded-xl bg-slate-100 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-200 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
