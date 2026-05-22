import { useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import API from "./api/axios";

import Navbar from "./components/layout/Navbar";

// Context
import AuthProvider from "./context/AuthContext";

// Pages
import Home from "./pages/Home";
import Products from "./pages/Products";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";
import AddProduct from "./pages/AddProduct";

// Admin Pages
import AdminProducts from "./pages/AdminProducts";
import AdminOrders from "./pages/AdminOrders";
import EditProduct from "./pages/EditProduct";
import AdminDashboard from "./pages/AdminDashboard";
import AdminAnalytics from "./pages/AdminAnalytics"; // ✅ ADD THIS
import OrderSuccess from "./pages/OrderSuccess";
import Profile from "./pages/Profile";
import UserDashboard from "./pages/UserDashboard";
import Notifications from "./pages/Notifications";
import AdminUsers from "./pages/AdminUsers";
import AdminReviews from "./pages/AdminReviews";

// Routes
import AdminRoute from "./routes/AdminRoute";

function App() {
  const location = useLocation();

  useEffect(() => {
    API.get("/products")
      .then((res) => console.log("Products loaded:", res.data))
      .catch(console.error);
  }, []);

  const hideNavbar =
    location.pathname === "/login" ||
    location.pathname === "/register";

  return (
    <AuthProvider>
      {!hideNavbar && <Navbar />}

      <main className="min-h-screen bg-gray-50 px-4 md:px-8 lg:px-12 py-6">
        <Routes>

          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/reviews" element={<AdminReviews />} />

          {/* Admin */}
          <Route
            path="/admin/dashboard"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          {/* 🔥 NEW ANALYTICS PAGE */}
          <Route
            path="/admin/analytics"
            element={
              <AdminRoute>
                <AdminAnalytics />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/add-product"
            element={
              <AdminRoute>
                <AddProduct />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/products"
            element={
              <AdminRoute>
                <AdminProducts />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/orders"
            element={
              <AdminRoute>
                <AdminOrders />
              </AdminRoute>
            }
          />

          {/* SLUG-BASED EDIT */}
          <Route
            path="/admin/edit-product/:slug"
            element={
              <AdminRoute>
                <EditProduct />
              </AdminRoute>
            }
          />

        </Routes>
      </main>
    </AuthProvider>
  );
}

export default App;