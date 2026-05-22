import { useEffect, useState } from "react";
import API from "../api/axios";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // ✅ Fetch orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/admin/orders");

      setOrders(data.orders || []);
    } catch (error) {
      console.error("Error fetching orders", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Update status (CORRECT FIELD - KEPT INTACT)
  const updateStatus = async (id, status) => {
    try {
      setUpdatingId(id);
      await API.patch(`/admin/orders/${id}/status`, {
        orderStatus: status, // 🔥 IMPORTANT - KEPT AS IS
      });

      setOrders((prev) =>
        prev.map((order) =>
          order._id === id
            ? { ...order, orderStatus: status }
            : order
        )
      );
    } catch (error) {
      console.error("Status update failed", error);
    } finally {
      setUpdatingId(null);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Status badge color mapping
  const getStatusConfig = (status) => {
    switch(status) {
      case "pending":
        return { bg: "bg-amber-500", label: "Pending" };
      case "shipped":
        return { bg: "bg-emerald-500", label: "Shipped" };
      case "delivered":
        return { bg: "bg-green-700", label: "Delivered" };
      default:
        return { bg: "bg-gray-500", label: status };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text text-transparent">
            Orders Management
          </h1>
          <p className="text-gray-600 mt-2">Manage and track customer orders</p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-green-200 rounded-full animate-spin border-t-green-600"></div>
              <p className="mt-4 text-gray-600">Loading orders...</p>
            </div>
          </div>
        )}

        {/* No Orders State */}
        {!loading && orders.length === 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Orders Found</h3>
            <p className="text-gray-500">Orders will appear here once customers place them</p>
          </div>
        )}

        {/* Orders Grid */}
        {!loading && orders.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {orders.map((order) => {
              const statusConfig = getStatusConfig(order.orderStatus);
              const isUpdating = updatingId === order._id;
              
              return (
                <div
                  key={order._id}
                  className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-green-100"
                >
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-5 py-3">
                    <div className="flex justify-between items-center">
                      <p className="text-white text-sm font-mono">
                        #{order._id.slice(-8)}
                      </p>
                      <span className={`${statusConfig.bg} px-3 py-1 rounded-full text-white text-xs font-semibold shadow-sm`}>
                        {statusConfig.label}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                    {/* User Info */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          </div>
                          <p className="font-semibold text-gray-800">
                            {order.user?.name || "Guest User"}
                          </p>
                        </div>
                        <p className="text-gray-500 text-sm ml-10">
                          Order ID: {order._id}
                        </p>
                      </div>
                      
                      {/* Amount */}
                      <div className="text-right">
                        <p className="text-xs text-gray-500 mb-1">Total Amount</p>
                        <p className="text-2xl font-bold text-green-600">
                          ₹{order.totalAmount?.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* Items Preview (if available) */}
                    {order.items && order.items.length > 0 && (
                      <div className="border-t border-gray-100 pt-3 mb-4">
                        <p className="text-xs text-gray-500 mb-2">Items ({order.items.length})</p>
                        <div className="flex flex-wrap gap-2">
                          {order.items.slice(0, 3).map((item, idx) => (
                            <span key={idx} className="text-xs bg-gray-50 px-2 py-1 rounded text-gray-600">
                              {item.name || `Item ${idx + 1}`}
                            </span>
                          ))}
                          {order.items.length > 3 && (
                            <span className="text-xs bg-gray-50 px-2 py-1 rounded text-gray-600">
                              +{order.items.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons - KEPT SAME ROUTES */}
                    <div className="flex gap-3 mt-4 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => updateStatus(order._id, "shipped")}
                        disabled={isUpdating || order.orderStatus === "shipped" || order.orderStatus === "delivered"}
                        className={`
                          flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm
                          transition-all duration-200 transform hover:scale-105 active:scale-95
                          ${order.orderStatus === "shipped" || order.orderStatus === "delivered"
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-emerald-500 hover:bg-emerald-600 text-white shadow-md hover:shadow-lg"
                          }
                        `}
                      >
                        {isUpdating && updatingId === order._id ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Ship
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => updateStatus(order._id, "delivered")}
                        disabled={isUpdating || order.orderStatus === "delivered"}
                        className={`
                          flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm
                          transition-all duration-200 transform hover:scale-105 active:scale-95
                          ${order.orderStatus === "delivered"
                            ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                            : "bg-green-700 hover:bg-green-800 text-white shadow-md hover:shadow-lg"
                          }
                        `}
                      >
                        {isUpdating && updatingId === order._id ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Deliver
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;