import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const fetchDashboard = async () => {
    try {
      const res = await axiosClient.get("/dashboard/");
      setDashboard(res.data.dashboard_data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    setLoading(true);
    try {
      await axiosClient.put(`/users/${userId}/edit-role/`, { role: newRole });
      alert("Role updated successfully!");
      fetchDashboard(); 
    } catch (error) {
      console.error(error);
      alert("Failed to update role. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  if (!dashboard) return <div>Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="bg-white shadow-md rounded-xl p-6 mb-6">
        <h2 className="text-2xl font-semibold text-center mb-4 text-gray-800">
          Admin Dashboard
        </h2>
        <div className="flex flex-wrap justify-center gap-5">
          <div className="bg-blue-100 text-blue-700 font-medium rounded-xl shadow p-4 w-52 text-center">
            Total Users: {dashboard.total_users}
          </div>
          <div className="bg-green-100 text-green-700 font-medium rounded-xl shadow p-4 w-52 text-center">
            Total Modules: {dashboard.total_modules}
          </div>
          <div className="bg-purple-100 text-purple-700 font-medium rounded-xl shadow p-4 w-52 text-center">
            Mentors: {dashboard.total_mentors}
          </div>
          <div className="bg-yellow-100 text-yellow-700 font-medium rounded-xl shadow p-4 w-52 text-center">
            Learners: {dashboard.total_learners}
          </div>
        </div>
      </div>

      {/* Users & Roles */}
      <div className="bg-white shadow-md rounded-xl p-6">
        <h2 className="text-2xl font-semibold text-center mb-4 text-gray-800">
         SkillSync Users 
        </h2>

        <table className="min-w-full border-collapse text-sm">
          <thead>
            <tr className="bg-gray-200 text-gray-700 text-left">
              <th className="py-3 px-4 border-b">USERNAME</th>
              <th className="py-3 px-4 border-b">EMAIL</th>
              <th className="py-3 px-4 border-b">CURRENT ROLE</th>
              <th className="py-3 px-4 border-b text-center">CHANGE ROLE</th>
            </tr>
          </thead>
          <tbody>
            {[
              ...dashboard.admins.map((a) => ({ ...a, role: "admin" })),
              ...dashboard.mentors.map((m) => ({ ...m, role: "mentor" })),
              ...dashboard.learners.map((l) => ({ ...l, role: "learner" })),
            ].map((user, index) => (
              <tr
                key={index}
                className={`hover:bg-gray-100 ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                }`}
              >
                <td className="py-3 px-4 border-b">{user.username}</td>
                <td className="py-3 px-4 border-b">{user.email}</td>
                <td className="py-3 px-4 border-b capitalize">{user.role}</td>
                <td className="py-3 px-4 border-b text-center">
                  <select
                    className="border rounded-md px-2 py-1 text-sm"
                    defaultValue={user.role}
                    disabled={loading}
                    onChange={(e) => handleRoleChange(user.id, e.target.value)}
                  >
                    <option value="admin">Admin</option>
                    <option value="mentor">Mentor</option>
                    <option value="learner">Learner</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
