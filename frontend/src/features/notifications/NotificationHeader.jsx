import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchNotifications } from "./notificationSlice";

const NotificationHeader = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((state) => state.notifications.items);

  useEffect(() => {
    dispatch(fetchNotifications());
    const interval = setInterval(() => {
      dispatch(fetchNotifications());
    }, 15000); 

    return () => clearInterval(interval);
  }, [dispatch]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="relative">
      <button className="relative p-2">
        🔔
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
            {unreadCount}
          </span>
        )}
      </button>
    </div>
  );
};

export default NotificationHeader;
