import { useEffect, useState } from "react";
import API from "../api/axios";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend, CartesianGrid
} from "recharts";
import { 
  TrendingUp, Users, ShoppingBag, DollarSign, 
  ArrowUpRight, ArrowDownRight, Package, RefreshCcw,
  Clock, CheckCircle, AlertCircle
} from "lucide-react";

const COLORS = ["#10b981", "#f59e0b", "#3b82f6", "#ef4444"];

const AdminAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState("monthly");

  const fetchStats = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/admin/stats");
      setStats(data.data);
    } catch (err) {
      console.error("Analytics Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, []);

  if (loading) return (
    <div className="flex flex-col justify-center items-center h-[80vh] space-y-4">
      <div className="relative">
        <div className="h-16 w-16 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin"></div>
        <TrendingUp className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-600 w-6 h-6" />
      </div>
      <p className="text-emerald-900 font-bold animate-pulse">Analyzing Store Data...</p>
    </div>
  );

  if (!stats) return (
    <div className="flex flex-col items-center py-20">
      <AlertCircle className="w-16 h-16 text-red-400 mb-4" />
      <p className="text-gray-500 font-medium">Analytics Engine Offline</p>
      <button onClick={fetchStats} className="mt-4 px-6 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-all">Retry Connection</button>
    </div>
  );

  // Data Formatting
  const monthlyData = (stats.monthlyRevenue || []).map((m) => ({
    name: `${m._id.month}/${String(m._id.year).slice(-2)}`,
    revenue: m.revenue,
  })).reverse();

  const productData = (stats.topProducts || []).map((p) => ({
    name: p.name.length > 12 ? p.name.substring(0, 12) + ".." : p.name,
    sold: p.totalSold || 0,
  })).slice(0, 5);

  const orderData = [
    { name: "Pending", value: stats.pendingOrders || 0, color: "#f59e0b" },
    { name: "Delivered", value: stats.deliveredOrders || 0, color: "#10b981" },
    { name: "Refunded", value: stats.refundedOrders || 0, color: "#ef4444" },
  ].filter(i => i.value > 0);

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-12">
      {/* HEADER SECTION */}
      <div className="bg-white border-b border-emerald-100 mb-8">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
                <div className="p-2 bg-emerald-600 rounded-lg text-white">
                  <TrendingUp size={24} />
                </div>
                Business Insights
              </h1>
              <p className="text-slate-500 mt-1 font-medium italic">Real-time performance overview</p>
            </div>
            <div className="flex items-center gap-2 bg-emerald-50 p-1 rounded-xl border border-emerald-100">
              {['weekly', 'monthly'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${timeframe === t ? 'bg-emerald-600 text-white shadow-lg' : 'text-emerald-700 hover:bg-emerald-100'}`}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* TOP METRICS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard 
            title="Gross Revenue" 
            value={`₹${(stats.totalRevenue || 0).toLocaleString()}`} 
            icon={<DollarSign className="text-emerald-600" />} 
            trend="+12.5%" 
            color="emerald"
          />
          <MetricCard 
            title="Total Orders" 
            value={stats.totalOrders || 0} 
            icon={<ShoppingBag className="text-blue-600" />} 
            trend="+5.2%" 
            color="blue"
          />
          <MetricCard 
            title="Customers" 
            value={stats.totalUsers || 0} 
            icon={<Users className="text-orange-600" />} 
            trend="+2.1%" 
            color="orange"
          />
          <MetricCard 
            title="Stock Sold" 
            value={stats.totalProductsSold || 0} 
            icon={<Package className="text-purple-600" />} 
            trend="+8.9%" 
            color="purple"
          />
        </div>

        {/* MAIN CHARTS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* Revenue Curve */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">Revenue Stream</h3>
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
                <ArrowUpRight size={14} /> LIVE UPDATE
              </div>
            </div>
            <div className="h-[350px] w-full overflow-x-auto">
              <div className="min-w-[600px] h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={stats.salesData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="_id" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} tickFormatter={v => `₹${v}`} />
                    <Tooltip 
                      contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                      itemStyle={{fontWeight: 'bold', color: '#059669'}}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#10b981" 
                      strokeWidth={4} 
                      dot={{ r: 6, fill: "#10b981", strokeWidth: 2, stroke: "#fff" }}
                      activeDot={{ r: 8, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Order Distribution Pie */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-8 text-center">Order Status</h3>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderData}
                    innerRadius={80}
                    outerRadius={110}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {orderData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* LOWER SECTION: TOP PRODUCTS & STATUS CARDS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Top Products Bar Chart */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider mb-6">Best Sellers</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#1e293b', fontWeight: 'bold', fontSize: 12}} width={100} />
                  <Tooltip cursor={{fill: '#f8fafc'}} />
                  <Bar dataKey="sold" fill="#10b981" radius={[0, 10, 10, 0]} barSize={25} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Status Cards */}
          <div className="grid grid-cols-2 gap-4">
            <StatusCard icon={<Clock className="text-amber-600" />} label="Pending" value={stats.pendingOrders || 0} bg="bg-amber-50" border="border-amber-100" />
            <StatusCard icon={<CheckCircle className="text-emerald-600" />} label="Completed" value={stats.deliveredOrders || 0} bg="bg-emerald-50" border="border-emerald-100" />
            <StatusCard icon={<RefreshCcw className="text-blue-600" />} label="Refunds" value={stats.refundedOrders || 0} bg="bg-blue-50" border="border-blue-100" />
            <StatusCard icon={<AlertCircle className="text-red-600" />} label="Avg Order" value={`₹${(stats.totalRevenue / (stats.totalOrders || 1)).toFixed(0)}`} bg="bg-red-50" border="border-red-100" />
          </div>

        </div>
      </div>
    </div>
  );
};

// Sub-Components
const MetricCard = ({ title, value, icon, trend, color }) => {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${colors[color] || 'bg-gray-50'}`}>
          {icon}
        </div>
        <div className="flex items-center text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-1 rounded-lg">
          {trend} <ArrowUpRight size={12} />
        </div>
      </div>
      <div>
        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mb-1">{title}</p>
        <h2 className="text-2xl font-black text-slate-900">{value}</h2>
      </div>
    </div>
  );
};

const StatusCard = ({ icon, label, value, bg, border }) => (
  <div className={`${bg} ${border} border rounded-3xl p-6 flex flex-col justify-center items-center text-center transition-transform hover:scale-105`}>
    <div className="mb-3">{icon}</div>
    <p className="text-xs font-black text-slate-500 uppercase tracking-tighter mb-1">{label}</p>
    <p className="text-xl font-black text-slate-900">{value}</p>
  </div>
);

export default AdminAnalytics;