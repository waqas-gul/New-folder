import React, { useState, useEffect } from "react";
import Header from "../components/shared/Header";
import Modal from "../components/shared/Modal";
import { Plus, Edit2, Trash2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import {
  fetchMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
} from "../store/slices/materialSlice";

interface FormData {
  name: string;
  description: string;
  unit: string;
  unit_price: number;
  quantity: number;
}

const Materials: React.FC = () => {
  const dispatch = useAppDispatch();
  const { materials, loading, error } = useAppSelector(
    (state) => state.materials,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    description: "",
    unit: "piece",
    unit_price: 0,
    quantity: 0,
  });

  const units = ["piece", "kg", "meter", "cubic meter", "liter", "box", "ton"];

  useEffect(() => {
    console.log("Materials page - fetching materials from backend");
    dispatch(fetchMaterials());
  }, [dispatch]);

  const handleOpenModal = (material?: any) => {
    if (material) {
      setEditingId(material.id);
      setFormData({
        name: material.name,
        description: material.description || "",
        unit: material.unit,
        unit_price: material.unit_price,
        quantity: material.quantity,
      });
      console.log("Materials page - editing material:", material.id);
    } else {
      setEditingId(null);
      setFormData({
        name: "",
        description: "",
        unit: "piece",
        unit_price: 0,
        quantity: 0,
      });
      console.log("Materials page - creating new material");
    }
    setIsModalOpen(true);
  };

  const handleSaveMaterial = async () => {
    if (!formData.name || formData.unit_price <= 0) {
      alert("Please fill in required fields (Name, Unit Price)");
      return;
    }

    if (editingId) {
      console.log("Materials page - updating material:", editingId, formData);
      dispatch(updateMaterial({ id: editingId, data: formData }));
    } else {
      console.log("Materials page - creating material:", formData);
      dispatch(createMaterial(formData));
    }
    setIsModalOpen(false);
  };

  const handleDeleteMaterial = (id: number) => {
    if (window.confirm("Are you sure you want to delete this material?")) {
      console.log("Materials page - deleting material:", id);
      dispatch(deleteMaterial(id));
    }
  };

  const calculateTotal = (unitPrice: number, qty: number) => {
    return (unitPrice * qty).toFixed(2);
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <Header
        title="Materials"
        subtitle="Manage materials inventory and pricing"
      />

      <div className="p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">All Materials</h2>
            <p className="text-sm text-gray-500 mt-1">
              {materials.length} materials in inventory
            </p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="btn-gold px-4 py-2 text-sm font-semibold flex items-center gap-2 shadow-gold"
          >
            <Plus size={16} />
            Add Material
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-700 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-8 text-gray-400">
            Loading materials...
          </div>
        )}

        {!loading && materials.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            No materials found
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-dark-600">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Material Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Unit
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Unit Price
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Quantity
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Total Value
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">
                      Description
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {materials.map((material: any) => (
                    <tr
                      key={material.id}
                      className="border-b border-dark-600 hover:bg-dark-700/50 transition-colors"
                    >
                      <td className="px-6 py-4 text-sm text-white">
                        {material.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {material.unit}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        AED {material.unit_price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {material.quantity}
                      </td>
                      <td className="px-6 py-4 text-sm text-gold-400 font-semibold">
                        AED{" "}
                        {calculateTotal(material.unit_price, material.quantity)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {material.description || "-"}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenModal(material)}
                            className="p-2 rounded-lg hover:bg-dark-600 text-gray-400 hover:text-gold-400 transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDeleteMaterial(material.id)}
                            className="p-2 rounded-lg hover:bg-dark-600 text-gray-400 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? "Edit Material" : "Add New Material"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Material Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Enter material name"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Enter material description"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-300 mb-2">Unit *</label>
              <select
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
                className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              >
                {units.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit.charAt(0).toUpperCase() + unit.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Unit Price (AED) *
              </label>
              <input
                type="number"
                value={formData.unit_price}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    unit_price: parseFloat(e.target.value) || 0,
                  })
                }
                className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
                placeholder="0.00"
                step="0.01"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">Quantity</label>
            <input
              type="number"
              value={formData.quantity}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  quantity: parseFloat(e.target.value) || 0,
                })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="0"
              step="0.01"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveMaterial}
              className="btn-gold px-4 py-2 text-sm font-semibold shadow-gold"
            >
              {editingId ? "Update Material" : "Add Material"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Materials;
