import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../../api/axios";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotif, setShowNotif] = useState(false);
  const [loadingNotif, setLoadingNotif] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const notificationRef = useRef(null);
  const searchRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const loadUser = () => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);
  };

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const { data } = await API.get("/notifications");
      setNotifications(data.notifications || []);
    } catch (err) {
      console.log("Notification error:", err);
    }
  };

  const markAsRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      setNotifications(prev => 
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
    } catch (err) {
      console.log(err);
    }
  };

  const markAllAsRead = async () => {
    setLoadingNotif(true);
    try {
      await API.patch("/notifications/mark-all-read");
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.log(err);
    } finally {
      setLoadingNotif(false);
    }
  };

  useEffect(() => {
    loadUser();
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) fetchNotifications();

    window.addEventListener("userUpdated", loadUser);
    return () => window.removeEventListener("userUpdated", loadUser);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (user) fetchNotifications();
    }, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setShowNotif(false);
    setSearchOpen(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotif(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setUser(null);
    navigate("/login");
  };

  const cartCount = JSON.parse(localStorage.getItem("cart"))?.length || 0;
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navLinks = [
    { path: "/", label: "Home", icon: "🏠" },
    { path: "/products", label: "Shop", icon: "🛍️" },
    { path: "/cart", label: "Cart", icon: "🛒" },
    { path: "/orders", label: "Orders", icon: "📦" },
  ];

  const adminLinks = [
    { path: "/admin/dashboard", label: "Dashboard", icon: "📊", color: "from-emerald-500 to-green-600" },
    { path: "/admin/products", label: "Products", icon: "📦", color: "from-teal-500 to-emerald-600" },
    { path: "/admin/orders", label: "Orders", icon: "📋", color: "from-green-500 to-lime-600" },
    { path: "/admin/users", label: "Users", icon: "👥", color: "from-emerald-600 to-green-700" },
    { path: "/admin/analytics", label: "Analytics", icon: "📈", color: "from-teal-600 to-emerald-600" },
    { path: "/admin/reviews", label: "Reviews", icon: "⭐", color: "from-lime-500 to-green-600" },
  ];

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      if (interval >= 1) {
        return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
      }
    }
    return 'Just now';
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${searchQuery}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const NotificationDropdown = () => (
    <div 
      ref={notificationRef}
      className="absolute right-0 mt-3 w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 transform transition-all duration-300 animate-slideDown"
    >
      <div className="px-5 py-4 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-green-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white text-lg">🔔</span>
            </div>
            <div>
              <h3 className="font-bold text-gray-800 text-lg">Notifications</h3>
              <p className="text-xs text-gray-500">Stay updated with your orders</p>
            </div>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              disabled={loadingNotif}
              className="text-xs text-emerald-600 hover:text-emerald-700 font-medium transition-colors px-3 py-1.5 rounded-lg hover:bg-emerald-50"
            >
              {loadingNotif ? "Marking..." : "Mark all read"}
            </button>
          )}
        </div>
      </div>

      <div className="max-h-[420px] overflow-y-auto divide-y divide-gray-50">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-100 to-green-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-4xl">🔕</span>
            </div>
            <p className="text-gray-500 font-medium">No notifications yet</p>
            <p className="text-gray-400 text-sm mt-1">We'll notify you when something arrives</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.isRead && markAsRead(n._id)}
              className={`
                relative px-5 py-4 hover:bg-gray-50 transition-all duration-200 cursor-pointer group
                ${!n.isRead ? 'bg-emerald-50/30 border-l-4 border-emerald-500' : ''}
              `}
            >
              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <div className={`
                    w-11 h-11 rounded-xl flex items-center justify-center transition-all
                    ${!n.isRead ? 'bg-emerald-100 group-hover:bg-emerald-200' : 'bg-gray-100 group-hover:bg-gray-200'}
                  `}>
                    <span className="text-xl">{n.type === 'order' ? '📦' : n.type === 'payment' ? '💰' : '🔔'}</span>
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`
                      text-sm font-semibold
                      ${!n.isRead ? 'text-gray-900' : 'text-gray-600'}
                    `}>
                      {n.title}
                    </p>
                    {!n.isRead && (
                      <div className="w-2 h-2 bg-emerald-500 rounded-full flex-shrink-0 mt-1.5 shadow-sm animate-pulse"></div>
                    )}
                  </div>
                  {n.message && (
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {n.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-1">
                    <span>🕒</span> {formatTimeAgo(n.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {notifications.length > 0 && (
        <div className="border-t border-gray-100 p-3 bg-gray-50">
          <button
            onClick={() => {
              navigate("/notifications");
              setShowNotif(false);
            }}
            className="w-full text-center text-sm text-emerald-600 hover:text-emerald-700 font-medium py-2.5 rounded-xl hover:bg-emerald-50 transition-all"
          >
            View all notifications →
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      <nav className={`
        fixed top-0 w-full z-50 transition-all duration-500
        ${scrolled 
          ? 'bg-white/95 backdrop-blur-xl shadow-2xl' 
          : 'bg-white shadow-lg'
        }
      `}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* DESKTOP NAVBAR */}
          <div className="hidden md:flex justify-between items-center h-16 lg:h-20">
            <Link to="/" className="group relative">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.png"
                  alt="ShopHub"
                  className="h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
                <span className="hidden sm:block text-2xl font-black bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
                  ShopHub
                </span>
              </div>
            </Link>
            
            <div className="flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`
                    relative px-4 py-2.5 mx-0.5 rounded-xl text-sm font-semibold transition-all duration-300
                    ${location.pathname === link.path 
                      ? 'text-emerald-600 bg-emerald-50 shadow-sm' 
                      : 'text-gray-600 hover:text-emerald-600 hover:bg-emerald-50/50'
                    }
                  `}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-lg">{link.icon}</span>
                    <span>{link.label}</span>
                  </span>
                  {location.pathname === link.path && (
                    <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r from-emerald-500 to-green-500 rounded-full"></span>
                  )}
                </Link>
              ))}
              
              {user?.role === "admin" && (
                <div className="relative group ml-2">
                  <button className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700 hover:from-emerald-100 hover:to-green-100 transition-all duration-300 flex items-center gap-2 border border-emerald-200 shadow-sm">
                    <span className="text-lg">⚡</span>
                    <span>Admin</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 border border-gray-100 overflow-hidden">
                    <div className="px-4 py-3 bg-gradient-to-r from-emerald-50 to-green-50 border-b border-emerald-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-md">
                          <span className="text-white text-lg">👑</span>
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-800">Admin Control</p>
                          <p className="text-xs text-gray-500">Manage your store</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 grid grid-cols-2 gap-3">
                      {adminLinks.map((link) => (
                        <Link
                          key={link.path}
                          to={link.path}
                          className={`
                            flex flex-col items-center gap-2 p-3 rounded-xl transition-all duration-200 group/link
                            ${location.pathname === link.path 
                              ? `bg-gradient-to-r ${link.color} text-white shadow-md transform scale-105` 
                              : 'bg-gray-50 hover:bg-gray-100 text-gray-700 hover:scale-105'
                            }
                          `}
                        >
                          <span className="text-2xl">{link.icon}</span>
                          <span className="text-xs font-medium text-center">{link.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <div className="relative" ref={searchRef}>
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="p-2.5 rounded-xl hover:bg-emerald-50 transition-all duration-300"
                >
                  <span className="text-xl">🔍</span>
                </button>
                
                {searchOpen && (
                  <form onSubmit={handleSearch} className="absolute right-0 mt-3 w-80 animate-slideDown">
                    <div className="flex items-center gap-2 bg-white rounded-xl shadow-2xl border border-gray-100 p-1">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search products..."
                        className="flex-1 px-4 py-2.5 text-sm bg-transparent outline-none text-gray-700"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all"
                      >
                        Search
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {!user ? (
                <div className="flex items-center space-x-2">
                  <Link 
                    to="/login" 
                    className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-emerald-600 transition-colors rounded-xl hover:bg-emerald-50"
                  >
                    Sign in
                  </Link>
                  <Link 
                    to="/register" 
                    className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl text-sm font-semibold hover:from-emerald-600 hover:to-green-700 transition-all shadow-md hover:shadow-xl transform hover:scale-105"
                  >
                    Get Started
                  </Link>
                </div>
              ) : (
                <div className="flex items-center space-x-1">
                  <Link to="/cart" className="relative p-2.5 rounded-xl hover:bg-emerald-50 transition-all duration-300 group">
                    <span className="text-xl">🛒</span>
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full shadow-lg animate-bounce">
                        {cartCount > 9 ? '9+' : cartCount}
                      </span>
                    )}
                  </Link>

                  <div className="relative">
                    <button
                      onClick={() => setShowNotif(!showNotif)}
                      className="relative p-2.5 rounded-xl hover:bg-emerald-50 transition-all duration-300"
                    >
                      <span className="text-xl">🔔</span>
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full shadow-lg">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>
                    {showNotif && <NotificationDropdown />}
                  </div>

                  <div className="relative group">
                    <button className="flex items-center space-x-2 p-1 rounded-xl hover:bg-emerald-50 transition-all duration-300">
                      <div className="relative">
                        <img
                          src={user?.avatar?.url || "/default.png"}
                          alt={user?.name}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-500 group-hover:ring-emerald-600 transition-all"
                        />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full ring-2 ring-white"></div>
                      </div>
                      <span className="text-sm font-semibold text-gray-700 hidden lg:block">{user?.name?.split(' ')[0]}</span>
                      <svg className="w-4 h-4 text-gray-500 hidden lg:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 border border-gray-100 overflow-hidden">
                      <div className="px-4 py-4 border-b border-gray-100 bg-gradient-to-r from-emerald-50 to-green-50">
                        <div className="flex items-center gap-3">
                          <img
                            src={user?.avatar?.url || "/default.png"}
                            alt={user?.name}
                            className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-500"
                          />
                          <div>
                            <p className="text-sm font-bold text-gray-800">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                            {user?.role === "admin" && (
                              <span className="inline-block mt-1 text-xs bg-gradient-to-r from-emerald-500 to-green-600 text-white px-2 py-0.5 rounded-full">
                                Admin
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="py-2">
                        <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-emerald-50 transition-colors">
                          <span className="text-xl">👤</span>
                          <span className="font-medium">Dashboard</span>
                        </Link>
                        <Link to="/profile" className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-emerald-50 transition-colors">
                          <span className="text-xl">⚙️</span>
                          <span className="font-medium">Settings</span>
                        </Link>
                        {user?.role === "admin" && (
                          <>
                            <div className="h-px bg-gray-100 my-1"></div>
                            <Link to="/admin/analytics" className="flex items-center gap-3 px-4 py-3 text-sm text-emerald-600 hover:bg-emerald-50 transition-colors">
                              <span className="text-xl">📊</span>
                              <span className="font-medium">Analytics</span>
                            </Link>
                          </>
                        )}
                        <div className="h-px bg-gray-100 my-1"></div>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <span className="text-xl">🚪</span>
                          <span className="font-medium">Logout</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* MOBILE NAVBAR */}
          <div className="flex md:hidden items-center justify-between h-14">
            {/* LEFT: Hamburger + Logo */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setOpen(!open)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                aria-label="Toggle menu"
              >
                <div className="flex flex-col gap-1.5">
                  <span className={`block w-5 h-0.5 bg-gray-700 transition-all duration-300 ${open ? 'rotate-45 translate-y-2' : ''}`}></span>
                  <span className={`block w-5 h-0.5 bg-gray-700 transition-all duration-300 ${open ? 'opacity-0' : ''}`}></span>
                  <span className={`block w-5 h-0.5 bg-gray-700 transition-all duration-300 ${open ? '-rotate-45 -translate-y-2' : ''}`}></span>
                </div>
              </button>
              
              <Link to="/" className="flex items-center gap-2">
                <img
                  src="/logo.png"
                  alt="ShopHub"
                  className="h-8 w-auto object-contain"
                />
                <span className="text-lg font-black bg-gradient-to-r from-blue-700 to-indigo-600 bg-clip-text text-transparent">
                  ShopHub
                </span>
              </Link>
            </div>
            
            {/* RIGHT: Search, Cart, Profile */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setSearchOpen(!searchOpen);
                  if (!searchOpen) setOpen(false);
                }}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                aria-label="Search"
              >
                <span className="text-xl">🔍</span>
              </button>
              
              <Link to="/cart" className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <span className="text-xl">🛒</span>
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full font-bold shadow">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>
              
              {user ? (
                <Link to="/profile" className="p-1 ml-1">
                  <img
                    src={user?.avatar?.url || "/default.png"}
                    alt={user?.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-gray-200"
                  />
                </Link>
              ) : (
                <Link to="/login" className="p-2">
                  <span className="text-xl">👤</span>
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search Overlay */}
        {searchOpen && (
          <div className="md:hidden fixed inset-x-0 top-14 bg-white border-t border-gray-100 shadow-lg p-4 z-40">
            <form onSubmit={(e) => {
              handleSearch(e);
              setSearchOpen(false);
            }} className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="flex-1 px-4 py-2.5 text-sm bg-gray-50 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500"
                autoFocus
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-lg text-sm font-medium"
              >
                Search
              </button>
            </form>
          </div>
        )}

        {/* Mobile Sidebar - FIXED: Now slides in from left */}
        <div className={`
          md:hidden fixed inset-0 z-30 transition-all duration-300
          ${open ? 'visible' : 'invisible'}
        `}>
          {/* Overlay */}
          <div 
            className={`
              absolute inset-0 bg-black/50 transition-opacity duration-300
              ${open ? 'opacity-100' : 'opacity-0'}
            `} 
            onClick={() => setOpen(false)}
          />
          
          {/* Sidebar */}
          <div 
            className={`
              absolute left-0 top-0 bottom-0 w-80 bg-white shadow-2xl transition-transform duration-300 ease-in-out
              ${open ? 'translate-x-0' : '-translate-x-full'}
            `}
          >
            <div className="flex flex-col h-full">
              {/* User Info Header */}
              {user && (
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                  <div className="flex items-center gap-3">
                    <img
                      src={user?.avatar?.url || "/default.png"}
                      alt={user?.name}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-500"
                    />
                    <div>
                      <p className="font-bold text-gray-800">{user?.name}</p>
                      <p className="text-xs text-gray-500">{user?.email}</p>
                      {user?.role === "admin" && (
                        <span className="inline-block mt-1 text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                          Admin
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto py-2">
                <div className="px-3 space-y-1">
                  {navLinks.map((link) => (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setOpen(false)}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                        ${location.pathname === link.path 
                          ? 'bg-emerald-50 text-emerald-600 font-semibold' 
                          : 'text-gray-700 hover:bg-gray-50'
                        }
                      `}
                    >
                      <span className="text-xl">{link.icon}</span>
                      <span>{link.label}</span>
                      {link.path === "/cart" && cartCount > 0 && (
                        <span className="ml-auto bg-emerald-500 text-white text-xs px-2 py-1 rounded-full">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                  ))}
                  
                  <Link
                    to="/profile"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 transition-all"
                  >
                    <span className="text-xl">👤</span>
                    <span>Profile</span>
                  </Link>
                </div>

                {/* Admin Section */}
                {user?.role === "admin" && (
                  <div className="mt-4 px-3">
                    <div className="px-4 py-2 text-xs font-bold text-emerald-600 uppercase tracking-wider">
                      Admin Portal
                    </div>
                    <div className="space-y-1">
                      {adminLinks.map((link) => (
                        <Link
                          key={link.path}
                          to={link.path}
                          onClick={() => setOpen(false)}
                          className={`
                            flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                            ${location.pathname === link.path 
                              ? 'bg-emerald-50 text-emerald-600 font-semibold' 
                              : 'text-gray-700 hover:bg-gray-50'
                            }
                          `}
                        >
                          <span className="text-xl">{link.icon}</span>
                          <span className="text-sm">{link.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="border-t border-gray-100 p-3 space-y-2">
                {!user ? (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="block px-4 py-3 text-center text-gray-700 hover:bg-gray-50 rounded-xl transition-all font-medium"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setOpen(false)}
                      className="block px-4 py-3 text-center bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl font-medium"
                    >
                      Get Started
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      to="/notifications"
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 transition-all"
                    >
                      <span className="text-xl">🔔</span>
                      <span>Notifications</span>
                      {unreadCount > 0 && (
                        <span className="ml-auto bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                          {unreadCount}
                        </span>
                      )}
                    </Link>
                    <button
                      onClick={() => {
                        setOpen(false);
                        handleLogout();
                      }}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all"
                    >
                      <span className="text-xl">🚪</span>
                      <span>Logout</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="h-14 md:h-16 lg:h-20" />

      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-slideDown {
          animation: slideDown 0.2s ease-out;
        }
      `}</style>
    </>
  );
};

export default Navbar;