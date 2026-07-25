import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-5 py-20">
      <h1 className="font-display text-2xl font-semibold">Create your account</h1>
      <p className="text-ink/60 text-sm mt-1">Order from local kitchens in minutes.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <input className="input" placeholder="Full name" value={form.name} onChange={handleChange("name")} required />
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={handleChange("email")} required />
        <input className="input" placeholder="Phone number" value={form.phone} onChange={handleChange("phone")} />
        <input className="input" type="password" placeholder="Password (min. 6 characters)" value={form.password} onChange={handleChange("password")} required minLength={6} />
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="text-sm text-ink/60 mt-6 text-center">
        Already have an account?{" "}
        <Link to="/login" className="text-chili font-medium">
          Log in
        </Link>
      </p>
    </div>
  );
};

export default Register;
