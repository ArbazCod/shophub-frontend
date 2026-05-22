import { useEffect, useState } from "react";
import API from "../api/axios";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [shipmentData, setShipmentData] = useState({});

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get("/orders/my-orders");
      setOrders(res.data.orders);
    } catch (err) {
      console.error(err.response?.data || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // 🧾 DOWNLOAD INVOICE
  const downloadInvoice = async (orderId) => {
    try {
      const res = await API.get(`/orders/${orderId}/invoice`, {
        responseType: "blob",
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");

      link.href = url;
      link.setAttribute("download", `invoice_${orderId}.pdf`);

      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error("Invoice download failed", err);
    }
  };

  // 🚚 FETCH SHIPMENT (FIXED)
  const fetchShipment = async (orderId) => {
    try {
      console.log("CLICKED TRACK:", orderId);

      const res = await API.get(`/shipments/${orderId}`); // ✅ FIXED URL

      console.log("SHIPMENT RESPONSE:", res.data);

      setShipmentData((prev) => ({
        ...prev,
        [orderId]: res.data.shipment,
      }));

    } catch (err) {
      console.error(
        "Shipment fetch error",
        err.response?.data || err.message
      );
      alert("Shipment not found or not created yet");
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    try {
      setCancellingId(id);
      await API.put(`/orders/${id}/cancel`);
      alert("Order cancelled successfully");
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Cancel failed");
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <div className="p-10">Loading...</div>;
  if (!orders.length) return <div className="p-10 text-center">No Orders Yet</div>;

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">My Orders</h1>

        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-5 rounded-xl shadow">

              {/* Order Info */}
              <div className="flex justify-between mb-3">
                <div>
                  <p className="text-sm text-gray-500">Order ID</p>
                  <p className="font-mono">{order._id.slice(-12)}</p>
                </div>

                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Items */}
              <div className="space-y-2 mb-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between">
                    <p>{item.name} × {item.quantity}</p>
                    <p>₹{item.priceAtTime * item.quantity}</p>
                  </div>
                ))}
              </div>

              {/* Footer */}
              <div className="flex justify-between items-center mt-4">
                <div>
                  <p className="text-gray-500 text-sm">Total</p>
                  <p className="text-xl font-bold">₹{order.totalAmount}</p>
                </div>

                <div className="flex gap-3 flex-wrap">

                  {/* Invoice */}
                  <button
                    onClick={() => downloadInvoice(order._id)}
                    className="px-4 py-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
                  >
                    Invoice
                  </button>

                  {/* Track */}
                  <button
                    onClick={() => fetchShipment(order._id)}
                    className="px-4 py-2 bg-purple-50 text-purple-600 rounded hover:bg-purple-100"
                  >
                    Track
                  </button>

                  {/* Cancel */}
                  {order.orderStatus === "pending" && (
                    <button
                      onClick={() => handleCancel(order._id)}
                      disabled={cancellingId === order._id}
                      className="px-4 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100"
                    >
                      {cancellingId === order._id ? "Cancelling..." : "Cancel"}
                    </button>
                  )}
                </div>
              </div>

              {/* Shipment */}
              {shipmentData[order._id] && (
                <div className="mt-4 border-t pt-3">

                  <p className="font-semibold text-purple-700">
                    Status: {shipmentData[order._id].status}
                  </p>

                  <p className="text-sm text-gray-500 mb-2">
                    Tracking: {shipmentData[order._id].trackingNumber}
                  </p>

                  <div className="space-y-1 text-sm">
                    {shipmentData[order._id].timeline.map((step, i) => (
                      <div key={i}>
                        • {step.status} — {step.description}
                      </div>
                    ))}
                  </div>

                </div>
              )}

            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Orders;