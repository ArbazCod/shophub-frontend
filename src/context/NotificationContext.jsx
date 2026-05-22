import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import API from "../api/axios";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Optimized Fetch: Added 'silent' mode for background refreshes
  const fetchNotifications = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await API.get("/notifications");
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. Upgraded markAsRead: Now with "Optimistic UI"
  // This makes the dot disappear instantly without waiting for the server
  const markAsRead = async (id) => {
    // Step A: Update UI immediately
    setNotifications(prev => 
      prev.map(n => n._id === id ? { ...n, isRead: true } : n)
    );

    try {
      // Step B: Call your existing backend route
      // Using /read as per standard backend patterns
      await API.patch(`/notifications/${id}/read`);
      
      // Note: We don't need to call fetchNotifications() again here 
      // because we already updated the state locally! (Saves a network request)
    } catch (err) {
      console.error("Update Error:", err);
      // Optional: if server fails, re-sync to show the true state
      fetchNotifications(true);
    }
  };

  // 3. New Feature: Auto-calculated Unread Count
  // Use this in your Navbar to show the red badge
  const unreadCount = useMemo(() => 
    notifications.filter(n => !n.isRead).length, 
  [notifications]);

  // 4. Initial Load
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // 5. Context Value memoized for performance
  const value = useMemo(() => ({ 
    notifications, 
    unreadCount, 
    loading, 
    fetchNotifications, 
    markAsRead 
  }), [notifications, unreadCount, loading, fetchNotifications]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotification must be used within a NotificationProvider");
  }
  return context;
};