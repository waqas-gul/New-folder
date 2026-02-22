import React, { useState, useEffect } from "react";
import Header from "../components/shared/Header";
import Badge from "../components/shared/Badge";
import Modal from "../components/shared/Modal";
import { Plus, Edit2, Trash2, Mail } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchUsers, createUser, updateUser, deleteUser } from "../store/slices/userSlice";

interface FormData {
  name: string;
  email: string;
  password: string;
  role: string;
}

const Users: React.FC = () => {
  const dispatch = useAppDispatch();
  const { users, loading, error } = useAppSelector((state) => state.users);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    password: "",
    role: "accountant",
  });

  useEffect(() => {
    console.log("Users page - fetching users from backend");
    dispatch(fetchUsers());
  }, [dispatch]);

  const handleOpenModal = (user?: any) => {
    if (user) {
      setEditingId(user.id);
      setFormData({
        name: user.name,
        email: user.email,
        password: "",
        role: user.role,
      });
      console.log("Users page - editing user:", user.id);
    } else {
      setEditingId(null);
      setFormData({
        name: "",
        email: "",
        password: "",
        role: "accountant",
      });
      console.log("Users page - creating new user");
    }
    setIsModalOpen(true);
  };

  const handleSaveUser = async () => {
    if (!formData.name || !formData.email || (!editingId && !formData.password)) {
      alert("Please fill in all required fields");
      return;
    }

    if (editingId) {
      console.log("Users page - updating user:", editingId, formData);
      dispatch(updateUser({ id: editingId, ...formData }));
    } else {
      console.log("Users page - creating user:", formData);
      dispatch(createUser(formData));
    }
    setIsModalOpen(false);
  };

  const handleDeleteUser = (id: number) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      console.log("Users page - deleting user:", id);
      dispatch(deleteUser(id));
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Users" subtitle="Manage system users and permissions" />

      <div className="p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">All Users</h2>
            <p className="text-sm text-gray-500 mt-1">
              {users.length} users registered
            </p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="btn-gold px-4 py-2 text-sm font-semibold flex items-center gap-2 shadow-gold"
          >
            <Plus size={16} />
            Add User
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-700 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-8 text-gray-400">Loading users...</div>
        )}

        {!loading && users.length === 0 ? (
          <div className="text-center py-8 text-gray-400">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-dark-600">
                <tr className="text-left text-gray-500 font-semibold">
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: any) => (
                  <tr
                    key={user.id}
                    className="border-b border-dark-600 hover:bg-dark-700/30 transition-all"
                  >
                    <td className="px-4 py-3">
                      <p className="text-white font-semibold">{user.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 text-gray-400">
                        <Mail size={14} />
                        {user.email}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          user.role === "admin"
                            ? "danger"
                            : user.role === "project_manager"
                              ? "success"
                              : "info"
                        }
                        label={user.role.replace("_", " ")}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={user.is_active ? "success" : "danger"}
                        label={user.is_active ? "Active" : "Inactive"}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(user)}
                          className="p-1.5 rounded-lg hover:bg-dark-700 text-gray-400 hover:text-gold-400"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-1.5 rounded-lg hover:bg-dark-700 text-gray-400 hover:text-red-400"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? "Edit User" : "Create New User"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Full Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Enter email"
            />
          </div>

          {!editingId && (
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Password *
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
                placeholder="Enter password"
              />
            </div>
          )}

          <div>
            <label className="block text-sm text-gray-300 mb-2">Role *</label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
            >
              <option value="accountant">Accountant</option>
              <option value="project_manager">Project Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-4 py-2 bg-dark-600 text-white rounded-lg hover:bg-dark-500 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveUser}
              className="flex-1 px-4 py-2 bg-gold-400 text-black font-semibold rounded-lg hover:bg-gold-500 transition-colors"
            >
              {editingId ? "Update User" : "Create User"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Users;
