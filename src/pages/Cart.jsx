import { useEffect, useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { 
  ShoppingBag, Trash2, Plus, Minus, Tag, 
  ArrowRight, ShieldCheck, Ticket, Info, Loader2 
} from "lucide-react";

const Cart = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");
  const [applying, setApplying] = useState(false);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [updatingQuantity, setUpdatingQuantity] = useState(null);
  const [showCouponInput, setShowCouponInput] = useState(false);
  
  const [selectedProductId, setSelectedProductId] = useState(null);

  // MEMOIZED CALCULATIONS: Prevents re-calculating on every minor state change
  const { subtotal, selectedProductItem, selectedProductAmount } = useMemo(() => {
    const items = cart.items || [];
    const total = items.reduce((sum, i) => sum + (i.priceAtTime || 0) * (i.quantity || 0), 0);
    const selected = items.find(i => (i.product?._id || i._id) === selectedProductId);
    const selectedAmt = selected ? (selected.priceAtTime * selected.quantity) : 0;
    
    return { subtotal: total, selectedProductItem: selected, selectedProductAmount: selectedAmt };
  }, [cart.items, selectedProductId]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const res = await API.get("/cart");
      const cartData = res.data.cart || res.data;
      const safeItems = (cartData.items || []).filter(item => item && item.product);
      setCart({ ...cartData, items: safeItems });
    } catch (err) {
      setCart({ items: [] });
    } finally {
      setLoading(false);
    }
  };

  const fetchCoupons = async () => {
    try {
      const res = await API.get("/coupons");
      setAvailableCoupons(res.data.coupons || []);
    } catch (err) {
      console.error("Coupon fetch error:", err);
    }
  };

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;
    
    setUpdatingQuantity(productId);
    // OPTIMISTIC UPDATE: Update UI immediately
    const previousCart = { ...cart };
    setCart(prev => ({
      ...prev,
      items: prev.items.map(item => 
        (item.product?._id || item._id) === productId 
        ? { ...item, quantity: newQuantity } : item
      )
    }));

    try {
      await API.put("/cart", { productId, quantity: newQuantity });
      // Re-sync with server to be safe
      fetchCart();
    } catch (err) {
      setCart(previousCart); // Rollback on error
      alert("Failed to update quantity");
    } finally {
      setUpdatingQuantity(null);
    }
  };

  const removeItem = async (productId) => {
    if (!window.confirm("Remove this item from cart?")) return;
    try {
      await API.delete(`/cart/${productId}`);
      if (selectedProductId === productId) setSelectedProductId(null);
      fetchCart();
    } catch (err) {
      alert("Remove failed");
    }
  };

  const handleApplyCoupon = async (code = couponCode) => {
    if (!code?.trim()) return setCouponError("Enter a code");
    setApplying(true);
    setCouponError("");
    setCouponSuccess("");

    try {
      const res = await API.post("/coupons/apply", { code: code.toUpperCase().trim() });
      if (res.data.success) {
        setAppliedCoupon({ code: res.data.couponCode, discount: res.data.discount });
        setCouponSuccess(`Saved ₹${res.data.discount}!`);
        setShowCouponInput(false);
        setCouponCode("");
      }
    } catch (err) {
      setCouponError(err.response?.data?.message || "Invalid coupon");
    } finally {
      setApplying(false);
    }
  };

  const handleCheckout = () => {
    if (!selectedProductId) return alert("Select a product to proceed");
    
    const checkoutSubtotal = selectedProductAmount;
    const applicableDiscount = appliedCoupon ? Math.min(appliedCoupon.discount, checkoutSubtotal) : 0;
    
    navigate("/checkout", {
      state: {
        totalAmount: checkoutSubtotal - applicableDiscount,
        couponCode: appliedCoupon?.code,
        discount: applicableDiscount,
      }
    });
  };

  useEffect(() => {
    fetchCart();
    fetchCoupons();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <Loader2 className="w-12 h-12 text-emerald-600 animate-spin mb-4" />
      <p className="text-gray-500 font-medium">Preparing your cart...</p>
    </div>
  );

  if (!cart.items.length) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="text-center bg-white p-10 rounded-3xl shadow-sm border border-gray-100 max-w-lg w-full">
        <div className="bg-emerald-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
          <ShoppingBag size={40} />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is feeling light</h2>
        <p className="text-gray-500 mb-8">Add some items to your cart and they will appear here.</p>
        <Link to="/products" className="inline-flex items-center gap-2 bg-gray-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-emerald-600 transition-all">
          Explore Products <ArrowRight size={20}/>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-10 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Shopping Bag</h1>
            <p className="text-gray-500 font-medium mt-1">Ready to checkout {cart.items.length} items</p>
          </div>
          <ShieldCheck className="text-emerald-500 hidden sm:block" size={32} />
        </div>

        <div className="grid lg:grid-cols-12 gap-10">
          {/* Left: Cart Items */}
          <div className="lg:col-span-7 space-y-4">
            {cart.items.map((item) => {
              const pId = item.product?._id || item._id;
              const isSelected = selectedProductId === pId;

              return (
                <div 
                  key={pId} 
                  onClick={() => setSelectedProductId(pId)}
                  className={`relative group bg-white p-5 rounded-2xl border-2 transition-all cursor-pointer shadow-sm ${
                    isSelected ? 'border-emerald-500 bg-emerald-50/20 ring-4 ring-emerald-500/5' : 'border-white hover:border-gray-200'
                  }`}
                >
                  <div className="flex gap-5">
                    {/* Checkmark Indicator */}
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 transition-all ${
                      isSelected ? 'bg-emerald-500 border-emerald-500' : 'bg-white border-gray-300'
                    }`}>
                      {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>

                    <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                      <img src={item.product?.images?.[0]} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-gray-900 text-lg leading-tight">{item.product?.name}</h3>
                        <button 
                          onClick={(e) => { e.stopPropagation(); removeItem(pId); }}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      
                      <div className="flex items-center gap-2 mt-1 mb-4">
                        <span className="text-emerald-600 font-black text-lg">₹{item.priceAtTime}</span>
                        <span className="text-gray-400 text-sm line-through">₹{item.priceAtTime * 1.2}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center bg-gray-100 rounded-xl p-1" onClick={(e) => e.stopPropagation()}>
                          <button onClick={() => updateQuantity(pId, item.quantity - 1)} className="p-2 hover:bg-white rounded-lg transition-colors"><Minus size={14}/></button>
                          <span className="w-10 text-center font-bold text-gray-700">{updatingQuantity === pId ? '..' : item.quantity}</span>
                          <button onClick={() => updateQuantity(pId, item.quantity + 1)} className="p-2 hover:bg-white rounded-lg transition-colors"><Plus size={14}/></button>
                        </div>
                        <p className="font-black text-gray-900">Total: ₹{item.priceAtTime * item.quantity}</p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Checkout Sidebar */}
          <div className="lg:col-span-5">
            <div className="sticky top-10 space-y-6">
              <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Ticket size={24} className="text-emerald-600" /> 
                  Offers & Summary
                </h3>

                {/* Available Coupons Horizontal Scroll */}
                <div className="flex gap-3 overflow-x-auto pb-4 mb-6 no-scrollbar">
                  {availableCoupons.map((c, i) => (
                    <button 
                      key={i} 
                      onClick={() => handleApplyCoupon(c.code)}
                      disabled={appliedCoupon || selectedProductAmount < (c.minAmount || 0)}
                      className="shrink-0 bg-emerald-50 border border-emerald-100 p-3 rounded-2xl text-left hover:bg-emerald-100 transition-colors disabled:opacity-50 disabled:grayscale"
                    >
                      <p className="font-bold text-emerald-700 text-sm">{c.code}</p>
                      <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-tighter">
                        {c.type === 'percentage' ? `${c.discount}% Off` : `₹${c.discount} Off`}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="space-y-4 border-b border-gray-100 pb-6">
                  <div className="flex justify-between text-gray-500 font-medium">
                    <span>Selection Subtotal</span>
                    <span className="text-gray-900">₹{selectedProductAmount || 0}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-600 font-bold">
                      <span className="flex items-center gap-1"><Tag size={14}/> {appliedCoupon.code}</span>
                      <span>-₹{Math.min(appliedCoupon.discount, selectedProductAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-emerald-500 font-bold">
                    <span>Shipping</span>
                    <span>FREE</span>
                  </div>
                </div>

                <div className="pt-6">
                  <div className="flex justify-between items-end mb-8">
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Amount to Pay</p>
                      <p className="text-4xl font-black text-gray-900">
                        ₹{selectedProductAmount ? Math.max(selectedProductAmount - (appliedCoupon?.discount || 0), 0) : 0}
                      </p>
                    </div>
                  </div>

                  <button 
                    onClick={handleCheckout}
                    disabled={!selectedProductId}
                    className="w-full bg-gray-900 hover:bg-emerald-600 text-white py-5 rounded-2xl font-bold text-lg transition-all shadow-lg active:scale-95 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
                  >
                    {selectedProductId ? "Proceed to Payment" : "Select an item first"}
                  </button>
                </div>
              </div>

              {/* Safety Message */}
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 flex gap-3">
                <Info size={18} className="text-blue-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-blue-700 leading-relaxed font-medium">
                  Currently, we support <span className="font-bold underline">Single Item Checkout</span>. 
                  To buy multiple products, please place orders individually. All payments are secured by Razorpay.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;