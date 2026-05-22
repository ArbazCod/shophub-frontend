import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "../api/axios";
import { 
  User, Phone, MapPin, Mail, Globe, 
  CreditCard, Shield, Truck, Clock, ArrowLeft,
  Tag, ShoppingBag, CheckCircle2, AlertCircle
} from "lucide-react";

// Helper to load Razorpay SDK dynamically
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { totalAmount, couponCode } = location.state || {};

  const [form, setForm] = useState({
    fullName: "", phone: "", address: "",
    city: "", postalCode: "", country: "India", email: "",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Redirect if no data
  useEffect(() => {
    if (!totalAmount) {
      const timer = setTimeout(() => navigate("/cart"), 3000);
      return () => clearTimeout(timer);
    }
  }, [totalAmount, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.fullName.trim()) newErrors.fullName = "Name is required";
    if (!/^[0-9]{10}$/.test(form.phone)) newErrors.phone = "Invalid 10-digit number";
    if (!form.address.trim()) newErrors.address = "Address is required";
    if (!/^[0-9]{6}$/.test(form.postalCode)) newErrors.postalCode = "Invalid 6-digit PIN";
    if (form.email && !/\S+@\S+\.\S+/.test(form.email)) newErrors.email = "Invalid email";
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePayment = async (orderId) => {
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      alert("Razorpay SDK failed to load. Please check your connection.");
      return;
    }

    try {
      const res = await API.post("/payments/create", { orderId });
      const { razorpayOrderId, amount, currency, key } = res.data;

      const options = {
        key,
        amount,
        currency,
        name: "MyStore Premium",
        description: `Order #${orderId.slice(-6)}`,
        order_id: razorpayOrderId,
        prefill: {
          name: form.fullName,
          email: form.email || `${form.phone}@mystore.com`,
          contact: form.phone,
        },
        theme: { color: "#059669" }, // Emerald 600
        handler: async (response) => {
          try {
            setLoading(true);
            await API.post("/payments/verify", { ...response, orderId });
            navigate("/order-success", { state: { orderId } });
          } catch (err) {
            alert("Verification failed. Check your 'My Orders' section.");
          } finally { setLoading(false); }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      alert("Payment initialization failed.");
    }
  };

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      // NOTE: Backend should re-calculate totalAmount based on couponCode for security
      const res = await API.post("/orders", {
        shippingAddress: form,
        couponCode
      });

      const orderId = res.data.order?._id || res.data._id;
      await handlePayment(orderId);
    } catch (err) {
      alert(err.response?.data?.message || "Order creation failed");
    } finally {
      setLoading(false);
    }
  };

  if (!totalAmount) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white p-6">
        <div className="text-center animate-pulse">
          <ShoppingBag size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Redirecting to cart...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12 font-sans">
      {/* Top Progress Bar (Mobile Friendly) */}
      <div className="bg-white border-b sticky top-0 z-50 px-4 py-3 md:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-gray-700" />
          </button>
          <div className="flex items-center gap-2 text-sm font-medium">
            <span className="text-emerald-600">Cart</span>
            <div className="w-8 h-[2px] bg-emerald-200"></div>
            <span className="text-emerald-600 font-bold underline underline-offset-4">Checkout</span>
            <div className="w-8 h-[2px] bg-gray-200"></div>
            <span className="text-gray-400">Payment</span>
          </div>
          <div className="w-8"></div> {/* Spacer for symmetry */}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 md:mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Form (8 Cols on Desktop) */}
          <div className="lg:col-span-8 space-y-6">
            <section className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-50 bg-gray-50/50">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                  <div className="bg-emerald-100 p-2 rounded-lg text-emerald-700"><Truck size={20}/></div>
                  Shipping Details
                </h2>
              </div>

              <form className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Receiver Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Full Legal Name"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border ${errors.fullName ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none`} />
                  </div>
                  {errors.fullName && <p className="text-red-500 text-xs mt-1 font-medium">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="phone" value={form.phone} onChange={handleChange} placeholder="10 Digit Mobile"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border ${errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-emerald-500/20 outline-none`} />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Email (Optional)</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="email" value={form.email} onChange={handleChange} placeholder="Email for invoice"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Street Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                    <textarea name="address" rows="2" value={form.address} onChange={handleChange} placeholder="House No, Building, Area..."
                      className={`w-full pl-10 pr-4 py-3 rounded-xl border ${errors.address ? 'border-red-500 bg-red-50' : 'border-gray-200'} focus:ring-2 focus:ring-emerald-500/20 outline-none resize-none`} />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:col-span-2">
                  <input name="city" value={form.city} onChange={handleChange} placeholder="City" className="p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                  <input name="postalCode" value={form.postalCode} onChange={handleChange} placeholder="Pincode" className="p-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500/20 outline-none" />
                  <div className="col-span-2 md:col-span-1 relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input name="country" value={form.country} readOnly className="w-full pl-10 p-3 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 cursor-not-allowed outline-none" />
                  </div>
                </div>
              </form>
            </section>

            {/* Delivery Promise - Professional Badge */}
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
                <div className="h-10 w-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600"><Clock size={20}/></div>
                <div><p className="text-sm font-bold text-gray-800">Fast Delivery</p><p className="text-xs text-gray-500">Arrives in 3-5 days</p></div>
              </div>
              <div className="flex-1 bg-white p-4 rounded-2xl border border-gray-100 flex items-center gap-4">
                <div className="h-10 w-10 bg-orange-50 rounded-full flex items-center justify-center text-orange-600"><Shield size={20}/></div>
                <div><p className="text-sm font-bold text-gray-800">Buyer Protection</p><p className="text-xs text-gray-500">100% Secure Transaction</p></div>
              </div>
            </div>
          </div>

          {/* Right Column: Summary (4 Cols on Desktop) */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-emerald-100 overflow-hidden">
                <div className="p-6 bg-gradient-to-br from-emerald-600 to-teal-700 text-white">
                  <h3 className="text-lg font-bold flex items-center gap-2"><CreditCard size={20}/> Order Summary</h3>
                </div>
                
                <div className="p-6 space-y-4">
                  <div className="flex justify-between text-gray-600 font-medium">
                    <span>Subtotal</span>
                    <span className="text-gray-900">₹{totalAmount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 font-medium">Shipping</span>
                    <span className="bg-emerald-100 text-emerald-700 text-xs px-2 py-1 rounded-full font-bold">FREE</span>
                  </div>
                  
                  {couponCode && (
                    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                      <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
                        <Tag size={16}/> {couponCode}
                      </div>
                      <span className="text-emerald-600"><CheckCircle2 size={16}/></span>
                    </div>
                  )}

                  <hr className="border-gray-100" />

                  <div className="flex justify-between items-end pt-2">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-tighter">Total Payable</p>
                      <p className="text-3xl font-black text-gray-900 tracking-tight">₹{totalAmount?.toLocaleString()}</p>
                    </div>
                  </div>

                  <button 
                    onClick={handleOrder}
                    disabled={loading}
                    className="group relative w-full bg-gray-900 hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 disabled:opacity-70 disabled:pointer-events-none overflow-hidden"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center gap-3">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Securing Payment...</span>
                      </div>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        Complete Payment
                        <CheckCircle2 size={20} className="group-hover:translate-x-1 transition-transform" />
                      </span>
                    )}
                  </button>

                  <p className="text-[10px] text-center text-gray-400 font-medium px-4">
                    By clicking "Complete Payment", you agree to our Terms of Service and Refund Policy.
                  </p>
                </div>
              </div>

              {/* Secure Checkout Badge */}
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="text-emerald-600 shrink-0" size={18}/>
                <p className="text-[11px] text-emerald-800 leading-relaxed font-medium">
                  We use <span className="font-bold">256-bit SSL encryption</span> to ensure your personal and payment information is 100% safe.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Checkout;