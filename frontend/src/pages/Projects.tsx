import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchProjects, createProject, updateProject, deleteProject, fetchAvailableWorkers } from "../store/slices/projectSlice";
import { fetchUsers } from "../store/slices/userSlice";
import { fetchCustomers } from "../store/slices/customerSlice";
import { fetchWorkers } from "../store/slices/workerSlice";
import Header from "../components/shared/Header";
import Badge from "../components/shared/Badge";
import Modal from "../components/shared/Modal";
import { Plus, Edit2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

const Projects: React.FC = () => {
  const dispatch = useAppDispatch();
  const { projects, loading } = useAppSelector((s) => s.projects);
  const { users } = useAppSelector((s) => s.users);
  const { customers } = useAppSelector((s) => s.customers);
  const { workers } = useAppSelector((s) => s.workers);
  const [availableWorkers, setAvailableWorkers] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    budget: "",
    start_date: "",
    end_date: "",
    manager_id: null as number | null,
    customer_id: null as number | null,
    worker_ids: [] as number[],
  });

  const managers = users.filter((u: any) => u.role === "project_manager");

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchUsers());
    dispatch(fetchCustomers());
    dispatch(fetchWorkers());
  }, [dispatch]);

  // Fetch available workers when modal opens
  useEffect(() => {
    if (showModal) {
      dispatch(fetchAvailableWorkers()).then((result: any) => {
        if (result.payload) {
          setAvailableWorkers(result.payload);
        }
      });
    }
  }, [showModal, dispatch]);

  const handleOpenModal = (project?: any) => {
    if (project) {
      setEditingId(project.id);
      setFormData({
        name: project.name,
        location: project.location || "",
        budget: project.budget.toString(),
        start_date: project.start_date || "",
        end_date: project.end_date || "",
        manager_id: project.manager_id || null,
        customer_id: project.customer_id || null,
        worker_ids: project.worker_ids || [],
      });
    } else {
      setEditingId(null);
      setFormData({ 
        name: "", 
        location: "", 
        budget: "", 
        start_date: "", 
        end_date: "", 
        manager_id: null,
        customer_id: null,
        worker_ids: [],
      });
    }
    setShowModal(true);
  };

  const handleWorkerToggle = (workerId: number) => {
    setFormData((prev) => ({
      ...prev,
      worker_ids: prev.worker_ids.includes(workerId)
        ? prev.worker_ids.filter((id) => id !== workerId)
        : [...prev.worker_ids, workerId],
    }));
  };

  const handleCreateOrUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        budget: parseFloat(formData.budget),
      };

      if (editingId) {
        await dispatch(updateProject({ id: editingId, data })).unwrap();
        toast.success("Project updated successfully!");
      } else {
        await dispatch(createProject(data)).unwrap();
        toast.success("Project created successfully!");
      }

      setShowModal(false);
      setFormData({ 
        name: "", 
        location: "", 
        budget: "", 
        start_date: "", 
        end_date: "", 
        manager_id: null,
        customer_id: null,
        worker_ids: [],
      });
      dispatch(fetchProjects());
    } catch (err: any) {
      toast.error(err || "Failed to save project");
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this project?")) {
      try {
        await dispatch(deleteProject(id)).unwrap();
        toast.success("Project deleted successfully!");
        dispatch(fetchProjects());
      } catch (err: any) {
        toast.error(err || "Failed to delete project");
      }
    }
  };

  const getManagerName = (managerId?: number) => {
    return users.find((u: any) => u.id === managerId)?.name || "-";
  };

  const getCustomerName = (customerId?: number) => {
    return customers.find((c: any) => c.id === customerId)?.name || "-";
  };

  const getWorkerNames = (workerIds?: number[]) => {
    if (!workerIds || workerIds.length === 0) return "No workers assigned";
    return workerIds
      .map((id) => workers.find((w: any) => w.id === id)?.name)
      .filter(Boolean)
      .join(", ");
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Projects" subtitle="Manage all your construction projects" />

      <div className="p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">All Projects</h2>
            <p className="text-sm text-gray-500 mt-1">{projects.length} projects total</p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="btn-gold px-4 py-2 text-sm font-semibold flex items-center gap-2 shadow-gold"
          >
            <Plus size={16} />
            New Project
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-400">Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="card p-12 text-center">
            <p className="text-gray-500">No projects yet. Create your first project!</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {projects.map((project) => (
              <div key={project.id} className="card p-6 hover:border-gold-500/40 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-white text-lg">{project.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{project.location}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={project.status === "active" ? "success" : project.status === "completed" ? "info" : "warning"} label={project.status} />
                    <button onClick={() => handleOpenModal(project)} className="p-2 rounded-lg hover:bg-dark-700 text-gray-400 hover:text-gold-400">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => handleDelete(project.id)} className="p-2 rounded-lg hover:bg-dark-700 text-gray-400 hover:text-red-400">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-4 text-sm mt-4 pt-4 border-t border-dark-600">
                  <div>
                    <p className="text-gray-500">Manager</p>
                    <p className="text-white font-semibold">{getManagerName(project.manager_id)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Customer</p>
                    <p className="text-white font-semibold">{getCustomerName(project.customer_id)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Budget</p>
                    <p className="text-white font-semibold">AED {project.budget.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Dates</p>
                    <p className="text-white font-semibold">{new Date(project.start_date).toLocaleDateString()} - {new Date(project.end_date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-dark-600">
                  <p className="text-gray-500 text-sm">Workers Assigned</p>
                  <p className="text-white font-semibold text-sm">{getWorkerNames(project.worker_ids)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={showModal} title={editingId ? "Edit Project" : "Create New Project"} onClose={() => setShowModal(false)}>
        <form onSubmit={handleCreateOrUpdate} className="space-y-4 max-h-96 overflow-y-auto">
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Project Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Villa Construction"
              required
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Location</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Dubai, UAE"
            />
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Budget (AED) *</label>
            <input
              type="number"
              value={formData.budget}
              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="500000"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">Start Date</label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block">End Date</label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Project Manager</label>
            <select
              value={formData.manager_id || ""}
              onChange={(e) => setFormData({ ...formData, manager_id: e.target.value ? parseInt(e.target.value) : null })}
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
            >
              <option value="">Select Manager</option>
              {managers.map((manager: any) => (
                <option key={manager.id} value={manager.id}>
                  {manager.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Customer</label>
            <select
              value={formData.customer_id || ""}
              onChange={(e) => setFormData({ ...formData, customer_id: e.target.value ? parseInt(e.target.value) : null })}
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
            >
              <option value="">Select Customer</option>
              {customers.map((customer: any) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-gray-400 mb-2 block">Assign Workers</label>
            <div className="bg-dark-600 border border-dark-500 rounded-lg p-3 space-y-2 max-h-40 overflow-y-auto">
              {availableWorkers.length === 0 ? (
                <p className="text-gray-500 text-sm">No available workers</p>
              ) : (
                availableWorkers.map((worker: any) => (
                  <label key={worker.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.worker_ids.includes(worker.id)}
                      onChange={() => handleWorkerToggle(worker.id)}
                      className="w-4 h-4"
                    />
                    <span className="text-white text-sm">{worker.name} ({worker.skill})</span>
                  </label>
                ))
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 px-4 py-2 bg-dark-600 text-white rounded-lg hover:bg-dark-500 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gold-400 text-black font-semibold rounded-lg hover:bg-gold-500 transition-colors"
            >
              {editingId ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Projects;
