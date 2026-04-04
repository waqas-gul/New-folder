import React, { useEffect, useState } from "react";
import Header from "../components/shared/Header";
import { Plus, Calendar } from "lucide-react";
import Modal from "../components/shared/Modal";
import Badge from "../components/shared/Badge";
import toast from "react-hot-toast";

const Attendance: React.FC = () => {
  const [showModal, setShowModal] = useState(false);
  const [attendance, setAttendance] = useState<any[]>([]);

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Attendance marked successfully!");
    setShowModal(false);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Attendance" subtitle="Track worker attendance" />

      <div className="p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Attendance Records</h2>
            <p className="text-sm text-gray-500 mt-1">Track daily worker attendance</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-gold px-4 py-2 text-sm font-semibold flex items-center gap-2 shadow-gold"
          >
            <Plus size={16} />
            Mark Attendance
          </button>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-6">
            <Calendar size={20} className="text-gold-500" />
            <div>
              <h3 className="font-semibold text-white">Today's Attendance</h3>
              <p className="text-xs text-gray-500 mt-0.5">{new Date().toLocaleDateString()}</p>
            </div>
          </div>

          <div className="space-y-3">
            {attendance.length === 0 ? (
              <p className="text-center py-8 text-gray-500">No attendance records yet.</p>
            ) : (
              attendance.map((record, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-dark-700 rounded-lg">
                  <div>
                    <p className="text-white font-semibold">Worker Name</p>
                    <p className="text-xs text-gray-500">Trade</p>
                  </div>
                  <Badge variant="success" label="Present" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={showModal} title="Mark Attendance" onClose={() => setShowModal(false)}>
        <form onSubmit={handleMarkAttendance} className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Worker</label>
            <select className="input-field" required>
              <option>Select Worker</option>
              <option>Ahmed Ali - Mason</option>
              <option>Mohammad Hassan - Electrician</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Status</label>
            <select className="input-field" required>
              <option>Present</option>
              <option>Absent</option>
              <option>Half Day</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Date</label>
            <input type="date" className="input-field" required />
          </div>
          <button type="submit" className="btn-gold w-full py-2.5 text-sm font-semibold">
            Mark Attendance
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Attendance;
