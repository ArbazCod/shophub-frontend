import { useEffect, useState } from "react";
import API from "../api/axios";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // ✅ GET PROFILE
  const getProfile = async () => {
    try {
      const { data } = await API.get("/auth/me");

      setUser(data.user);
      setName(data.user.name);
      setEmail(data.user.email);

      // ✅ Always take from DB
      setPreview(data.user.avatar?.url || "");

      // 🔥 Sync localStorage (VERY IMPORTANT)
      localStorage.setItem("user", JSON.stringify(data.user));

    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getProfile();
  }, []);

  // ✅ UPDATE PROFILE (name/email)
  const updateProfile = async () => {
    try {
      setLoading(true);

      const { data } = await API.put("/auth/profile", { name, email });

      // ✅ Update state + localStorage
      setUser(data.user);

      localStorage.setItem("user", JSON.stringify(data.user));

      alert("Profile updated");
    } catch (err) {
      alert(err.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ UPLOAD IMAGE (FIXED PROPERLY)
  const uploadImage = async () => {
    if (!image) {
      alert("Please select an image");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("image", image);

      const { data } = await API.put(
        "/auth/profile-image",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // ✅ Update preview
      setPreview(data.avatar.url);

      // ✅ Update user state
      setUser((prev) => ({
        ...prev,
        avatar: data.avatar,
      }));

      // 🔥 Update localStorage (MAIN FIX)
      const existingUser = JSON.parse(localStorage.getItem("user"));

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...existingUser,
          avatar: data.avatar,
        })
      );

      setImage(null);

      alert("Image updated successfully");

    } catch (err) {
      console.log(err);
      alert(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-lg p-6">

        <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-6">
          My Profile
        </h2>

       
        <div className="flex flex-col items-center mb-6">
          <img
            src={preview || "https://via.placeholder.com/100"}
            alt="avatar"
            className="w-24 h-24 rounded-full object-cover border-4 border-green-500"
          />

          <input
            type="file"
            accept="image/*"
            className="mt-3 text-sm"
            onChange={(e) => {
              const file = e.target.files[0];
              setImage(file);
              setPreview(URL.createObjectURL(file));
            }}
          />

          <button
            onClick={uploadImage}
            disabled={uploading}
            className="mt-3 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm"
          >
            {uploading ? "Uploading..." : "Upload Image"}
          </button>
        </div>

        
        <div className="space-y-4">

          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="Name"
          />

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
            placeholder="Email"
          />

          <button
            onClick={updateProfile}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold"
          >
            {loading ? "Updating..." : "Update Profile"}
          </button>

        </div>
      </div>
    </div>
  );
};

export default Profile;   








