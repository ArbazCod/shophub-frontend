import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // 🔥 FETCH PRODUCTS
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/products");

      // ✅ always set fresh data from backend
      setProducts(data.products || []);
    } catch (error) {
      console.error("Error fetching products", error);
      alert("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  // 🔥 DELETE PRODUCT (FIXED)
  const handleDelete = async (slug) => {
    const confirmDelete = window.confirm("Delete this product permanently?");
    if (!confirmDelete) return;

    try {
      await API.delete(`/products/${slug}`);

      // ✅ ALWAYS re-fetch from backend (no stale UI)
      await fetchProducts();

      alert("Product deleted ✅");
    } catch (error) {
      console.error("Delete failed", error);
      alert("Delete failed ❌");
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      
      {/* HEADER */}
      <h1 className="text-2xl md:text-3xl font-bold mb-6 text-gray-800">
        Admin Products
      </h1>

      {/* LOADING */}
      {loading ? (
        <p className="text-center mt-10 text-gray-500">
          Loading products...
        </p>
      ) : products.length === 0 ? (
        <p className="text-center text-gray-500">
          No products found
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white shadow-md rounded-xl p-4 hover:shadow-lg transition"
            >
              {/* IMAGE */}
              <img
                src={product.images?.[0] || "/placeholder.jpg"}
                alt={product.name}
                className="h-40 w-full object-cover rounded"
              />

              {/* INFO */}
              <h2 className="font-semibold mt-3 text-gray-800 truncate">
                {product.name}
              </h2>

              <p className="text-green-600 font-bold">
                ₹{product.price}
              </p>

              <p className="text-sm text-gray-500">
                Stock: {product.stock}
              </p>

              {/* ACTIONS */}
              <div className="flex gap-2 mt-4">
                
                {/* EDIT */}
                <button
                  onClick={() => {
                    navigate(`/admin/edit-product/${product.slug}`);
                  }}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-1 rounded"
                >
                  Edit
                </button>

                {/* DELETE */}
                <button
                  onClick={() => handleDelete(product.slug)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-1 rounded"
                >
                  Delete
                </button>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminProducts;