import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axios";

const Login = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/auth/login", form);

      // ✅ Store token separately
      localStorage.setItem("token", res.data.token);

      // ✅ Store user separately
      localStorage.setItem(
        "user",
        JSON.stringify(res.data.user)
      );

      alert(res.data.message);

      navigate("/");
      window.location.reload();

    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 md:p-8 rounded-2xl shadow-lg w-full max-w-md border border-green-100"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-green-700">
          Login
        </h2>

        <input
          name="email"
          placeholder="Email"
          onChange={handleChange}
          className="w-full border border-gray-300 p-3 rounded-lg mb-3
          focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
        />

        <input
          name="password"
          type="password"
          placeholder="Password"
          onChange={handleChange}
          className="w-full border border-gray-300 p-3 rounded-lg mb-4
          focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition"
        />

        <button
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600
          text-white py-3 rounded-lg font-medium
          hover:from-green-700 hover:to-emerald-700
          transition-all duration-200 shadow-md hover:shadow-lg"
        >
          Login
        </button>

        <p className="text-sm text-center mt-4 text-gray-600">
          Don’t have account?{" "}
          <Link
            to="/register"
            className="text-green-600 font-medium hover:underline"
          >
            Register
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;









