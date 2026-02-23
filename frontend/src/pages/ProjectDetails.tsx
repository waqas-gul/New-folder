import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchProject } from "../store/slices/projectSlice";
import { fetchWorkers } from "../store/slices/workerSlice";
import Header from "../components/shared/Header";
import Badge from "../components/shared/Badge";
import { ArrowLeft } from "lucide-react";

const ProjectDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { current: project, loading, error } = useAppSelector((s) => s.projects);
  const { workers = [] } = useAppSelector((s) => s.workers) ?? {};

  useEffect(() => {
    if (id) {
      dispatch(fetchProject(parseInt(id, 10)));
    }
    dispatch(fetchWorkers());
  }, [id, dispatch]);

  const getWorkerNames = (workerIds?: number[]) => {
    if (!workerIds || workerIds.length === 0) return "No workers assigned";
    return workerIds
      .map((workerId) => workers.find((w: any) => w.id === workerId)?.name)
      .filter(Boolean)
      .join(", ") || "No workers assigned";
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
                <p className="text-white">{getWorkerNames(project.worker_ids)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2 – Materials Used (placeholder) */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Materials Used
          </h2>
          <p className="text-gray-500 text-sm">(We will implement this next step.)</p>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;
