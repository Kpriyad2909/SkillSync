import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";

const LearnerDashboard = () => {
  const [modules, setModules] = useState([]);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(false);
  const [enrollmentStatus, setEnrollmentStatus] = useState({});
  const [selectedModule, setSelectedModule] = useState(null);
  const [topics, setTopics] = useState([]);
  const [showTopics, setShowTopics] = useState(false);

  useEffect(() => {
    fetchModules();
    fetchProgress();
  }, []);

  const fetchModules = async () => {
    try {
      const res = await axiosClient.get("/modules/");
      setModules(res.data);
    } catch (error) {
      console.error("Failed to fetch modules:", error);
    }
  };

  const fetchProgress = async () => {
    try {
      const res = await axiosClient.get("/progress/");
      setProgress(res.data);
    } catch (error) {
      console.error("Failed to fetch progress:", error);
    }
  };

  const handleEnroll = async (moduleId) => {
    setLoading(true);
    try {
      await axiosClient.post(`/modules/${moduleId}/enroll/`);
      setEnrollmentStatus((prev) => ({ ...prev, [moduleId]: "enrolled" }));
      await fetchProgress();
    } catch (error) {
      console.error("Enrollment failed:", error);
      setEnrollmentStatus((prev) => ({ ...prev, [moduleId]: "failed" }));
    } finally {
      setLoading(false);
    }
  };

  const fetchTopics = async (moduleId) => {
    try {
      const res = await axiosClient.get(`/modules/${moduleId}/topics/`);
      setTopics(res.data);
      setShowTopics(true);
    } catch (error) {
      console.error("Failed to fetch topics:", error);
    }
  };

  const handleUpdateProgress = async (moduleId, value) => {
    try {
      const newVal = Math.min(Math.max(Number(value), 0), 100);
      await axiosClient.patch(`/progress/${moduleId}/update/`, {
        completed_percentage: newVal,
      });
 
      setProgress((prev) =>
        prev.map((p) =>
          p.module?.id === moduleId ? { ...p, completed_percentage: newVal } : p
        )
      );
    } catch (error) {
      console.error("Failed to update progress:", error);
    }
  };

  const enrolledModuleIds = progress.map(
    (p) => p.module?.id ?? p.module_id ?? p.module
  );
  const enrolledModules = modules.filter((m) =>
    enrolledModuleIds.includes(m.id)
  );
  const availableModules = modules.filter(
    (m) => !enrolledModuleIds.includes(m.id)
  );

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-2xl font-bold text-center mb-6">Learner Dashboard</h2>
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <h3 className="text-xl font-semibold mb-4">Enrolled Modules</h3>
        {enrolledModules.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border border-gray-200">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="px-4 py-2">Title</th>
                  <th className="px-4 py-2">Description</th>
                  <th className="px-4 py-2">Mentor</th>
                  <th className="px-4 py-2">Progress</th>
                  <th className="px-4 py-2">Topics</th>
                </tr>
              </thead>
              <tbody>
                {enrolledModules.map((m) => {
                  const moduleProgress = progress.find(
                    (p) => p.module?.id === m.id
                  );
                  return (
                    <tr
                      key={m.id}
                      className="border-t hover:bg-gray-50 transition"
                    >
                      <td className="px-4 py-2 font-medium">{m.title}</td>
                      <td className="px-4 py-2">{m.description}</td>
                      <td className="px-4 py-2">{m.mentor_name || "—"}</td>
                      <td className="px-4 py-2">
                        {moduleProgress ? (
                          <>
                            <div className="w-full bg-gray-200 h-2 rounded mt-1 mb-1">
                              <div
                                className="bg-green-500 h-2 rounded"
                                style={{
                                  width: `${moduleProgress.completed_percentage}%`,
                                }}
                              />
                            </div>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={moduleProgress.completed_percentage}
                              onChange={(e) =>
                                handleUpdateProgress(m.id, e.target.value)
                              }
                              className="border w-20 text-sm px-1 py-0.5 mt-1"
                            />
                            <span className="text-sm text-gray-600 ml-1">
                              %
                            </span>
                          </>
                        ) : (
                          <p className="text-gray-600">No progress yet</p>
                        )}
                      </td>
                      <td className="px-4 py-2">
                        <button
                          onClick={() => {
                            setSelectedModule(m);
                            fetchTopics(m.id);
                          }}
                          className="px-3 py-1 rounded bg-yellow-200 text-gray-800 hover:bg-yellow-300"
                        >
                          View Topics
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-600">
            You haven’t enrolled in any modules yet.
          </p>
        )}
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Modules available to enroll</h3>
        {availableModules.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border border-gray-200">
              <thead>
                <tr className="bg-gray-100 text-left">
                  <th className="px-4 py-2">Title</th>
                  <th className="px-4 py-2">Description</th>
                  <th className="px-4 py-2">Mentor</th>
                  <th className="px-4 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {availableModules.map((m) => (
                  <tr
                    key={m.id}
                    className="border-t hover:bg-gray-50 transition"
                  >
                    <td className="px-4 py-2 font-medium">{m.title}</td>
                    <td className="px-4 py-2">{m.description}</td>
                    <td className="px-4 py-2">{m.mentor_name || "—"}</td>
                    <td className="px-4 py-2">
                      <button
                        onClick={() => handleEnroll(m.id)}
                        disabled={loading}
                        className={`px-4 py-2 rounded text-white ${
                          loading
                            ? "bg-gray-400"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        {enrollmentStatus[m.id] === "failed"
                          ? "Retry"
                          : "Enroll Now"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-600">No modules available to enroll.</p>
        )}
      </div>

      {showTopics && selectedModule && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-3/4 max-w-2xl">
            <h3 className="text-xl font-semibold mb-4">
              Topics — {selectedModule.title}
            </h3>
            {topics.length > 0 ? (
              <ul className="space-y-3 max-h-80 overflow-y-auto">
                {topics.map((t) => (
                  <li key={t.id} className="border-b pb-2">
                    <p className="font-semibold">{t.title}</p>
                    <p className="text-sm text-gray-600">{t.content}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-gray-600">No topics found for this module.</p>
            )}
            <div className="text-right mt-4">
              <button
                onClick={() => setShowTopics(false)}
                className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LearnerDashboard;
