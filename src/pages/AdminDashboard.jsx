import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, CartesianGrid
} from "recharts";
import { 
  Users, Package, IndianRupee, ShoppingCart, 
  TrendingUp, PlusCircle, Settings, FileText, 
  Camera, Loader2, CheckCircle, AlertCircle 
} from "lucide-react";

const COLORS = ["#F59E0B", "#3B82F6", "#10B981", "#EF4444"];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);

  // 1. DATA FETCHING
  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, profileRes] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/auth/me")
      ]);
      
      setStats(statsRes.data.data);
      setUser(profileRes.data.user);
      setPreview(profileRes.data.user?.avatar?.url);
    } catch (err) {
      console.error("Dashboard Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // 2. IMAGE UPLOAD LOGIC
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) return alert("Image too large (Max 2MB)");
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const uploadImage = async () => {
    if (!image) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", image);
      const { data } = await API.put("/auth/profile-image", formData);
      
      const existingUser = JSON.parse(localStorage.getItem("user")) || {};
      const updatedUser = { ...existingUser, avatar: data.avatar };
      
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      window.dispatchEvent(new Event("userUpdated"));
      setImage(null);
      alert("Profile Sync Successful");
    } catch (err) {
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // 3. CHART PREPARATION (Memoized for performance)
  const charts = useMemo(() => {
    if (!stats) return {};
    return {
      status: [
        { name: "Pending", value: stats.pendingOrders || 0 },
        { name: "Confirmed", value: stats.confirmedOrders || 0 },
        { name: "Delivered", value: stats.deliveredOrders || 0 },
        { name: "Refund", value: stats.refundedOrders || 0 },
      ],
      monthly: (stats.monthlyRevenue || []).map(m => ({
        name: `${m._id.month}/${m._id.year}`,
        revenue: m.revenue
      })),
      topProducts: (stats.topProducts || []).slice(0, 5).map(p => ({
        name: p.name.substring(0, 10) + '...',
        sold: p.totalSold || 0
      }))
    };
  }, [stats]);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
      <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      <p className="mt-4 font-bold text-gray-500 uppercase tracking-widest text-xs">Initializing Systems</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F3F4F6] pb-20">
      {/* TOP HEADER BAR */}
      <div className="bg-white border-b px-6 py-4 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-black text-gray-900 flex items-center gap-2">
              <Settings className="text-blue-600" /> Control Center
            </h1>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Real-time Store Performance</p>
          </div>
          
          <div className="flex items-center gap-3">
            <Link to="/admin/add-product" className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:shadow-lg transition-all active:scale-95">
              <PlusCircle size={18} /> New Product
            </Link>
            <Link to="/admin/orders" className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:shadow-lg transition-all active:scale-95">
              <ShoppingCart size={18} /> Orders
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* PROFILE & QUICK STATS (LEFT COLUMN) */}
          <div className="lg:col-span-4 space-y-6">
            {/* ADMIN CARD */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 z-0" />
              
              <div className="relative z-10">
                <div className="relative w-24 h-24 mx-auto mb-4 group">
                  <img 
                    src={preview || "/default-avatar.png"} 
                    className="w-full h-full rounded-full object-cover border-4 border-white shadow-md"
                    alt="Admin"
                  />
                  <label className="absolute bottom-0 right-0 bg-blue-600 p-2 rounded-full text-white cursor-pointer hover:scale-110 transition-transform shadow-lg">
                    <Camera size={16} />
                    <input type="file" hidden onChange={handleImageChange} accept="image/*" />
                  </label>
                  {uploading && (
                    <div className="absolute inset-0 bg-white/80 rounded-full flex items-center justify-center">
                      <Loader2 className="animate-spin text-blue-600" />
                    </div>
                  )}
                </div>

                <div className="text-center mb-6">
                  <h2 className="text-xl font-black text-gray-800">{user?.name}</h2>
                  <p className="text-sm text-gray-500 font-medium">{user?.email}</p>
                </div>

                {image && (
                  <button 
                    onClick={uploadImage}
                    className="w-full bg-emerald-500 text-white py-2 rounded-xl font-bold text-sm mb-4 animate-bounce"
                  >
                    Confirm Upload
                  </button>
                )}

                <div className="space-y-3">
                   <div className="flex justify-between items-center bg-gray-50 p-3 rounded-2xl">
                      <span className="text-xs font-bold text-gray-400">Total Sales</span>
                      <span className="text-sm font-black text-emerald-600">₹{stats.totalRevenue?.toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center bg-gray-50 p-3 rounded-2xl">
                      <span className="text-xs font-bold text-gray-400">Monthly Growth</span>
                      <span className={`text-sm font-black flex items-center gap-1 ${stats.growth >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
                        <TrendingUp size={14} /> {stats.growth || 0}%
                      </span>
                   </div>
                </div>
              </div>
            </div>

            {/* STATUS CARDS GRID */}
            <div className="grid grid-cols-2 gap-4">
              <StatusCard icon={<AlertCircle size={20}/>} label="Pending" value={stats.pendingOrders} color="amber" />
              <StatusCard icon={<CheckCircle size={20}/>} label="Delivered" value={stats.deliveredOrders} color="emerald" />
              <StatusCard icon={<Users size={20}/>} label="Customers" value={stats.totalUsers} color="blue" />
              <StatusCard icon={<Package size={20}/>} label="Inventory" value={stats.totalProducts} color="gray" />
            </div>
          </div>

          {/* ANALYTICS (RIGHT COLUMN) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* REVENUE CHART */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-gray-800 text-lg">Revenue Stream</h3>
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                  <TrendingUp size={14}/> LIVE
                </div>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer>
                  <LineChart data={stats.salesData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                    <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fontWeight: 'bold'}} />
                    <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                    <Line type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={4} dot={{r: 4, fill: '#2563EB', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 8}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* TWO COLUMN GRID FOR SMALLER CHARTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* TOP PRODUCTS */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="font-black text-gray-800 text-sm uppercase tracking-wider mb-6">Bestsellers</h3>
                <div className="h-[250px]">
                  <ResponsiveContainer>
                    <BarChart data={charts.topProducts} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} tick={{fontSize: 10}} />
                      <Tooltip cursor={{fill: 'transparent'}} />
                      <Bar dataKey="sold" fill="#10B981" radius={[0, 10, 10, 0]} barSize={20} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* PIE CHART */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <h3 className="font-black text-gray-800 text-sm uppercase tracking-wider mb-6">Order Mix</h3>
                <div className="h-[250px]">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={charts.status} dataKey="value" nameKey="name" innerRadius={60} outerRadius={80} paddingAngle={8}>
                        {charts.status.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} cornerRadius={10} />)}
                      </Pie>
                      <Tooltip />
                      <Legend iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

// HELPER COMPONENTS
const StatusCard = ({ label, value, color, icon }) => {
  const themes = {
    amber: "bg-amber-50 text-amber-600 border-amber-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    gray: "bg-gray-100 text-gray-600 border-gray-200"
  };
  
  return (
    <div className={`p-5 rounded-3xl border-2 transition-transform hover:-translate-y-1 ${themes[color]}`}>
      <div className="mb-3">{icon}</div>
      <p className="text-2xl font-black">{value || 0}</p>
      <p className="text-[10px] font-black uppercase tracking-widest opacity-70">{label}</p>
    </div>
  );
};

export default AdminDashboard;