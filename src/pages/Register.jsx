import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/register", form);

      // ✅ store token + user
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      alert(res.data.message);
      navigate("/");
    } catch (err) {
      alert(err.response?.data?.message || "Register failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-gradient-to-br from-green-50 to-emerald-100 px-4">

      {/* Top Branding */}
      <div className="absolute top-4 left-6">
        <Link to="/" className="text-xl font-bold text-green-700">
          Shop
        </Link>
      </div>

      {/* Register Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 md:p-8 rounded-2xl shadow-lg w-full max-w-md border border-green-100"
      >
        <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center text-green-700">
          Create Account
        </h2>

        <input
          name="name"
          placeholder="Full Name"
          onChange={handleChange}
          className="w-full border border-gray-300 p-3 rounded-lg mb-3
          focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
        />

        <input
          name="email"
          type="email"
          placeholder="Email Address"
          onChange={handleChange}
          className="w-full border border-gray-300 p-3 rounded-lg mb-3
          focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          onChange={handleChange}
          className="w-full border border-gray-300 p-3 rounded-lg mb-4
          focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
        />

        <button
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600
          text-white py-3 rounded-lg font-semibold
          hover:from-green-700 hover:to-emerald-700
          transition-all duration-200 shadow-md hover:shadow-lg"
        >
          Register
        </button>

        {/* Redirect */}
        <p className="text-sm text-center mt-4 text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="text-green-600 font-medium hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Register;