import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchProject } from "../store/slices/projectSlice";
import { fetchWorkers } from "../store/slices/workerSlice";
import {
  fetchProjectMaterials,
  addMaterialToProject,
  removeMaterialFromProject,
} from "../store/slices/materialSlice";
import { fetchMaterials } from "../store/slices/materialSlice";
import Header from "../components/shared/Header";
import Badge from "../components/shared/Badge";
import Modal from "../components/shared/Modal";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    current: project,
    loading,
    error,
  } = useAppSelector((s) => s.projects);
  const { workers = [] } = useAppSelector((s) => s.workers) ?? {};
  const { materials = [] } = useAppSelector((s) => s.materials) ?? {};
  const { projectMaterials = [] } = useAppSelector((s) => s.materials) ?? {};
  const [isAddMaterialModalOpen, setIsAddMaterialModalOpen] = useState(false);
  const [selectedMaterialId, setSelectedMaterialId] = useState<number | null>(
    null,
  );
  const [materialQuantity, setMaterialQuantity] = useState<number>(0);

  useEffect(() => {
    if (id) {
      const projectId = parseInt(id, 10);
      dispatch(fetchProject(projectId));
      dispatch(fetchProjectMaterials(projectId));
    }
    dispatch(fetchWorkers());
    dispatch(fetchMaterials());
  }, [id, dispatch]);

  const getWorkerNames = (workerIds?: number[]) => {
    if (!workerIds || workerIds.length === 0) return "No workers assigned";
    return (
      workerIds
        .map((workerId) => workers.find((w: any) => w.id === workerId)?.name)
        .filter(Boolean)
        .join(", ") || "No workers assigned"
    );
  };

  const formatDate = (date?: string) =>
    date ? new Date(date).toLocaleDateString() : "-";

  const timeline =
    project?.start_date || project?.end_date
      ? `${formatDate(project.start_date)} – ${formatDate(project.end_date)}`
      : "-";

  if (loading) {
    return (
      <div className="flex-1 overflow-y-auto">
        <Header title="Project Details" subtitle="" />
        <div className="p-8">
          <p className="text-gray-400 text-center py-12">Loading project...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="flex-1 overflow-y-auto">
        <Header title="Project Details" subtitle="" />
        <div className="p-8">
          <p className="text-red-400 text-center py-12">
            {error || "Project not found"}
          </p>
          <button
            onClick={() => navigate("/projects")}
            className="flex items-center gap-2 text-gold-400 hover:text-gold-300"
          >
            <ArrowLeft size={16} />
            Back to Projects
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Project Details" subtitle="" />

      <div className="p-8 space-y-6 animate-fade-in">
        <button
          onClick={() => navigate("/projects")}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-4"
        >
          <ArrowLeft size={16} />
          Back to Projects
        </button>

        {/* Section 1 – Project Information */}
        <div className="card p-6">
          <h1 className="text-2xl font-bold text-white mb-6">{project.name}</h1>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Location
                </p>
                <p className="text-white">{project.location || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Client
                </p>
                <p className="text-white">{project.client || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Manager
                </p>
                <p className="text-white">{project.manager || "-"}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Budget
                </p>
                <p className="text-white">
                  AED {project.budget.toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Timeline
                </p>
                <p className="text-white">{timeline}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Status
                </p>
                <Badge
                  variant={
                    project.status === "active"
                      ? "success"
                      : project.status === "completed"
                        ? "info"
                        : "warning"
                  }
                  label={project.status}
                />
              </div>
              <div className="col-span-2">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Workers Assigned
                </p>
                <p className="text-white">
                  {getWorkerNames(project.worker_ids)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2 – Materials Used */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Materials Used</h2>
            <button
              onClick={() => {
                setSelectedMaterialId(null);
                setMaterialQuantity(0);
                setIsAddMaterialModalOpen(true);
              }}
              className="btn-gold px-3 py-1.5 text-sm font-semibold flex items-center gap-2 shadow-gold"
            >
              <Plus size={14} />
              Add Material
            </button>
          </div>

          {projectMaterials.length === 0 ? (
            <p className="text-gray-500 text-sm">
              No materials assigned to this project yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-dark-600">
                    <th className="text-left px-4 py-3 text-gray-400">
                      Material
                    </th>
                    <th className="text-left px-4 py-3 text-gray-400">Unit</th>
                    <th className="text-left px-4 py-3 text-gray-400">
                      Unit Price
                    </th>
                    <th className="text-left px-4 py-3 text-gray-400">
                      Quantity
                    </th>
                    <th className="text-left px-4 py-3 text-gray-400">Total</th>
                    <th className="text-center px-4 py-3 text-gray-400">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {projectMaterials.map((pm: any) => (
                    <tr
                      key={pm.id}
                      className="border-b border-dark-600 hover:bg-dark-700/50"
                    >
                      <td className="px-4 py-3 text-white">
                        {pm.material.name}
                      </td>
                      <td className="px-4 py-3 text-gray-400">
                        {pm.material.unit}
                      </td>
                      <td className="px-4 py-3 text-gray-400">
                        AED {pm.material.unit_price.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-gray-400">{pm.quantity}</td>
                      <td className="px-4 py-3 text-gold-400 font-semibold">
                        AED {(pm.material.unit_price * pm.quantity).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => {
                            if (id) {
                              dispatch(
                                removeMaterialFromProject({
                                  projectId: parseInt(id, 10),
                                  materialId: pm.material_id,
                                }),
                              );
                            }
                          }}
                          className="p-1 rounded hover:bg-dark-600 text-gray-400 hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add Material Modal */}
        <Modal
          isOpen={isAddMaterialModalOpen}
          onClose={() => setIsAddMaterialModalOpen(false)}
          title="Add Material to Project"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Material *
              </label>
              <select
                value={selectedMaterialId || ""}
                onChange={(e) =>
                  setSelectedMaterialId(parseInt(e.target.value, 10))
                }
                className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              >
                <option value="">Select a material</option>
                {materials.map((material: any) => (
                  <option key={material.id} value={material.id}>
                    {material.name} ({material.unit}) - AED{" "}
                    {material.unit_price.toFixed(2)}/{material.unit}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Quantity *
              </label>
              <input
                type="number"
                value={materialQuantity}
                onChange={(e) =>
                  setMaterialQuantity(parseFloat(e.target.value) || 0)
                }
                className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
                placeholder="Enter quantity"
                step="0.01"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4">
              <button
                onClick={() => setIsAddMaterialModalOpen(false)}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (id && selectedMaterialId && materialQuantity > 0) {
                    dispatch(
                      addMaterialToProject({
                        projectId: parseInt(id, 10),
                        data: {
                          material_id: selectedMaterialId,
                          quantity: materialQuantity,
                        },
                      }),
                    );
                    setIsAddMaterialModalOpen(false);
                  }
                }}
                className="btn-gold px-4 py-2 text-sm font-semibold shadow-gold"
              >
                Add Material
              </button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default ProjectDetails;
