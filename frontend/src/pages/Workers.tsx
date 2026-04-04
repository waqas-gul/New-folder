import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchWorkers, createWorker } from "../store/slices/workerSlice";
import Header from "../components/shared/Header";
import Badge from "../components/shared/Badge";
import Modal from "../components/shared/Modal";
import { Plus, Edit2, Trash2, Phone } from "lucide-react";
import toast from "react-hot-toast";

const Workers: React.FC = () => {
  const dispatch = useAppDispatch();
  const { workers, loading } = useAppSelector((s) => s.workers);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    trade: "",
    phone: "",
    nationality: "",
    daily_wage: "",
  });

  useEffect(() => {
    dispatch(fetchWorkers());
  }, [dispatch]);

  const handleCreateWorker = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await dispatch(
        createWorker({
          ...formData,
          daily_wage: parseFloat(formData.daily_wage),
        })
      ).unwrap();
      toast.success("Worker added successfully!");
      setShowModal(false);
      setFormData({ name: "", trade: "", phone: "", nationality: "", daily_wage: "" });
    } catch (err: any) {
      toast.error(err || "Failed to add worker");
    }
  };

  const trades = ["Mason", "Electrician", "Plumber", "Carpenter", "Painter", "Laborer"];

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Workers" subtitle="Manage your workforce" />

      <div className="p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">All Workers</h2>
            <p className="text-sm text-gray-500 mt-1">{workers.length} workers registered</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-gold px-4 py-2 text-sm font-semibold flex items-center gap-2 shadow-gold"
          >
            <Plus size={16} />
            Add Worker
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading workers...</p>
          </div>
        ) : workers.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500">No workers yet. Add your first worker!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workers.map((worker) => (
              <div key={worker.id} className="card p-6 hover:border-gold-500/40 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 rounded-full bg-gold-gradient/20 flex items-center justify-center">
                    <span className="text-gold-500 font-bold">{worker.name[0]}</span>
                  </div>
                  <Badge variant={worker.is_active ? "success" : "danger"} label={worker.is_active ? "Active" : "Inactive"} />
                </div>
                <h3 className="font-semibold text-white mb-1">{worker.name}</h3>
                <p className="text-xs text-gold-500 mb-3">{worker.trade}</p>
                <div className="space-y-2 text-sm border-t border-dark-600 pt-3">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Phone size={14} />
                    <span>{worker.phone || "N/A"}</span>
                  </div>
                  <div className="text-gray-500">
                    <span className="text-gray-400">Daily Wage:</span> AED {worker.daily_wage.toFixed(0)}
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button className="flex-1 px-3 py-1.5 rounded-lg bg-dark-700 text-white text-xs hover:bg-dark-600">Edit</button>
                  <button className="flex-1 px-3 py-1.5 rounded-lg bg-dark-700 text-red-400 text-xs hover:bg-dark-600">Remove</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showModal} title="Add New Worker" onClose={() => setShowModal(false)}>
        <form onSubmit={handleCreateWorker} className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Full Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="input-field"
              placeholder="Ahmed Ali"
              required
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Trade</label>
            <select
              value={formData.trade}
              onChange={(e) => setFormData({ ...formData, trade: e.target.value })}
              className="input-field"
              required
            >
              <option value="">Select Trade</option>
              {trades.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="input-field"
              placeholder="+971501234567"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Nationality</label>
            <input
              type="text"
              value={formData.nationality}
              onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
              className="input-field"
              placeholder="Pakistani"
            />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Daily Wage (AED)</label>
            <input
              type="number"
              value={formData.daily_wage}
              onChange={(e) => setFormData({ ...formData, daily_wage: e.target.value })}
              className="input-field"
              placeholder="150"
              required
            />
          </div>
          <button type="submit" className="btn-gold w-full py-2.5 text-sm font-semibold">
            Add Worker
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default Workers;
