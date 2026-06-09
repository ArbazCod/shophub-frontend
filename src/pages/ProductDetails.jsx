import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { toast } from "react-toastify";
import { 
  Star, 
  ShoppingCart, 
  ChevronLeft, 
  Truck,
  Shield,
  RotateCcw,
  User,
  MessageCircle,
  AlertCircle,
  CheckCircle,
  Loader,
  IndianRupee,
  Minus,
  Plus,
  Trash2
} from "lucide-react";

const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  // Reviews State
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  
  // Auth State
  const [currentUser, setCurrentUser] = useState(null);

  // Robust Auth Check
  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        // Ensure we capture the ID regardless of if it's .id or ._id
        setCurrentUser(parsed);
      } catch (err) {
        console.error("Auth Error:", err);
      }
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const productRes = await API.get(`/products/${slug}`);
        const data = productRes.data.product || productRes.data;
        setProduct(data);
        if (data._id) {
          const reviewRes = await API.get(`/reviews/${data._id}`);
          setReviews(reviewRes.data.reviews || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [slug]);

  // LOGIC: Check if this specific user has already posted
  const hasUserReviewed = reviews.some(r => {
    const reviewUserId = r.user?._id || r.user;
    const currentUserId = currentUser?._id || currentUser?.id;
    return reviewUserId === currentUserId && currentUserId !== undefined;
  });

const handleAddToCart = async () => {
  console.log("currentUser =", currentUser);

  if (!currentUser) {
    alert("Please login first to add products to your cart");
    navigate("/login");
    return;
  }

  try {
    setAddingToCart(true);

    await API.post("/cart", {
      productId: product._id,
      quantity,
    });

    setShowSuccessMessage(true);
    setTimeout(() => setShowSuccessMessage(false), 3000);
  } catch (err) {
    console.log(err);
    alert(err.response?.data?.message || "Failed to add to cart");
  } finally {
    setAddingToCart(false);
  }
};

  const handleAddReview = async () => {
    if (!currentUser) return alert("Please login first!");
    if (!comment.trim()) return setReviewError("Please write something...");
    
    try {
      setSubmittingReview(true);
      await API.post("/reviews", {
        productId: product._id,
        rating,
        comment: comment.trim()
      });
      // Refresh reviews
      const res = await API.get(`/reviews/${product._id}`);
      setReviews(res.data.reviews || []);
      setComment("");
    } catch (err) {
      setReviewError(err.response?.data?.message || "Error posting review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0.0";

  const StarRating = ({ rating, interactive, onRatingChange, size = "md" }) => {
    const s = size === "lg" ? "w-6 h-6" : "w-4 h-4";
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(i => (
          <Star
            key={i}
            onClick={() => interactive && onRatingChange(i)}
            className={`${s} ${i <= rating ? "fill-emerald-500 text-emerald-500" : "text-gray-300"} ${interactive ? "cursor-pointer" : ""}`}
          />
        ))}
      </div>
    );
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader className="animate-spin text-emerald-600" /></div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {showSuccessMessage && (
        <div className="fixed top-10 right-10 z-50 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-lg animate-bounce flex items-center gap-2">
          <CheckCircle size={20} /> Added to Cart
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        <button onClick={() => navigate(-1)} className="flex items-center text-emerald-700 font-bold mb-6 hover:translate-x-[-4px] transition-transform">
          <ChevronLeft /> Back to Shop
        </button>

        <div className="grid lg:grid-cols-2 gap-10 bg-white rounded-3xl p-6 lg:p-10 shadow-sm border border-emerald-100">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-square rounded-2xl bg-gray-100 overflow-hidden border border-gray-200">
              <img src={product.images?.[selectedImage]} className="w-full h-full object-contain p-4" alt="product" />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {product.images?.map((img, i) => (
                <img 
                  key={i} src={img} 
                  onClick={() => setSelectedImage(i)}
                  className={`w-20 h-20 rounded-lg cursor-pointer border-2 transition-all ${selectedImage === i ? 'border-emerald-500 scale-105' : 'border-transparent'}`} 
                />
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <span className="text-emerald-600 font-bold text-sm uppercase tracking-widest bg-emerald-50 w-fit px-3 py-1 rounded-full mb-4">Premium Quality</span>
            <h1 className="text-4xl font-black text-gray-900 mb-2">{product.name}</h1>
            
            <div className="flex items-center gap-2 mb-6">
              <StarRating rating={Math.round(averageRating)} />
              <span className="text-gray-500 font-bold">({averageRating})</span>
            </div>

            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-4xl font-black text-emerald-700 flex items-center">
                <IndianRupee size={32} /> {product.price?.toLocaleString()}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xl text-gray-400 line-through">₹{product.originalPrice}</span>
              )}
            </div>

            <p className="text-gray-600 text-lg mb-8 leading-relaxed">{product.description}</p>

            <div className="mt-auto space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center bg-gray-100 rounded-xl p-1 border border-gray-200">
                  <button onClick={() => setQuantity(Math.max(1, quantity-1))} className="p-2 hover:text-emerald-600"><Minus size={18}/></button>
                  <span className="w-10 text-center font-bold">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.stock, quantity+1))} className="p-2 hover:text-emerald-600"><Plus size={18}/></button>
                </div>
                <span className="text-gray-400 font-medium">Stock: {product.stock}</span>
              </div>

              <button 
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-5 rounded-2xl font-black text-xl shadow-xl shadow-emerald-100 transition-all active:scale-95 flex items-center justify-center gap-3"
              >
                {addingToCart ? <Loader className="animate-spin" /> : <ShoppingCart />}
                {product.stock === 0 ? "OUT OF STOCK" : "ADD TO CART"}
              </button>

              <div className="grid grid-cols-3 gap-4 border-t pt-6">
                <div className="text-center"><Truck className="mx-auto text-emerald-600 mb-1"/><p className="text-[10px] font-bold text-gray-400">FAST DELIVERY</p></div>
                <div className="text-center"><Shield className="mx-auto text-emerald-600 mb-1"/><p className="text-[10px] font-bold text-gray-400">SECURE</p></div>
                <div className="text-center"><RotateCcw className="mx-auto text-emerald-600 mb-1"/><p className="text-[10px] font-bold text-gray-400">EASY RETURN</p></div>
              </div>
            </div>
          </div>
        </div>

        {/* REVIEWS SECTION */}
        <div className="mt-16 max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8 border-b border-emerald-100 pb-4">
            <h2 className="text-3xl font-black text-gray-900">Reviews ({reviews.length})</h2>
            <div className="bg-emerald-600 text-white px-4 py-2 rounded-2xl font-bold flex items-center gap-2">
              <Star fill="white" size={16}/> {averageRating}
            </div>
          </div>

          {/* Form: One Review Per User Logic */}
          {!currentUser ? (
            <div className="bg-emerald-50 p-6 rounded-3xl text-center border-2 border-dashed border-emerald-200">
              <p className="text-emerald-800 font-bold mb-4">Login to share your feedback</p>
              <button onClick={() => navigate('/login')} className="bg-emerald-600 text-white px-8 py-2 rounded-xl font-bold">Login Now</button>
            </div>
          ) : hasUserReviewed ? (
            <div className="bg-emerald-50 p-6 rounded-3xl flex items-center gap-4 border border-emerald-200">
              <CheckCircle className="text-emerald-600" size={30} />
              <div>
                <h4 className="font-bold text-emerald-900">You've reviewed this product!</h4>
                <p className="text-emerald-700 text-sm">Thank you for your valuable feedback.</p>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-900 rounded-3xl p-8 mb-10 text-white shadow-2xl">
              <h3 className="text-xl font-bold mb-6">Write a Review</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-emerald-400 mb-2 uppercase">Rate Product</p>
                  <StarRating rating={rating} interactive onRatingChange={setRating} size="lg" />
                </div>
                <textarea 
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us about the product quality..."
                  className="w-full bg-emerald-800 border-none rounded-2xl p-4 text-white focus:ring-2 focus:ring-emerald-400"
                  rows={4}
                />
                {reviewError && <p className="text-red-400 font-bold text-sm">{reviewError}</p>}
                <button 
                  onClick={handleAddReview}
                  disabled={submittingReview}
                  className="bg-emerald-400 hover:bg-emerald-300 text-emerald-950 px-10 py-3 rounded-xl font-black transition-all"
                >
                  {submittingReview ? "SUBMITTING..." : "POST REVIEW"}
                </button>
              </div>
            </div>
          )}

          {/* Review List */}
          <div className="mt-10 space-y-4">
            {reviews.map((rev) => {
              const isMine = (rev.user?._id || rev.user) === (currentUser?._id || currentUser?.id);
              return (
                <div key={rev._id} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative group">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center font-black text-emerald-700">
                      {rev.user?.name?.charAt(0) || "U"}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 flex items-center gap-2">
                        {rev.user?.name || "Customer"}
                        {isMine && <span className="bg-emerald-100 text-emerald-700 text-[10px] px-2 rounded-full">YOU</span>}
                      </h4>
                      <StarRating rating={rev.rating} />
                    </div>
                    <span className="ml-auto text-xs font-bold text-gray-400 uppercase">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-gray-600 italic">"{rev.comment}"</p>
                  
                  {isMine && (
                    <button 
                      onClick={() => {
                        if(window.confirm("Delete your review?")) {
                          API.delete(`/reviews/${rev._id}`).then(() => setReviews(reviews.filter(r => r._id !== rev._id)))
                        }
                      }}
                      className="absolute top-6 right-6 text-red-300 hover:text-red-500"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MOBILE STICKY BOTTOM */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t p-4 flex gap-4 z-40">
        <button 
          onClick={handleAddToCart}
          className="flex-1 bg-emerald-600 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2"
        >
          <ShoppingCart size={20}/> BUY NOW
        </button>
      </div>
    </div>
  );
};

export default ProductDetails;