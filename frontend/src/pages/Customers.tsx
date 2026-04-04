import React, { useState, useEffect } from "react";
import Header from "../components/shared/Header";
import Badge from "../components/shared/Badge";
import Modal from "../components/shared/Modal";
import { Plus, Edit2, Trash2, Mail, Phone, MapPin } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppRedux";
import { fetchCustomers, createCustomer, updateCustomer, deleteCustomer } from "../store/slices/customerSlice";

interface FormData {
  name: string;
  email: string;
  phone: string;
  address: string;
  company_name: string;
}

const Customers: React.FC = () => {
  const dispatch = useAppDispatch();
  const { customers, loading, error } = useAppSelector((state) => state.customers);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    address: "",
    company_name: "",
  });

  useEffect(() => {
    console.log("Customers page - fetching customers from backend");
    dispatch(fetchCustomers());
  }, [dispatch]);

  const handleOpenModal = (customer?: any) => {
    if (customer) {
      setEditingId(customer.id);
      setFormData({
        name: customer.name,
        email: customer.email,
        phone: customer.phone || "",
        address: customer.address || "",
        company_name: customer.company_name || "",
      });
      console.log("Customers page - editing customer:", customer.id);
    } else {
      setEditingId(null);
      setFormData({
        name: "",
        email: "",
        phone: "",
        address: "",
        company_name: "",
      });
      console.log("Customers page - creating new customer");
    }
    setIsModalOpen(true);
  };

  const handleSaveCustomer = async () => {
    if (!formData.name || !formData.email) {
      alert("Please fill in required fields (Name, Email)");
      return;
    }

    if (editingId) {
      console.log("Customers page - updating customer:", editingId, formData);
      dispatch(updateCustomer({ id: editingId, data: formData }));
    } else {
      console.log("Customers page - creating customer:", formData);
      dispatch(createCustomer(formData));
    }
    setIsModalOpen(false);
  };

  const handleDeleteCustomer = (id: number) => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      console.log("Customers page - deleting customer:", id);
      dispatch(deleteCustomer(id));
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <Header title="Customers" subtitle="Manage customer information and details" />

      <div className="p-8 space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">All Customers</h2>
            <p className="text-sm text-gray-500 mt-1">
              {customers.length} customers registered
            </p>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="btn-gold px-4 py-2 text-sm font-semibold flex items-center gap-2 shadow-gold"
          >
            <Plus size={16} />
            Add Customer
          </button>
        </div>

        {error && (
          <div className="p-4 bg-red-900/20 border border-red-700 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {loading && (
          <div className="text-center py-8 text-gray-400">Loading customers...</div>
        )}

        {!loading && customers.length === 0 ? (
          <div className="text-center py-8 text-gray-400">No customers found</div>
        ) : (
          <div className="grid gap-4">
            {customers.map((customer: any) => (
              <div key={customer.id} className="card p-6 hover:border-gold-500/40 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-white text-lg">{customer.name}</h3>
                    {customer.company_name && (
                      <p className="text-sm text-gray-500 mt-1">{customer.company_name}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenModal(customer)}
                      className="p-2 rounded-lg hover:bg-dark-700 text-gray-400 hover:text-gold-400"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDeleteCustomer(customer.id)}
                      className="p-2 rounded-lg hover:bg-dark-700 text-gray-400 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <Mail size={14} />
                    <span>{customer.email}</span>
                  </div>
                  {customer.phone && (
                    <div className="flex items-center gap-2 text-gray-400">
                      <Phone size={14} />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                  {customer.address && (
                    <div className="col-span-2 flex items-start gap-2 text-gray-400">
                      <MapPin size={14} className="mt-0.5 flex-shrink-0" />
                      <span>{customer.address}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? "Edit Customer" : "Add New Customer"}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Customer Name *
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Enter customer name"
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

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Phone
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Enter phone number"
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Address
            </label>
            <textarea
              value={formData.address}
              onChange={(e) =>
                setFormData({ ...formData, address: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Enter address"
              rows={2}
            />
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Company Name
            </label>
            <input
              type="text"
              value={formData.company_name}
              onChange={(e) =>
                setFormData({ ...formData, company_name: e.target.value })
              }
              className="w-full px-3 py-2 bg-dark-600 border border-dark-500 rounded-lg text-white focus:outline-none focus:border-gold-400"
              placeholder="Enter company name (optional)"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="flex-1 px-4 py-2 bg-dark-600 text-white rounded-lg hover:bg-dark-500 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveCustomer}
              className="flex-1 px-4 py-2 bg-gold-400 text-black font-semibold rounded-lg hover:bg-gold-500 transition-colors"
            >
              {editingId ? "Update Customer" : "Add Customer"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Customers;
