import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import modulesReducer from "../features/modules/modulesSlice";
import notificationReducer from "../features/notifications/notificationSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    modules: modulesReducer,
    notifications: notificationReducer,
  },
});
