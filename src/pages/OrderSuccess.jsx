import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import API from "../api/axios";

const OrderSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const orderId = searchParams.get("orderId");

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/orders");
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  // 🧾 DOWNLOAD INVOICE FUNCTION
  const downloadInvoice = async () => {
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
      alert("Invoice not available yet (payment may not be verified)");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="bg-white p-6 md:p-10 rounded-2xl shadow-lg text-center max-w-md w-full">

        {/* ✅ ICON */}
        <div className="text-green-600 text-5xl mb-4">✔️</div>

        {/* TITLE */}
        <h1 className="text-2xl md:text-3xl font-bold mb-2">
          Payment Successful
        </h1>

        {/* MESSAGE */}
        <p className="text-gray-600 mb-4">
          Your order has been placed successfully.
        </p>

        {/* ORDER ID */}
        {orderId && (
          <p className="text-sm text-gray-500 mb-4">
            Order ID: <span className="font-semibold">{orderId}</span>
          </p>
        )}

        {/* 🧾 DOWNLOAD INVOICE BUTTON */}
        {orderId && (
          <button
            onClick={downloadInvoice}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 mb-3"
          >
            Download Invoice
          </button>
        )}

        {/* VIEW ORDERS */}
        <button
          onClick={() => navigate("/orders")}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
        >
          View Orders
        </button>

        {/* AUTO REDIRECT */}
        <p className="text-xs text-gray-400 mt-3">
          Redirecting in 5 seconds...
        </p>
      </div>
    </div>
  );
};

export default OrderSuccess;