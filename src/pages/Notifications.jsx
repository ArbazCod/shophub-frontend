import { useEffect, useState } from "react";
import API from "../api/axios";
import { 
  Bell, 
  CheckCheck, 
  Clock, 
  Inbox, 
  Loader, 
  Circle,
  ChevronRight
} from "lucide-react";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const { data } = await API.get("/notifications");
      setNotifications(data.notifications || []);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    } finally {
      setLoading(false);
    }
  };

  const markAll = async () => {
    try {
      await API.patch("/notifications/read-all");
      // Optimistic UI update for instant feel
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      fetchNotifications(); // Rollback on error
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <div className="max-w-3xl mx-auto pt-10 sm:pt-20 px-4">
        
        {/* Header Area */}
        <div className="flex justify-between items-end mb-6">
          <div>
            <h2 className="text-3xl font-black text-slate-900 flex items-center gap-3">
              <div className="p-2 bg-emerald-600 rounded-lg text-white shadow-lg shadow-emerald-200">
                <Bell size={24} />
              </div>
              Activity
            </h2>
            <p className="text-slate-500 text-sm mt-1 font-medium">Stay updated with your latest alerts</p>
          </div>

          {notifications.some(n => !n.isRead) && (
            <button
              onClick={markAll}
              className="flex items-center gap-2 text-emerald-600 font-bold text-sm hover:text-emerald-700 transition-colors bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100"
            >
              <CheckCheck size={18} />
              Mark all as read
            </button>
          )}
        </div>

        {/* Notifications List */}
        <div className="bg-white shadow-sm border border-slate-100 rounded-[24px] overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader className="animate-spin text-emerald-600 mb-4" size={32} />
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Checking for updates...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-20 text-center px-6">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Inbox className="text-emerald-200" size={40} />
              </div>
              <h3 className="text-xl font-bold text-slate-800">All caught up!</h3>
              <p className="text-slate-500 mt-2">You don't have any new notifications at the moment.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-50">
              {notifications.map((n) => (
                <div
                  key={n._id}
                  className={`group p-5 sm:p-6 transition-all relative flex gap-4 items-start ${
                    !n.isRead ? "bg-emerald-50/40 hover:bg-emerald-50/60" : "hover:bg-gray-50/80"
                  }`}
                >
                  {/* Unread Indicator */}
                  {!n.isRead && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-600" />
                  )}

                  <div className={`mt-1 p-2 rounded-full ${!n.isRead ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-100 text-slate-400'}`}>
                    <Bell size={16} />
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className={`font-bold leading-tight ${!n.isRead ? 'text-emerald-900' : 'text-slate-700'}`}>
                        {n.title}
                      </h4>
                      {!n.isRead && (
                         <Circle size={8} className="fill-emerald-600 text-emerald-600 mt-1 animate-pulse" />
                      )}
                    </div>
                    
                    <p className={`text-sm mt-1 leading-relaxed ${!n.isRead ? 'text-emerald-700 font-medium' : 'text-slate-500'}`}>
                      {n.message}
                    </p>

                    <div className="flex items-center gap-2 mt-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Clock size={12} />
                      {new Date(n.createdAt).toLocaleDateString()} • {new Date(n.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </div>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block">
                    <ChevronRight size={20} className="text-slate-300" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer info */}
        <p className="text-center text-slate-400 text-xs mt-8 font-medium italic">
          Notifications older than 30 days are automatically cleared.
        </p>
      </div>
    </div>
  );
};

export default Notifications;