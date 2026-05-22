import { useEffect, useState } from "react";
import API from "../api/axios";
import { 
  User, 
  Camera, 
  Settings, 
  ShoppingBag, 
  Menu, 
  X,
  Upload,
  Mail,
  User as UserIcon,
  LogOut
} from "lucide-react";

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  // 🔥 FETCH USER
  const fetchUser = async () => {
    try {
      const { data } = await API.get("/auth/me");
      setUser(data.user);
      setPreview(data.user?.avatar?.url || "");
      setName(data.user?.name || "");
      setEmail(data.user?.email || "");
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  // 🔥 UPLOAD IMAGE
  const uploadImage = async () => {
    if (!image) return alert("Select image first");

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("image", image);

      const { data } = await API.put("/auth/profile-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (data?.avatar?.url) {
        setPreview(data.avatar.url);
        const existingUser = JSON.parse(localStorage.getItem("user"));
        const updatedUser = {
          ...existingUser,
          avatar: data.avatar,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
        window.dispatchEvent(new Event("userUpdated"));
      }

      alert("Image updated successfully!");
    } catch (err) {
      console.log(err);
      alert("Upload failed");
    } finally {
      setUploading(false);
      setImage(null);
    }
  };

  // 🔥 UPDATE PROFILE
  const updateProfile = async () => {
    try {
      const { data } = await API.put("/auth/profile", {
        name,
        email,
      });

      const existingUser = JSON.parse(localStorage.getItem("user"));
      const updatedUser = {
        ...existingUser,
        ...data.user,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      window.dispatchEvent(new Event("userUpdated"));

      alert("Profile updated successfully!");
    } catch (err) {
      alert("Update failed");
    }
  };

  const tabs = [
    { id: "profile", label: "Profile", icon: User },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex">
     
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      
      <div className="hidden md:flex flex-col w-72 bg-white shadow-xl border-r border-gray-200">
        
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-green-500 bg-clip-text text-transparent">
            Dashboard
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage your account</p>
        </div>

        
        <nav className="flex-1 p-4">
          <div className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-green-50 text-green-600 shadow-sm"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <tab.icon size={20} />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>

        
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-2">
            <img
              src={preview || "/default.png"}
              alt="User"
              className="w-10 h-10 rounded-full object-cover border-2 border-gray-200"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.email || "user@example.com"}
              </p>
            </div>
          </div>
        </div>
      </div>

      
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-xl transform transition-transform duration-300 md:hidden ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-green-600">Dashboard</h2>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4">
          <div className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? "bg-green-50 text-green-600 shadow-sm"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <tab.icon size={20} />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>

      
      <div className="flex-1 overflow-auto">
        
        <div className="md:hidden bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 hover:bg-gray-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <h1 className="text-lg font-bold text-gray-900">Dashboard</h1>
            <img
              src={preview || "/default.png"}
              alt="User"
              className="w-10 h-10 rounded-full object-cover border-2 border-green-500"
            />
          </div>
        </div>

        <div className="p-4 md:p-8 max-w-4xl mx-auto">
         
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Welcome back, {user?.name?.split(" ")[0] || "User"}! 👋
            </h1>
            <p className="text-gray-600 mt-2">Here's what's happening with your account.</p>
          </div>

          {/* ✨ MOBILE QUICK ACTIONS */}
          <div className="grid grid-cols-3 gap-3 mb-6 md:hidden">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl transition-all ${
                  activeTab === tab.id
                    ? "bg-green-600 text-white shadow-lg"
                    : "bg-white text-gray-700 border border-gray-200"
                }`}
              >
                <tab.icon size={22} />
                <span className="text-xs font-medium mt-2">
                  {tab.label}
                </span>
              </button>
            ))}
          </div>

         
          {activeTab === "profile" && (
            <div className="space-y-6">
             
              <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="h-24 bg-gradient-to-r from-green-400 to-green-600" />
                <div className="px-6 pb-6">
                  <div className="relative flex flex-col items-center">
                    
                    <div className="relative -mt-12 group">
                      <img
                        src={preview || "/default.png"}
                        alt="Profile"
                        className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-lg"
                      />
                      <label className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <Camera className="text-white" size={24} />
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setImage(file);
                              setPreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </label>
                    </div>

                    
                    <h2 className="mt-4 text-xl font-bold text-gray-900">{user?.name}</h2>
                    <p className="text-gray-600 flex items-center gap-1">
                      <Mail size={16} />
                      {user?.email}
                    </p>

                    
                    <div className="mt-6 w-full max-w-sm space-y-3">
                      {image && (
                        <div className="flex items-center justify-between bg-green-50 p-3 rounded-lg">
                          <span className="text-sm text-green-700 truncate flex-1">
                            {image.name}
                          </span>
                          <button
                            onClick={() => {
                              setImage(null);
                              setPreview(user?.avatar?.url || "");
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      )}
                      
                      <label className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-white border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 transition-colors cursor-pointer">
                        <Upload size={18} />
                        <span className="text-sm text-gray-600">Choose Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              setImage(file);
                              setPreview(URL.createObjectURL(file));
                            }
                          }}
                        />
                      </label>

                      <button
                        onClick={uploadImage}
                        disabled={!image || uploading}
                        className={`w-full px-4 py-3 rounded-lg font-medium text-white transition-all duration-200 ${
                          !image || uploading
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-gradient-to-r from-green-600 to-green-500 hover:from-green-700 hover:to-green-600 shadow-lg hover:shadow-xl"
                        }`}
                      >
                        {uploading ? (
                          <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Uploading...
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-2">
                            <Camera size={18} />
                            Update Profile Picture
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          
          {activeTab === "settings" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Settings</h2>
              
              <div className="space-y-6 max-w-md">
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      placeholder="Enter your name"
                    />
                  </div>
                </div>

               
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                      placeholder="Enter your email"
                    />
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    💡 You can update your name or email here. Changes will be reflected immediately.
                  </p>
                </div>

                <button
                  onClick={updateProfile}
                  className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white font-medium rounded-lg hover:from-green-700 hover:to-green-600 shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}

          
          {activeTab === "orders" && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 md:p-8">
              <div className="text-center py-12">
                <ShoppingBag size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
                <p className="text-gray-600">Your order history will appear here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;