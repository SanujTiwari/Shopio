import { useEffect, useState } from "react";
import { Search, ShieldCheck, ShieldOff } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import api from "../../api/axios";
import toast from "react-hot-toast";

const ManageCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadCustomers = async (q = "") => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/customers", {
        params: { search: q },
      });
      setCustomers(data);
    } catch {
      toast.error("Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers(search);
  }, [search]);

  const handleToggleStatus = async (customer) => {
    const nextStatus = !customer.isActive;
    try {
      await api.patch(`/admin/customers/${customer._id}/status`, {
        isActive: nextStatus,
      });
      setCustomers((prev) =>
        prev.map((c) =>
          c._id === customer._id ? { ...c, isActive: nextStatus } : c
        )
      );
      toast.success(
        `${customer.name} ${nextStatus ? "activated" : "deactivated"}`
      );
    } catch (err) {
      toast.error(err.message || "Could not update status");
    }
  };

  return (
    <AdminLayout>
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1E2336]">
          Customer Management
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">
          View registered customers, order activity, and account status
        </p>
      </div>

      <div className="card p-4 flex items-center gap-3">
        <Search className="w-4 h-4 text-gray-400 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers by name or email..."
          className="w-full text-sm text-[#1E2336] placeholder-gray-400 focus:outline-none"
        />
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-12 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-[#F8F9FB]">
                  <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                    Customer
                  </th>
                  <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                    Phone
                  </th>
                  <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                    Orders
                  </th>
                  <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                    Total Spent
                  </th>
                  <th className="text-left py-3.5 px-4 font-semibold text-gray-700">
                    Status
                  </th>
                  <th className="text-right py-3.5 px-4 font-semibold text-gray-700">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id} className="border-b border-gray-100">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#1E2336]">{c.name}</p>
                      <p className="text-xs text-gray-500">{c.email}</p>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      {c.phone || "—"}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#1E2336]">
                      {c.orderCount}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#F97316]">
                      ₹{c.totalSpent.toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`badge ${
                          c.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {c.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleToggleStatus(c)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                          c.isActive
                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                        }`}
                      >
                        {c.isActive ? (
                          <>
                            <ShieldOff className="w-3.5 h-3.5" /> Deactivate
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5" /> Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-gray-500 text-sm"
                    >
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default ManageCustomers;
