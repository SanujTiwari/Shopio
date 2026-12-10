import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";
import { HiPencil, HiCheck } from "react-icons/hi2";
import { getProfile, updateProfile } from "../redux/slices/authSlice";
import toast from "react-hot-toast";

const Profile = () => {
  const dispatch = useDispatch();
  const { user, profile, loading } = useSelector((state) => state.auth);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", street: "", city: "", state: "", zipCode: "", country: "" });

  useEffect(() => {
    dispatch(getProfile());
  }, [dispatch]);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || "",
        phone: profile.phone || "",
        street: profile.address?.street || "",
        city: profile.address?.city || "",
        state: profile.address?.state || "",
        zipCode: profile.address?.zipCode || "",
        country: profile.address?.country || "",
      });
    }
  }, [profile]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(updateProfile({
        name: form.name,
        phone: form.phone,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          zipCode: form.zipCode,
          country: form.country,
        },
      })).unwrap();
      toast.success("Profile updated!");
      setEditing(false);
    } catch {
      toast.error("Failed to update profile");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="section-title mb-8">
        My Profile
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center">
              <span className="text-white text-2xl font-bold">{user?.name?.[0]?.toUpperCase()}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-surface-100">{profile?.name || user?.name}</h2>
              <p className="text-surface-400">{profile?.email || user?.email}</p>
              {user?.role === "admin" && (
                <span className="badge bg-primary-500/20 text-primary-400 mt-1">Admin</span>
              )}
            </div>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="btn-secondary flex items-center gap-2 text-sm py-2"
          >
            {editing ? <HiCheck className="w-4 h-4" /> : <HiPencil className="w-4 h-4" />}
            {editing ? "Cancel" : "Edit"}
          </button>
        </div>

        {editing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">Name</label>
                <input name="name" value={form.name} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} className="input-field" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-surface-300 mb-1.5">Street</label>
                <input name="street" value={form.street} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">City</label>
                <input name="city" value={form.city} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">State</label>
                <input name="state" value={form.state} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">ZIP Code</label>
                <input name="zipCode" value={form.zipCode} onChange={handleChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-300 mb-1.5">Country</label>
                <input name="country" value={form.country} onChange={handleChange} className="input-field" />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-surface-500 uppercase tracking-wider">Phone</p>
                <p className="text-surface-200 mt-1">{profile?.phone || "Not set"}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-surface-500 uppercase tracking-wider">Member Since</p>
                <p className="text-surface-200 mt-1">{profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "—"}</p>
              </div>
            </div>
            {profile?.address?.street && (
              <div>
                <p className="text-xs font-medium text-surface-500 uppercase tracking-wider">Address</p>
                <p className="text-surface-200 mt-1">
                  {[profile.address.street, profile.address.city, profile.address.state, profile.address.zipCode, profile.address.country]
                    .filter(Boolean)
                    .join(", ")}
                </p>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Profile;
