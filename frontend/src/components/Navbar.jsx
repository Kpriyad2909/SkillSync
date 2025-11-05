import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  return (
    <nav className="bg-blue-600 text-white px-6 py-3 flex justify-between items-center shadow">
      <div className="flex items-center gap-4">
        <h1 className="font-bold text-lg">SkillSync</h1>
        {user?.username && (
          <span className="text-sm font-medium bg-blue-700 px-3 py-1 rounded-full">
            Hi, {user.username}
          </span>
        )}
      </div>

      <div className="flex gap-5 items-center">
        {user?.role === "Admin" && <Link to="/dashboard">Dashboard</Link>}
        {user?.role === "Mentor" && <Link to="/dashboard">My Modules</Link>}
        {user?.role === "Learner" && <Link to="/dashboard">Progress</Link>}

        <Link to="/notifications" className="text-xl">🔔 </Link>

        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
