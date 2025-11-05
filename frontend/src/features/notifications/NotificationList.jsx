import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchNotifications } from "./notificationSlice";
import axiosClient from "../../api/axiosClient";
import { useNavigate } from "react-router-dom";

const NotificationList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const notifications = useSelector((state) => state.notifications.items);

  useEffect(() => {
    dispatch(fetchNotifications());

    const interval = setInterval(() => {
      dispatch(fetchNotifications());
    }, 15000); 

    return () => clearInterval(interval);
  }, [dispatch]);

  const markRead = async (id) => {
    try {
      await axiosClient.put("/notifications/update/", [{ id, is_read: true }]);
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 px-4 py-2 bg-gray-300 hover:bg-gray-400 rounded-md"
      >
        &larr; Back
      </button>

      <h2 className="text-2xl font-bold mb-4">Notifications</h2>

      {notifications.length === 0 && (
        <div className="text-gray-600">No notifications.</div>
      )}

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-3 rounded shadow flex justify-between items-start ${
              n.is_read ? "bg-gray-50" : "bg-yellow-50"
            }`}
          >
            <div>
              <div className="font-medium">Notification</div>
              <div className="text-sm text-gray-600">{n.message}</div>
              <div className="text-xs text-gray-400 mt-1">
                {new Date(n.created_at).toLocaleString()}
              </div>
            </div>
            {!n.is_read && (
              <button
                onClick={() => markRead(n.id)}
                className="ml-4 bg-blue-600 text-white px-3 py-1 rounded"
              >
                Mark read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationList;
